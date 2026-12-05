"""Reads PDFs from data/pdfs/<Subject>/*.pdf, chunks them, embeds them with
Gemini and stores them in a local Chroma vector DB (tagged with the subject).

Run:  python ingest.py            -> ingest every subject
      python ingest.py Physics    -> ingest only one subject
"""
import re
import sys
import time
from pathlib import Path
import config


def list_subjects() -> list[str]:
    if not config.PDF_DIR.exists():
        return []
    return sorted(p.name for p in config.PDF_DIR.iterdir() if p.is_dir())


def safe_name(name: str) -> str:
    return re.sub(r"[^A-Za-z0-9 _\-]", "", name).strip()


def ingest_subject(subject: str) -> int:
    from langchain_community.document_loaders import PyPDFLoader
    from langchain_text_splitters import RecursiveCharacterTextSplitter
    from rag import get_vectorstore

    folder = config.PDF_DIR / subject
    pdfs = sorted(folder.glob("*.pdf"))
    if not pdfs:
        print(f"[{subject}] no PDFs found in {folder}")
        return 0

    vs = get_vectorstore()
    # Remove old chunks of this subject so re-running does not create duplicates.
    try:
        vs.delete(where={"subject": subject})
    except Exception:
        pass

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=config.CHUNK_SIZE, chunk_overlap=config.CHUNK_OVERLAP
    )

    chunks = []
    for pdf in pdfs:
        try:
            pages = PyPDFLoader(str(pdf)).load()
            for chunk in splitter.split_documents(pages):
                chunk.metadata = {
                    "subject": subject,
                    "source": pdf.name,
                    "page": int(chunk.metadata.get("page", 0)) + 1,
                }
                if chunk.page_content.strip():
                    chunks.append(chunk)
            print(f"[{subject}] read {pdf.name} ({len(pages)} pages)")
        except Exception as e:
            print(f"Error reading {pdf.name}: {e}")

    # Free tier allows ~100 embedding requests per minute, so go slowly.
    batch = 20
    for i in range(0, len(chunks), batch):
        part = chunks[i : i + batch]
        for attempt in range(5):
            try:
                vs.add_documents(part)
                break
            except Exception as e:
                if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e):
                    print("Rate limit hit, waiting 60 seconds...")
                    time.sleep(60)
                else:
                    raise
        else:
            raise RuntimeError("Gave up after repeated rate limit errors")
        print(f"[{subject}] {min(i + batch, len(chunks))}/{len(chunks)} chunks stored")
        time.sleep(14)

    print(f"[{subject}] stored {len(chunks)} chunks")
    return len(chunks)


def ingest_all() -> dict[str, int]:
    return {s: ingest_subject(s) for s in list_subjects()}


if __name__ == "__main__":
    if not config.GOOGLE_API_KEY:
        sys.exit("Set GOOGLE_API_KEY in backend/.env first.")
    if len(sys.argv) > 1:
        ingest_subject(" ".join(sys.argv[1:]))
    else:
        ingest_all()
    print("Done.")

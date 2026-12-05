import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
PDF_DIR = BASE_DIR / "data" / "pdfs"        # one sub-folder per subject
CHROMA_DIR = BASE_DIR / "chroma_db"          # vector DB lives here
COLLECTION_NAME = "subject_docs"
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
CHAT_MODEL = os.getenv("CHAT_MODEL", "gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-3.5-flash")
EMBED_MODEL = os.getenv("EMBED_MODEL", "models/gemini-embedding-001")

CHUNK_SIZE = 1000
CHUNK_OVERLAP = 150
TOP_K = 3
RELEVANCE_THRESHOLD = float(os.getenv("RELEVANCE_THRESHOLD", "0.35"))

NOT_FOUND_MESSAGE = (
    "Sorry, I could not find the answer to that question in the {subject} "
    "study material. Please ask something related to {subject}."
)

PDF_DIR.mkdir(parents=True, exist_ok=True)
STUDENT_DOCS_DIR = BASE_DIR / "student_docs"
STUDENT_DOCS_DIR.mkdir(parents=True, exist_ok=True)
UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

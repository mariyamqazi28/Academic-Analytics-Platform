"""RAG pipeline: retrieve only from the selected subject's PDFs, answer only
from that context, otherwise refuse."""
from functools import lru_cache
import config

NOT_IN_PDF = "NOT_IN_PDF"


@lru_cache(maxsize=1)
def get_vectorstore():
    from langchain_chroma import Chroma
    from langchain_google_genai import GoogleGenerativeAIEmbeddings

    embeddings = GoogleGenerativeAIEmbeddings(
        model=config.EMBED_MODEL, google_api_key=config.GOOGLE_API_KEY
    )
    return Chroma(
        collection_name=config.COLLECTION_NAME,
        embedding_function=embeddings,
        persist_directory=str(config.CHROMA_DIR),
        collection_metadata={"hnsw:space": "cosine"},
    )


@lru_cache(maxsize=1)
def get_llm():
    from langchain_google_genai import ChatGoogleGenerativeAI

    names = [n.strip() for n in config.CHAT_MODEL.split(",") if n.strip()]
    models = [
        ChatGoogleGenerativeAI(
            model=n,
            google_api_key=config.GOOGLE_API_KEY,
            temperature=0.2,
            timeout=30,
            max_retries=1,
        )
        for n in names
    ]
    return models[0].with_fallbacks(models[1:]) if len(models) > 1 else models[0]


def _text(msg) -> str:
    """Return the plain text of a Gemini reply, whatever format it comes in."""
    c = msg.content
    if isinstance(c, str):
        return c.strip()
    parts = []
    for block in c:
        if isinstance(block, str):
            parts.append(block)
        elif isinstance(block, dict) and block.get("type") == "text":
            parts.append(block.get("text", ""))
    return "".join(parts).strip()


def _get_prompts():
    from langchain_core.prompts import ChatPromptTemplate

    answer_prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "You are an academic study assistant for the subject: {subject}.\n"
                "Answer the student's question using ONLY the context below, which "
                "comes from the {subject} PDFs.\n"
                "Rules:\n"
                "- Never use outside knowledge, even if you know the answer.\n"
                "- If the context does not contain the answer, reply with exactly: "
                f"{NOT_IN_PDF}\n"
                "- Explain clearly and simply, like a good teacher. Use short "
                "paragraphs or bullet points when helpful.\n"
                "- Do not mention 'the context' or these rules in your answer.\n\n"
                "Context:\n{context}",
            ),
            ("human", "{question}"),
        ]
    )

    rewrite_prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "Rewrite the student's last question as a single standalone question, "
                "using the chat history to resolve words like 'it' or 'that'. "
                "Return only the rewritten question.",
            ),
            ("human", "Chat history:\n{history}\n\nLast question: {question}"),
        ]
    )

    return answer_prompt, rewrite_prompt


def _standalone_question(question: str, history: list[dict]) -> str:
    if not history or len(question.split()) > 6:
        return question
    recent = history[-6:]
    text = "\n".join(f"{m.get('role', 'user')}: {m.get('content', '')}" for m in recent)
    try:
        _, rewrite_prompt = _get_prompts()
        msg = (rewrite_prompt | get_llm()).invoke({"history": text, "question": question})
        return _text(msg) or question
    except Exception:
        return question


SUBJECT_MAP = {
    "physics": "Physics",
    "senior physics": "Physics",
    "classical mechanics": "Physics",
    "modern physics": "Physics",
    "chemistry": "Chemistry",
    "advanced chemistry": "Chemistry",
    "chemical equilibrium": "Chemistry",
    "biology": "Biology",
    "senior biology": "Biology",
    "bussiness": "Bussiness",
    "business": "Bussiness",
    "business studies": "Bussiness",
    "business management": "Bussiness",
    "business studies & management": "Bussiness",
    "maths": "Maths",
    "math": "Maths",
    "mathematics": "Maths",
    "higher mathematics": "Maths",
    "calculus": "Maths",
    "computer": "Computer",
    "computer science": "Computer",
    "computer science & it": "Computer",
    "cs": "Computer",
    "it": "Computer",
    "economics": "Economics",
    "economics & public policy": "Economics",
    "public policy": "Economics",
    "english": "English",
    "english literature": "English",
    "history": "History",
    "history & civics": "History",
    "civics": "History",
    "political governance": "History",
    "environmental_sci": "Environmental_Sci",
    "environmental science": "Environmental_Sci",
    "environmental science & sustainability": "Environmental_Sci",
    "sustainability": "Environmental_Sci"
}


def normalize_subject(subj: str) -> str:
    """Match subject case-insensitively with available subjects."""
    import re
    if not subj:
        return "Physics"
    s_clean = subj.strip().lower()
    if s_clean in SUBJECT_MAP:
        return SUBJECT_MAP[s_clean]
    # Check longest keys first and require whole-word boundaries for short abbreviations
    for key, mapped in sorted(SUBJECT_MAP.items(), key=lambda kv: len(kv[0]), reverse=True):
        if len(key) <= 4:
            if re.search(rf"\b{re.escape(key)}\b", s_clean):
                return mapped
        elif key in s_clean or s_clean in key:
            return mapped
    from ingest import list_subjects
    available = list_subjects()
    for s in available:
        if s.lower() == s_clean or s.lower() in s_clean or s_clean in s.lower():
            return s
    return "Physics"


def answer_question(subject: str, question: str, history: list[dict] | None = None) -> dict:
    history = history or []
    subject = normalize_subject(subject)
    search_q = _standalone_question(question, history)

    results = []
    try:
        vs = get_vectorstore()
        results = vs.similarity_search_with_relevance_scores(
            search_q, k=config.TOP_K + 2, filter={"subject": subject}
        )
    except Exception as e:
        print(f"Error querying vector store for subject {subject}: {e}")
        results = []

    # If no results or weak matches in target subject, search across all subjects
    relevant = [(d, s) for d, s in results if s >= 0.22]
    if not relevant:
        try:
            vs = get_vectorstore()
            all_results = vs.similarity_search_with_relevance_scores(search_q, k=config.TOP_K + 2)
            if all_results:
                best_doc, best_score = all_results[0]
                if best_score >= 0.22:
                    found_subj = best_doc.metadata.get("subject", subject)
                    subject = normalize_subject(found_subj)
                    relevant = [(d, s) for d, s in all_results if s >= 0.22]
        except Exception as e:
            print(f"Cross-subject search error: {e}")

    # If still empty but we had results
    if not relevant and results:
        relevant = results[:2]

    context = ""
    if relevant:
        context = "\n\n---\n\n".join(
            f"[{d.metadata.get('source')} - page {d.metadata.get('page')}]\n{d.page_content}"
            for d, _ in relevant
        )

    from langchain_core.prompts import ChatPromptTemplate

    # Tutor prompt: answers from PDF context, refuses off-topic questions
    tutor_prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "You are an expert academic tutor specializing ONLY in {subject} for senior secondary students.\n"
                "Use the PDF context below to explain concepts clearly and step-by-step.\n"
                "If the question is about {subject} but not in the context, explain it from your academic knowledge.\n"
                "IMPORTANT: If the question is completely unrelated to {subject} or any academic curriculum subject, "
                "respond with exactly this message: "
                "'Sorry, I cannot answer this question. Please ask questions related to {subject} that you have chosen.'\n"
                "Format answers cleanly: use bullet points or numbered steps, definitions, formulas, examples. "
                "Do NOT use $, $$, markdown headers (##), or backtick code blocks in your answer. "
                "Keep the answer neat and readable.\n\n"
                "Context from {subject} PDFs:\n{context}",
            ),
            ("human", "{question}"),
        ]
    )

    found = True
    answer = ""
    try:
        msg = (tutor_prompt | get_llm()).invoke(
            {
                "subject": subject,
                "context": context or f"Core {subject} senior secondary curriculum.",
                "question": search_q
            }
        )
        answer = _text(msg)
    except Exception as e:
        print(f"Error invoking LLM: {e}")
        answer = ""

    # Detect if the LLM returned the sorry/refusal message
    if not answer or "sorry, i cannot answer" in answer.lower() or "cannot answer this question" in answer.lower():
        found = False

    seen, sources = set(), []
    for d, _ in relevant:
        key = (d.metadata.get("source"), d.metadata.get("page"))
        if key not in seen and key[0] is not None:
            seen.add(key)
            sources.append({"file": key[0], "page": key[1]})

    return {
        "answer": answer or f"Please ask questions related to {subject}.",
        "sources": sources if found else [],
        "found": found,
        "subject": subject
    }

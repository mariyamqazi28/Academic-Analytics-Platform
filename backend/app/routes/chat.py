import asyncio
import datetime
from typing import List, Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from rag import answer_question, answer_service_question, is_service_query, normalize_subject
from ingest import list_subjects
from app.database import logs_collection
from app.routes.admin import IN_MEMORY_SERVICES, add_activity_log
import config

router = APIRouter()


class MessageItem(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    subject: Optional[str] = "Physics"
    question: Optional[str] = None
    message: Optional[str] = None
    user_id: Optional[str] = "Student"
    history: List[MessageItem] = []
    context: Optional[str] = None
    service_name: Optional[str] = None


async def _persist_chat_log(doc: dict):
    try:
        await logs_collection.insert_one(doc)
    except Exception:
        pass


def _infer_subject_if_needed(question: str, current_subj: Optional[str]) -> str:
    """If user specified a subject, respect and normalize it.
    Only if subject is missing or blank, infer from question keywords."""
    if current_subj and current_subj.strip():
        return normalize_subject(current_subj.strip())

    q_low = question.lower()

    # 1. Direct subject mentions in question
    if "biology" in q_low: return "Biology"
    if "chemistry" in q_low: return "Chemistry"
    if "physics" in q_low: return "Physics"
    if "math" in q_low or "calculus" in q_low or "algebra" in q_low or "integral" in q_low: return "Maths"
    if "computer" in q_low or "cs " in q_low or "programming" in q_low or "algorithm" in q_low: return "Computer"
    if "economics" in q_low or "economy" in q_low or "inflation" in q_low or "monetary policy" in q_low: return "Economics"
    if "business" in q_low or "marketing" in q_low or "product life cycle" in q_low: return "Bussiness"
    if "english" in q_low or "literature" in q_low or "poetry" in q_low or "dramatic irony" in q_low: return "English"
    if "history" in q_low or "civics" in q_low or "judiciary" in q_low or "legislature" in q_low: return "History"
    if "environmental" in q_low or "global warming" in q_low or "sustainability" in q_low or "climate" in q_low: return "Environmental_Sci"

    # 2. Key concept heuristics across all 10 subjects:
    if any(k in q_low for k in ["cell", "dna", "rna", "plant", "organ", "heart", "photosynthesis", "respiration", "mitosis", "meiosis", "enzyme", "genetics"]):
        return "Biology"
    if any(k in q_low for k in ["reaction", "acid", "base", "equilibrium", "le chatelier", "mole", "atom", "molecule", "bonding", "titration", "organic chemistry"]):
        return "Chemistry"
    if any(k in q_low for k in ["force", "motion", "velocity", "acceleration", "momentum", "energy", "gravity", "newton", "lens", "optics", "thermodynamics"]):
        return "Physics"
    if any(k in q_low for k in ["integral", "derivative", "differential", "integration", "calculus", "vector", "probability", "matrix", "matrices", "quadratic"]):
        return "Maths"
    if any(k in q_low for k in ["merge sort", "quick sort", "data structure", "oop", "object-oriented", "time complexity", "binary search", "python", "sql", "stack", "queue"]):
        return "Computer"
    if any(k in q_low for k in ["central bank", "monetary policy", "fiscal policy", "gdp", "law of demand", "supply curve", "demand curve", "inflation", "macroeconomics", "microeconomics"]):
        return "Economics"
    if any(k in q_low for k in ["product life cycle", "business organization", "stakeholder", "profit margin", "market share", "management principle"]):
        return "Bussiness"
    if any(k in q_low for k in ["dramatic irony", "soliloquy", "metaphor", "simile", "shakespeare", "prose", "theme analysis", "essay structure"]):
        return "English"
    if any(k in q_low for k in ["separation of powers", "constitution", "executive", "judiciary", "legislature", "democracy", "parliament", "revolution"]):
        return "History"
    if any(k in q_low for k in ["global warming", "greenhouse", "ozone", "renewable energy", "ecosystem", "biodiversity", "pollution"]):
        return "Environmental_Sci"

    return "Physics"


@router.post("/query")
@router.post("")
async def query_chatbot(request: ChatRequest):
    question = (request.question or request.message or "").strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question is empty")

    user_id = request.user_id or "Student"
    history_dicts = [{"role": m.role, "content": m.content} for m in request.history]
    is_service_req = (request.context or "").strip().lower() == "service" or is_service_query(
        question, IN_MEMORY_SERVICES, request.service_name
    )

    if is_service_req:
        response = await asyncio.to_thread(
            answer_service_question, question, request.service_name, IN_MEMORY_SERVICES, history_dicts
        )
        answer = response.get("answer", "")
        service_title = response.get("service_name") or response.get("subject") or "Academy Services"

        add_activity_log(
            user_id=user_id,
            message=question,
            answer=answer
        )
        asyncio.create_task(_persist_chat_log({
            "user_id": user_id,
            "subject": service_title,
            "context": "service",
            "message": question,
            "answer": answer,
            "sources": [],
            "timestamp": datetime.datetime.utcnow().isoformat()
        }))

        return {
            "answer": answer,
            "sources": [],
            "found": True,
            "subject": service_title,
            "is_service": True,
            "service_name": service_title
        }

    subject = _infer_subject_if_needed(question, request.subject)

    # Run RAG answer pipeline in thread pool to avoid blocking asyncio loop
    try:
        response = await asyncio.to_thread(
            answer_question, subject, question, history_dicts
        )
    except Exception as e:
        print(f"RAG error: {e}")
        refusal = config.NOT_FOUND_MESSAGE.format(subject=subject)
        response = {"answer": refusal, "sources": [], "found": False}

    answer = response.get("answer", "")
    sources = response.get("sources", [])
    found = response.get("found", True)

    # Record immediately into high-availability activity feed visible on Admin site
    add_activity_log(
        user_id=user_id,
        message=question,
        answer=answer
    )

    asyncio.create_task(_persist_chat_log({
        "user_id": user_id,
        "subject": subject,
        "message": question,
        "answer": answer,
        "sources": sources,
        "timestamp": datetime.datetime.utcnow().isoformat()
    }))

    return {
        "answer": answer,
        "sources": sources,
        "found": found,
        "subject": subject
    }

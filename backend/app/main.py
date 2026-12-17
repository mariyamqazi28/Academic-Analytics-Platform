import sys
import threading
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from contextlib import asynccontextmanager
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

import config
from ingest import ingest_all, ingest_subject, list_subjects, safe_name
from rag import answer_question, answer_service_question, get_llm, get_vectorstore, is_service_query, normalize_subject
from app.routes import admin, chat, quiz, students


def _warmup_rag():
    try:
        get_vectorstore()
        get_llm()
    except Exception as e:
        print(f"RAG warmup note: {e}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    threading.Thread(target=_warmup_rag, daemon=True).start()
    yield


# 1. Initialize the FastAPI core engine instance
app = FastAPI(title="EduGuide Academic Platform Engine & RAG Tutor", lifespan=lifespan)

# 2. Configure loose CORS handling layers for frontend connections
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173",
                   "https://academic-analytics-platform-1.onrender.com"
                  ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Mount all custom endpoint modular routers safely
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(quiz.router, prefix="/api/quiz", tags=["Quiz"])
app.include_router(students.router, prefix="/api/students", tags=["Students"])


# RAG Subject Listing
@app.get("/api/chat/subjects", tags=["RAG Chat"])
@app.get("/api/rag-subjects", tags=["RAG Chat"])
def rag_subjects():
    out = []
    for s in list_subjects():
        folder = config.PDF_DIR / s
        pdfs = [p.name for p in folder.glob("*.pdf")] if folder.exists() else []
        out.append({"name": s, "pdfs": pdfs})
    return out


# Public Curriculum & Services Routes (Admin & User Frontend Sync)
@app.get("/api/services", tags=["Services"])
async def public_services():
    return await admin.get_academy_services()

@app.post("/api/services", tags=["Services"])
async def public_add_service(service: admin.ServiceModel):
    return await admin.create_academy_service(service)

@app.put("/api/services/{service_id}", tags=["Services"])
async def public_update_service(service_id: str, service: admin.ServiceModel):
    return await admin.update_academy_service(service_id, service)

@app.delete("/api/services/{service_id}", tags=["Services"])
async def public_delete_service(service_id: str):
    return await admin.delete_academy_service(service_id)

@app.get("/api/subjects", tags=["Syllabus"])
async def public_subjects():
    return await admin.get_senior_subjects()

@app.post("/api/subjects", tags=["Syllabus"])
async def public_add_subject(subj: dict):
    return await admin.add_senior_subject(subj)

@app.delete("/api/subjects/{subject_id}", tags=["Syllabus"])
async def public_delete_subject(subject_id: str):
    return await admin.delete_senior_subject(subject_id)

@app.get("/api/questions", tags=["Chat"])
async def public_questions():
    return await admin.get_suggested_questions()

@app.post("/api/questions", tags=["Chat"])
async def public_add_question(q: admin.QuestionModel):
    return await admin.add_suggested_question(q)

@app.delete("/api/questions/{question_id}", tags=["Chat"])
async def public_delete_question(question_id: str):
    return await admin.delete_suggested_question(question_id)


# Direct RAG Chat Endpoint (compatible with rag-voice-chatbot frontend)
class Message(BaseModel):
    role: str  # "user" or "assistant"
    content: str

class RootChatRequest(BaseModel):
    subject: Optional[str] = "Physics"
    question: Optional[str] = None
    message: Optional[str] = None
    user_id: Optional[str] = "Student"
    history: List[Message] = []
    context: Optional[str] = None
    service_name: Optional[str] = None

@app.post("/api/chat", tags=["RAG Chat"])
async def root_chat(req: RootChatRequest):
    q = (req.question or req.message or "").strip()
    if not q:
        raise HTTPException(status_code=400, detail="Question is empty")
    history_dicts = [{"role": m.role, "content": m.content} for m in req.history]
    try:
        if (req.context or "").strip().lower() == "service" or is_service_query(
            q, admin.IN_MEMORY_SERVICES, req.service_name
        ):
            res = answer_service_question(q, req.service_name, admin.IN_MEMORY_SERVICES, history_dicts)
        else:
            subj = normalize_subject(req.subject or "Physics")
            res = answer_question(subj, q, history_dicts)
        admin.add_activity_log(
            user_id=req.user_id or "Student",
            message=q,
            answer=res.get("answer", "")
        )
        return res
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error while answering: {e}")


# PDF Upload to Subject (Creates subject folder and indexes it)
@app.post("/api/upload", tags=["RAG Ingestion"])
async def upload_subject_pdf(subject: str = Form(...), file: UploadFile = File(...)):
    name = safe_name(subject)
    if not name:
        raise HTTPException(status_code=400, detail="Invalid subject name")
    if not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    folder = config.PDF_DIR / name
    folder.mkdir(parents=True, exist_ok=True)
    clean_filename = file.filename.replace(" ", "_")
    target_path = folder / clean_filename
    target_path.write_bytes(await file.read())

    # Backup into student_docs as well
    try:
        (config.STUDENT_DOCS_DIR / clean_filename).write_bytes(target_path.read_bytes())
    except Exception:
        pass

    chunks = ingest_subject(name)
    return {"subject": name, "filename": clean_filename, "chunks": chunks}


@app.post("/api/ingest", tags=["RAG Ingestion"])
def trigger_ingest():
    return ingest_all()


@app.get("/api/health", tags=["System"])
def health():
    try:
        count = get_vectorstore()._collection.count()
    except Exception:
        count = 0
    return {"ok": True, "chunks": count}


# 4. Serve the React build (must stay LAST, after all API routes)
import os
from fastapi.staticfiles import StaticFiles

FRONTEND_DIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frontend", "dist")

if os.path.isdir(FRONTEND_DIST):
    app.mount("/", StaticFiles(directory=FRONTEND_DIST, html=True), name="static")
else:
    @app.get("/")
    def read_root():
        return {"status": "Online", "note": "Frontend build not found"}


# 4. Clean baseline path checking anchor to avoid 404 response codes

# @app.get("/")
# def read_root():
#     return {
#         "status": "Online",
#         "project": "EduGuide Academic Platform Engine",
#         "rag_engine": "Gemini 3.8 / 3.5 Flash RAG Stack",
#         "voice_assistant": "Web Speech API TTS/STT Ready"
#     }

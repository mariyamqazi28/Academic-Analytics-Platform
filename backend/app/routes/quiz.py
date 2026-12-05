from fastapi import APIRouter
from pydantic import BaseModel
from app.rag_engine import generate_dynamic_quiz
from app.database import quiz_collection
import datetime

router = APIRouter()

class QuizGenerationRequest(BaseModel):
    topic: str
    num_questions: int = 10

class ScoreSubmissionRequest(BaseModel):
    user_id: str
    topic: str
    score: int
    total: int

@router.post("/generate")
async def fetch_quiz(request: QuizGenerationRequest):
    questions = generate_dynamic_quiz(request.topic, request.num_questions)
    return {"topic": request.topic, "questions": questions}

@router.post("/submit")
async def log_score(request: ScoreSubmissionRequest):
    record = {
        "user_id": request.user_id,
        "topic": request.topic,
        "score": request.score,
        "total": request.total,
        "timestamp": datetime.datetime.utcnow().isoformat()
    }
    try:
        await quiz_collection.insert_one(record)
    except Exception as e:
        print(f"Quiz DB note: {e}")

    # Synchronize student progress and admin live notifications
    try:
        from app.routes.students import MEM_STUDENTS, MEM_NOTIFICATIONS
        st_name = request.user_id
        for st in MEM_STUDENTS:
            if st["username"].lower() == st_name.lower() or st["id"] == st_name:
                st["quizzes_completed"] = st.get("quizzes_completed", 0) + 1
                curr_pct = round((request.score / max(request.total, 1)) * 100)
                st["average_score"] = round((st.get("average_score", curr_pct) + curr_pct) / 2)
                st["progress_pct"] = min(100, max(st.get("progress_pct", 0), curr_pct))
                break

        pct = round((request.score / max(request.total, 1)) * 100)
        notif = {
            "id": f"notif-{int(datetime.datetime.utcnow().timestamp())}",
            "type": "quiz",
            "student": request.user_id,
            "title": "Practice Quiz Accomplished",
            "message": f"{request.user_id} completed {request.topic} with {request.score}/{request.total} ({pct}%).",
            "timestamp": datetime.datetime.utcnow().isoformat(),
            "read": False
        }
        MEM_NOTIFICATIONS.insert(0, notif)
    except Exception as e:
        print(f"Quiz sync note: {e}")

    return {"message": "Performance logged successfully."}

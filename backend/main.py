"""Main entry point for EduGuide Academic Platform Engine & RAG Tutor.
Run: uvicorn main:app --reload --port 8000
"""
from app.main import app

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)

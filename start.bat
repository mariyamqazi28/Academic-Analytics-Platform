@echo off
echo ========================================================
echo Starting EduGuide Academic Analytics Platform & RAG Bot
echo ========================================================
start "Backend API Engine" cmd /k "cd /d "%~dp0backend" && venv\Scripts\activate && uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"
start "Frontend UI Compiler" cmd /k "cd /d "%~dp0frontend" && npm run dev"

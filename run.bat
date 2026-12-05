@echo off
echo ========================================================
echo STARTING EDUGUIDE ACADEMIC PLATFORM CLIENTS
echo ========================================================

:: 1. Launch Python FastAPI backend server session in a new terminal stack
echo Booting Python API engine stack...
start "Backend API Engine" cmd /k "cd /d "%~dp0backend" && venv\Scripts\activate && uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"

:: 2. Launch React UI Compiler pipeline natively in this window
echo Launching Frontend Web Compiler interface engine...
cd /d "%~dp0frontend" && call npm.cmd run dev

pause

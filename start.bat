@echo off
title Content Intelligence Tool
echo ========================================
echo   Content Intelligence Tool - Starting
echo ========================================
echo.

cd /d "%~dp0"

:: Kill any existing node processes on port 5000
echo Checking for processes on port 5000...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5000" ^| findstr "LISTENING"') do (
    echo Killing existing process on port 5000 (PID: %%a)
    taskkill /F /PID %%a >nul 2>&1
)

echo Starting Backend Server (port 5000)...
start "CI-Backend" cmd /k "cd /d "%~dp0" && node server/index.js"

echo Starting Frontend (port 3000)...
start "CI-Frontend" cmd /k "cd /d "%~dp0\client" && npm start"

echo.
echo ========================================
echo   Backend:  http://localhost:5000
echo   Frontend: http://localhost:3000
echo ========================================
echo.
echo Both servers are starting in separate windows.
echo Close this window anytime - servers keep running.
pause

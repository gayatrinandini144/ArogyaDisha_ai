@echo off
REM Double-click to install (first time only) and start the whole app.
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org then run this again. & pause & exit /b 1)
if not exist node_modules call npm run install:all
if not exist server\node_modules call npm run install:all
if not exist client\node_modules call npm run install:all
start "" cmd /c "timeout /t 8 >nul & start http://localhost:5173"
call npm run dev
pause

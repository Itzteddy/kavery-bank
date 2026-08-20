@echo off
title KAVERY BANK - Frontend
echo ============================================
echo  KAVERY BANK - Starting Frontend (React)
echo ============================================
cd /d "%~dp0frontend"
if not exist node_modules (
  echo Installing frontend dependencies...
  call npm install
  if errorlevel 1 (
    echo npm install failed. Check Node.js is installed.
    pause
    exit /b 1
  )
)
call npm run dev
pause
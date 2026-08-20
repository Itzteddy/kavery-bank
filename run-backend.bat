@echo off
title KAVERY BANK - Unified Application (Port 5173)
echo ============================================
echo  KAVERY BANK - Starting Application (Port 5173)
echo ============================================
set JAVA_HOME=%~dp0tools\jdk21

echo Checking for existing processes on port 5173...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5173 ^| findstr LISTENING 2^>nul') do (
    echo Freeing port 5173 (terminating PID %%a)...
    taskkill /f /pid %%a >nul 2>&1
)

if not exist "%~dp0backend\src\main\resources\static\index.html" (
    echo Building frontend assets for backend integration...
    cd /d "%~dp0frontend"
    call npm run build
)
cd /d "%~dp0backend"
echo Launching Unified Server on http://localhost:5173 ...
call ..\tools\maven\bin\mvn.cmd spring-boot:run
pause
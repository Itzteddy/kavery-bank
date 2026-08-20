@echo off
title KAVERY BANK - Unified Application (Port 5173)
echo ===================================================
echo  KAVERY BANK - Building and Starting Unified System
echo ===================================================
set JAVA_HOME=%~dp0tools\jdk21

echo Step 1: Building Frontend static assets...
cd /d "%~dp0frontend"
if not exist node_modules (
    echo Installing dependencies...
    call npm install
)
call npm run build

echo Step 2: Starting Unified Server on http://localhost:5173 ...
cd /d "%~dp0backend"
call ..\tools\maven\bin\mvn.cmd spring-boot:run

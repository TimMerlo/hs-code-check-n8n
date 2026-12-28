@echo off
REM WINDOWS: opens the HS Code Check in your browser. Starts n8n first if it is not running.
REM Developed by Teymur Adigozalov (github.com/TimMerlo)
if "%~1"=="wait" goto wait
title HS Code Check - Developed by Teymur Adigozalov
setlocal
set "PAGE=http://localhost:5678/webhook/hs-codes"
curl -s -m 3 http://localhost:5678/healthz >nul 2>nul
if errorlevel 1 goto startn8n
start "" "%PAGE%"
exit /b 0

:startn8n
if exist "%USERPROFILE%\.local\node\node.exe" set "PATH=%USERPROFILE%\.local\node;%PATH%"
set "NODE_OPTIONS=--use-system-ca"
set N8N_PORT=5678
REM Only reachable from this computer
set N8N_LISTEN_ADDRESS=127.0.0.1
set N8N_SECURE_COOKIE=false
set N8N_DIAGNOSTICS_ENABLED=false
set N8N_PERSONALIZATION_ENABLED=false
if not exist "%USERPROFILE%\.local\n8n\node_modules\.bin\n8n.cmd" (
  echo n8n is not installed yet. Run 1_install.bat first.
  pause
  exit /b 1
)
echo Starting n8n. The page opens by itself in about one minute.
echo Keep this window open while you use the tool. Close it when you finish.
start "" /min cmd /c ""%~f0" wait"
cd /d "%USERPROFILE%\.local\n8n"
call node_modules\.bin\n8n.cmd start
pause
exit /b 0

:wait
REM Small second window: waits up to 3 minutes for n8n, then opens the page
for /l %%i in (1,1,60) do (
  curl -s -m 3 -f http://localhost:5678/webhook/hs-codes >nul 2>nul && goto open
  timeout /t 3 /nobreak >nul
)
exit /b 1
:open
start "" http://localhost:5678/webhook/hs-codes
exit /b 0

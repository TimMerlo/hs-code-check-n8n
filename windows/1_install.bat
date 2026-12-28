@echo off
REM WINDOWS: adds the HS Code Check to n8n on this computer. No admin rights needed. Safe to run again.
REM It only adds its own two workflows. Other workflows are not changed.
REM Developed by Teymur Adigozalov (github.com/TimMerlo)
title HS Code Check - Developed by Teymur Adigozalov
setlocal
if exist "%USERPROFILE%\.local\node\node.exe" set "PATH=%USERPROFILE%\.local\node;%PATH%"
REM Trust the Windows certificate store too, for company networks that inspect HTTPS
set "NODE_OPTIONS=--use-system-ca"
set "N8N_DIAGNOSTICS_ENABLED=false"
set "HERE=%~dp0"
set "N8N_DIR=%USERPROFILE%\.local\n8n"
set "WORK=%TEMP%\hs_code_check"

if not exist "%HERE%HS_Code_Page_workflow.json" goto notunzipped
where node >nul 2>nul
if errorlevel 1 goto nonode
curl -s -m 3 http://localhost:5678/healthz >nul 2>nul
if not errorlevel 1 goto running

if exist "%N8N_DIR%\node_modules\.bin\n8n.cmd" goto haven8n
echo n8n is not on this computer yet. Installing it takes 5 to 15 minutes.
if not exist "%N8N_DIR%" mkdir "%N8N_DIR%"
cd /d "%N8N_DIR%"
if not exist package.json call npm init -y >nul
call npm install n8n@2.49.8
if errorlevel 1 goto failed

:haven8n
cd /d "%N8N_DIR%"
if not exist "%WORK%" mkdir "%WORK%"

echo 1 of 3: looking for your Claude key in n8n...
del "%WORK%\cred.json" "%WORK%\page.json" "%WORK%\excel.json" >nul 2>nul
call node_modules\.bin\n8n.cmd export:credentials --all --output="%WORK%\cred.json" >nul 2>nul
set "KEY=yes"
node "%HERE%connect_key.js" "%WORK%\cred.json" "%HERE%HS_Code_Page_workflow.json" "%WORK%\page.json"
if errorlevel 2 set "KEY=no"
node "%HERE%connect_key.js" "%WORK%\cred.json" "%HERE%HS_Code_Audit_workflow.json" "%WORK%\excel.json"
if exist "%WORK%\cred.json" del "%WORK%\cred.json"
if not exist "%WORK%\page.json" goto failed
if not exist "%WORK%\excel.json" goto failed

echo 2 of 3: adding the HS Code Check to n8n...
call node_modules\.bin\n8n.cmd import:workflow --input="%WORK%\page.json"
if errorlevel 1 goto failed
call node_modules\.bin\n8n.cmd import:workflow --input="%WORK%\excel.json"
if errorlevel 1 goto failed

echo 3 of 3: switching it on...
call node_modules\.bin\n8n.cmd publish:workflow --id=HsCodePage000001
if errorlevel 1 goto failed
call node_modules\.bin\n8n.cmd publish:workflow --id=HsCodeCheck00001
if errorlevel 1 goto failed
del "%WORK%\page.json" "%WORK%\excel.json" >nul 2>nul

echo.
if "%KEY%"=="no" goto nokey
echo DONE. Now double-click 2_start.bat
pause
exit /b 0

:nokey
echo ALMOST DONE. This n8n has no Claude key yet.
echo Follow step 3 in README_WINDOWS.txt, then run this file again.
pause
exit /b 0

:notunzipped
echo Please unzip the whole folder first, then run this file from the unzipped folder.
goto failed
:nonode
echo Node.js was not found. Install Node.js 24 LTS from nodejs.org, then run this file again.
goto failed
:running
echo n8n is running now. Close its black window first, then run this file again.
goto failed

:failed
echo.
echo The installation was NOT finished. Please take a screenshot of this window.
pause
exit /b 1

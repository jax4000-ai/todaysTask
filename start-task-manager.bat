@echo off
title Family Task Manager
cd /d "%~dp0"

:: Start the Vite dev server in the background
start /min cmd /c "npm run dev"

:: Wait for the server to be ready
timeout /t 4 /nobreak >nul

:: Open in a small Chrome window (app mode = no browser toolbar)
start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --app=http://localhost:5173 --window-size=480,700 --window-position=100,100

:: If Chrome is not found at default path, try Edge
if errorlevel 1 (
    start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --app=http://localhost:5173 --window-size=480,700 --window-position=100,100
)

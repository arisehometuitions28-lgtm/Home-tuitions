@echo off
title ARISE HOME TUITIONS - LIVE CLOUD RUNNER
cd /d "%~dp0"

echo =======================================================
echo   ARISE HOME TUITIONS - STARTING BACKEND & DATABASE
echo =======================================================

:: Start the backend and postgres engine
start "Arise Backend Server" cmd /k "node server/src/server.js"

echo Waiting 5 seconds for backend to initialize...
timeout /t 5 /nobreak >nul

:: Start Cloudflare Tunnel pointing to port 5000
echo Starting Cloudflare Tunnel...
start "Arise Cloudflare Live Tunnel" cmd /k "cloudflared.exe tunnel --url http://localhost:5000"

echo =======================================================
echo   BACKEND & TUNNEL ARE LAUNCHED!
echo   Please keep these windows open while sharing the app.
echo =======================================================

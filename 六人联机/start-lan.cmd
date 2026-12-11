@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
title JieGeng - Six players
set "HOST=0.0.0.0"
set "PORT=8765"
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" "server.cjs"
) else (
  where node.exe >nul 2>nul
  if errorlevel 1 (
    echo Please install Node.js 18 or later, or use the Android app as the Wi-Fi entry.
  ) else (
    node.exe "server.cjs"
  )
)
pause

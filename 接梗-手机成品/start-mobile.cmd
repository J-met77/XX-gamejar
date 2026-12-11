@echo off
where python.exe >nul 2>&1
if not errorlevel 1 (
  python.exe -X utf8 "%~dp0serve.py" --lan
) else (
  py.exe -3 -X utf8 "%~dp0serve.py" --lan
)
pause

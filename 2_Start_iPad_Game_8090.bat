@echo off
cd /d "%~dp0"
set PY=D:\ComfyUI\python_embeded\python.exe
if not exist "%PY%" (
    echo [ERROR] Python not found: %PY%
    pause
    exit /b 1
)
"%PY%" scripts\lan_server.py
pause

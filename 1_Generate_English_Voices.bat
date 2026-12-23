@echo off
cd /d "%~dp0"
set PY=D:\ComfyUI\python_embeded\python.exe
if not exist "%PY%" set PY=python
"%PY%" scripts\generate_en_voices.py %*
pause

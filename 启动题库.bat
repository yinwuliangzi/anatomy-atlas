@echo off
cd /d "%~dp0"
set "PORT=8765"
set "PY=C:\Users\xuxiaoyang\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe"
if not exist "%PY%" set "PY=python"
start "" "http://127.0.0.1:%PORT%/"
"%PY%" -m http.server %PORT% --bind 127.0.0.1

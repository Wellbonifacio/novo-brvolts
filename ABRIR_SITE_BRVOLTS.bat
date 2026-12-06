@echo off
title BRvolts — Preview Local (http://127.0.0.1:8089)
cd /d "%~dp0"
echo Iniciando servidor local da BRvolts na porta 8089...
start "" http://127.0.0.1:8089/
python server.py 8089
pause

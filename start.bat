@echo off
cd /d "%~dp0"
start "Birthday Web" cmd /k "py -m http.server 8000 --bind 127.0.0.1"
start "Birthday Tunnel" cmd /k "cloudflared tunnel --url http://127.0.0.1:8000"
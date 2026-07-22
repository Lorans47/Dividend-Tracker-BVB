@echo off
set PATH=C:\Program Files\nodejs;%PATH%
cd /d "%~dp0"
npx expo start --web --port 8081 --clear

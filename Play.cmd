@echo off
setlocal
cd /d "%~dp0"
title Queue - Local game
echo Leave this window open while playing. Press Ctrl+C to stop.
echo Local game: http://127.0.0.1:7777/
"%~dp0pixel-tavern-server.exe" --play
if errorlevel 1 (
    echo Could not start the server. Check whether port 7777 is already in use.
    pause
)

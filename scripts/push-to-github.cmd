@echo off
rem Double-click helper: runs push-to-github.ps1 with the right settings.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0push-to-github.ps1" %*
echo.
pause

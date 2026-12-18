@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\reconvert.ps1" %1
set "RC=%errorlevel%"
echo.
pause
exit /b %RC%

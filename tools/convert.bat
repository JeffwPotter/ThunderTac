@echo off
rem Drag a replay .zip (or a folder of .wrpl pieces) onto this file.
rem The match goes to the matches folder the viewer uses, which is kept outside
rem the program folder so updates never lose it:
rem   %LocalAppData%\WTReplayViewer\sessions
setlocal
if "%~1"=="" (
  echo Drag a replay .zip or a folder of .wrpl pieces onto this file.
  pause
  exit /b 1
)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0reconvert.ps1" -ImportOnly -Replay "%~1"
set "RC=%errorlevel%"
if not "%RC%"=="0" echo Conversion failed. The original match was preserved.
pause
exit /b %RC%

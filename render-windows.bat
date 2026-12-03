@echo off
setlocal
set "MODE=%~1"
if "%MODE%"=="" set "MODE=Full"
if /I not "%MODE%"=="Full" if /I not "%MODE%"=="Test" (
  echo Usage: render-windows.bat [Full^|Test]
  exit /b 2
)
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0render-windows.ps1" -Mode "%MODE%"
exit /b %ERRORLEVEL%

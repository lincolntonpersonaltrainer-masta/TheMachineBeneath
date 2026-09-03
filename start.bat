@echo off
title The Machine Beneath
cd /d "%~dp0"
set PORT=8765

echo Starting http://127.0.0.1:%PORT%/
echo Close this window to stop the site.
echo.

start "" cmd /c "timeout /t 1 /nobreak >nul & start http://127.0.0.1:%PORT%/index.html"

where py >nul 2>&1
if %errorlevel%==0 (
  py -3 -m http.server %PORT% --bind 127.0.0.1
  goto :eof
)

where python >nul 2>&1
if %errorlevel%==0 (
  python -m http.server %PORT% --bind 127.0.0.1
  goto :eof
)

echo Python was not found. Install it from https://www.python.org/downloads/
echo ^(check "Add python.exe to PATH" during setup^)
pause
exit /b 1

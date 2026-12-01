@echo off
title Zorant - build and pack for cPanel
setlocal
set ROOT=%~dp0
set OUT=%ROOT%deploy
if exist "%OUT%" rmdir /s /q "%OUT%"
mkdir "%OUT%"

echo === Building the frontend ===
cd /d "%ROOT%frontend"
call npm run build
if errorlevel 1 goto :fail
powershell -NoProfile -Command "Compress-Archive -Path dist\* -DestinationPath %OUT%\frontend-dist.zip -Force"
if errorlevel 1 goto :fail

echo === Packing the backend (no .env, .venv, database or caches) ===
robocopy "%ROOT%backend" "%OUT%\backend" /E /XD .venv __pycache__ .ruff_cache logs staticfiles /XF .env .env.local .secret_key *.sqlite3 *.pyc .gitkeep /NFL /NDL /NJH /NJS
powershell -NoProfile -Command "Compress-Archive -Path %OUT%\backend\* -DestinationPath %OUT%\zorant-backend.zip -Force"
if errorlevel 1 goto :fail
rmdir /s /q "%OUT%\backend"

echo.
echo DONE. Upload these two files in cPanel File Manager:
echo   %OUT%\frontend-dist.zip
echo   %OUT%\zorant-backend.zip
explorer "%OUT%"
pause
exit /b 0

:fail
echo.
echo BUILD FAILED - send a screenshot of this window to Claude.
pause
exit /b 1

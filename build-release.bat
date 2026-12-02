@echo off
title Zorant - test, build and package release
setlocal
set ROOT=%~dp0
set OUT=%ROOT%deploy
if exist "%OUT%\release" rmdir /s /q "%OUT%\release"
if exist "%OUT%\release.zip" del "%OUT%\release.zip"
mkdir "%OUT%\release\zorant_api" "%OUT%\release\public_html" 2>nul

echo === 1/4 Backend checks and tests ===
cd /d "%ROOT%backend"
call .venv\Scripts\activate.bat
pip install -q -r requirements.txt
python manage.py makemigrations --check --dry-run
if errorlevel 1 goto :fail
python manage.py test
if errorlevel 1 goto :fail

echo === 2/4 Building the website ===
cd /d "%ROOT%frontend"
call npm install
if errorlevel 1 goto :fail
call npm run build
if errorlevel 1 goto :fail

echo === 3/4 Collecting files ===
robocopy "%ROOT%backend" "%OUT%\release\zorant_api" /E /XD .venv __pycache__ .ruff_cache logs staticfiles private_uploads /XF .env .env.local .secret_key *.sqlite3 *.pyc .gitkeep /NFL /NDL /NJH /NJS
copy /y "%ROOT%frontend\dist\index.html" "%OUT%\release\public_html\" >nul
robocopy "%ROOT%frontend\dist\assets" "%OUT%\release\public_html\assets" /E /NFL /NDL /NJH /NJS

echo === 4/4 Packing release.zip ===
tar -a -c -f "%OUT%\release.zip" -C "%OUT%\release" zorant_api public_html
if errorlevel 1 goto :fail
echo.
echo DONE. All tests passed. Upload deploy\release.zip to /home/zoranttechnology in cPanel File Manager.
explorer "%OUT%"
pause
exit /b 0

:fail
echo.
echo STOPPED - something failed above. Send a screenshot of this window to Claude.
pause
exit /b 1

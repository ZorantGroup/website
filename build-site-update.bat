@echo off
title Zorant - build site update
set ROOT=%~dp0
if not exist "%ROOT%deploy" mkdir "%ROOT%deploy"
cd /d "%ROOT%frontend"
call npm run build
if errorlevel 1 goto :fail
if exist "%ROOT%deploy\site_update.zip" del "%ROOT%deploy\site_update.zip"
tar -a -c -f "%ROOT%deploy\site_update.zip" -C dist index.html assets
if errorlevel 1 goto :fail
echo.
echo DONE. Upload deploy\site_update.zip to /home/zoranttechnology in cPanel File Manager.
explorer "%ROOT%deploy"
pause
exit /b 0
:fail
echo BUILD FAILED - send a screenshot to Claude.
pause
exit /b 1

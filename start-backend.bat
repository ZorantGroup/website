@echo off
title Zorant backend
cd /d "%~dp0backend"
call .venv\Scripts\activate.bat
python manage.py migrate
python manage.py createcachetable
rem Local test admin. Set ADMIN_PASSWORD beforehand, or type it when asked.
if not defined ADMIN_PASSWORD set /p ADMIN_PASSWORD=Password for local admin hr@test.com:
python manage.py create_admin --email hr@test.com --role hr_admin --superuser
python manage.py runserver 8000
pause

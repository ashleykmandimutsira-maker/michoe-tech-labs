@echo off
REM Identify the script window and move into the project directory.
title Michoe Tech Labs - Flask

cd /d "%~dp0"

echo ========================================
echo       MICHOE TECH LABS
echo ========================================
echo.

REM Create the local virtual environment if it does not exist.
if not exist ".venv\Scripts\python.exe" (
    echo Creating virtual environment...
    python -m venv .venv
)

REM Activate the project environment so Flask uses the correct interpreter.
call ".venv\Scripts\activate.bat"

REM Install all declared application dependencies when the environment is new.
python -c "import flask, openai, dotenv" >nul 2>&1
if errorlevel 1 (
    echo Installing project dependencies...
    python -m pip install -r requirements.txt
)

echo.
echo Starting Michoe Tech Labs...
echo.

REM Start the Flask development server in a separate command window.
start "Michoe Tech Labs Server" cmd /k "python app.py"

REM Give Flask time to bind to port 5000 before opening the browser.
timeout /t 3 /nobreak >nul

REM Open the local homepage in the default browser.
start "" "http://127.0.0.1:5000/"

exit
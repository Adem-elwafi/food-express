@echo off
chcp 65001 >nul
setlocal

set "ROOT=%~dp0"

echo ==================================================
echo   FoodExpress - MEAN Stack Launcher
echo ==================================================
echo.

REM 1. Ensure MongoDB Windows service is running (non-fatal)
sc query MongoDB 2>nul | findstr /i "RUNNING" >nul
if errorlevel 1 (
    echo [1/4] Starting MongoDB service...
    net start MongoDB >nul 2>&1
    if errorlevel 1 (
        echo       Note: Could not start MongoDB service automatically.
        echo       Make sure MongoDB is already running on 127.0.0.1:27017.
    ) else (
        echo       MongoDB service started.
    )
) else (
    echo [1/4] MongoDB service is already running.
)

REM 2. Install dependencies if node_modules are missing
if not exist "%ROOT%backend\node_modules" (
    echo [2/4] Installing backend dependencies...
    pushd "%ROOT%backend"
    call npm install
    popd
) else (
    echo [2/4] Backend dependencies ready.
)

if not exist "%ROOT%frontend\node_modules" (
    echo [3/4] Installing frontend dependencies...
    pushd "%ROOT%frontend"
    call npm install
    popd
) else (
    echo [3/4] Frontend dependencies ready.
)

REM 3. Start Backend & Frontend in separate terminal windows
echo [4/4] Launching Backend (:5050) and Frontend (:4200)...
start "FoodExpress Backend (5050)" /D "%ROOT%backend" cmd /k "npm start"
timeout /t 2 /nobreak >nul
start "FoodExpress Frontend (4200)" /D "%ROOT%frontend" cmd /k "npx ng serve --port 4200 --open"

echo.
echo ==================================================
echo   FoodExpress is launching!
echo   Frontend : http://localhost:4200
echo   API      : http://localhost:5050/api/health
echo.
echo   Demo Accounts (Password: Password123!):
echo     - Client       : client@foodexpress.tn
echo     - Restaurateur : restaurateur@foodexpress.tn
echo     - Admin        : admin@foodexpress.tn
echo ==================================================
echo.
pause

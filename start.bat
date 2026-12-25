@echo off
chcp 65001 >nul
title LocalBot - Running
color 0A

:: Check Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [X] Node.js not found! Please run setup.bat first.
    pause
    exit /b 1
)

:: Check if node_modules or .env are missing
if not exist "node_modules" (
    echo [!] Missing dependencies. Please run setup.bat first.
    pause
    exit /b 1
)

if not exist ".env" (
    echo [!] Missing .env file. Please run setup.bat first.
    pause
    exit /b 1
)

:: Read port from .env (default 3000)
set PORT=3000
for /f "tokens=1,* delims==" %%a in ('findstr /b "PORT=" .env') do set PORT=%%b

:: Check if the port is already in use (bot already running)
netstat -ano | findstr ":%PORT% " | findstr "LISTENING" >nul 2>&1
if %errorlevel% equ 0 (
    echo [!] LocalBot appears to be already running on port %PORT%!
    echo     Dashboard: http://127.0.0.1:%PORT%
    echo.
    set /p OPEN_TAB="Do you want to open the dashboard in your browser? (y/N): "
    if /i "%OPEN_TAB%"=="y" start "" http://127.0.0.1:%PORT%
    exit /b 0
)

echo ==================================================
echo   Starting LocalBot...
echo   Dashboard: http://127.0.0.1:%PORT%
echo ==================================================
echo.

:: Open browser only on first run
if not exist ".dashboard_opened" (
    echo ok > .dashboard_opened
    start "" http://127.0.0.1:%PORT%
) else (
    echo [*] Dashboard ready at http://127.0.0.1:%PORT% (refresh your open tab)
)

node index.js

echo.
echo [!] The bot has stopped.
pause
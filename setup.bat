@echo off
chcp 65001 >nul
title LocalBot - Automatic Setup
color 0B

echo ==================================================
echo          LocalBot - Automatic Setup
echo ==================================================
echo.

:: 1. Check if Node.js is installed
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Node.js was not found on your system.
    echo [*] Trying to install Node.js LTS via winget...
    echo.
    where winget >nul 2>&1
    if %errorlevel% neq 0 (
        echo [X] winget is not available on this Windows version.
        echo     Please download and install Node.js LTS manually from:
        echo     https://nodejs.org/
        echo.
        pause
        exit /b 1
    )
    winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
    if %errorlevel% neq 0 (
        echo.
        echo [X] Automatic installation of Node.js failed.
        echo     Please install it manually from https://nodejs.org/ and run setup.bat again.
        echo.
        pause
        exit /b 1
    )
    echo.
    echo [OK] Node.js has been installed!
    echo      Please close this window and run setup.bat again to finish setup.
    echo.
    pause
    exit /b 0
)

for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo [OK] Node.js found: %NODE_VER%
echo.

:: 2. Install npm dependencies
echo [*] Installing dependencies (npm install)...
call npm install
if %errorlevel% neq 0 (
    echo.
    echo [X] Error during npm install. Check your internet connection and try again.
    echo.
    pause
    exit /b 1
)
echo [OK] Dependencies installed!
echo.

:: 3. Configure .env file if it doesn't exist
if exist ".env" (
    echo [OK] .env file already exists.
) else (
    echo [*] Configuring .env file
    echo.
    set /p BOT_TOKEN="Paste your bot DISCORD_TOKEN: "
    set /p BOT_PORT="Dashboard port [press Enter for 3000]: "
    if "%BOT_PORT%"=="" set BOT_PORT=3000
    (
        echo DISCORD_TOKEN=%BOT_TOKEN%
        echo PORT=%BOT_PORT%
    ) > .env
    echo.
    echo [OK] .env file created successfully!
)

echo.
echo ==================================================
echo   Setup complete! You can now run start.bat
echo ==================================================
echo.
pause
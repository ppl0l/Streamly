@echo off
title STREAMLY - Online Cinema
cd /d "%~dp0"

echo   Starting STREAMLY

if not exist "client\dist\index.html" (
  echo Building client...
  call npm --prefix client run build
  if errorlevel 1 (
    echo Client build failed!
    pause
    exit /b 1
  )
)

if not exist "server\dist\index.js" (
  echo Building server
  call npm --prefix server run build
  if errorlevel 1 (
    echo Server build failed!
    pause
    exit /b 1
  )
)

set CLIENT_URL=http://localhost:5000
set RESET_SESSION_ON_BOOT=true

echo Opening http://localhost:5000 in browser
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:5000"

cd /d "%~dp0server"
node dist\index.js

echo.
echo Server stopped.
pause

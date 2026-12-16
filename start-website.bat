@echo off
setlocal
cd /d "%~dp0"

echo ==================================================
echo   DSA with Python - Full Playlist Tracker (Next.js)
echo ==================================================

if not exist "node_modules" (
  echo Installing dependencies for the first time...
  call npm install
  if errorlevel 1 (
    echo Failed to install dependencies. Please verify Node.js is installed.
    pause
    exit /b 1
  )
)

echo Starting local server at http://localhost:3000 ...
start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:3000"
call npm run dev

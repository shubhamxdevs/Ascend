@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 22.13 or newer and open this launcher again.
  pause
  exit /b 1
)
if not exist node_modules\.bin\vite.cmd (
  echo Installing Ascend dependencies ...
  call npm ci
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
echo Open the localhost address shown below. Press Ctrl+C to stop.
call npm run dev
if errorlevel 1 pause

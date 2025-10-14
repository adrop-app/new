@echo off
cd /d "%~dp0"

if "%1"=="start" (
    echo Starting backup scheduler...
    start /B node backup-scheduler.js start
    echo Backup scheduler started in background
) else if "%1"=="stop" (
    echo Stopping backup scheduler...
    taskkill /f /im node.exe 2>nul
    echo Backup scheduler stopped
) else if "%1"=="status" (
    node backup-scheduler.js status
) else if "%1"=="run-now" (
    echo Running immediate backup...
    node backup-scheduler.js run-now
) else (
    echo Usage: scheduler-manager.bat [start^|stop^|status^|run-now]
    echo.
    echo Commands:
    echo   start     - Start the backup scheduler in background
    echo   stop      - Stop the backup scheduler
    echo   status    - Show scheduler status
    echo   run-now   - Run backup immediately
)

@echo off
setlocal

set "BIN_DIR=%~dp0bin"
set "WWW_DIR=%~dp0www"
set "MODEL_PATH=%BIN_DIR%\model.gguf"
set "EXE_PATH=%BIN_DIR%\llama-server.exe"

if not exist "%EXE_PATH%" (
    echo Error: llama-server.exe not found at %EXE_PATH%
    echo Please run setup.ps1 first.
    pause
    exit /b 1
)

if not exist "%MODEL_PATH%" (
    echo Error: model.gguf not found at %MODEL_PATH%
    echo Please run setup.ps1 first.
    pause
    exit /b 1
)

echo Starting Llama Server...
echo Access the chat at http://127.0.0.1:8080
echo Close this window to stop the server.

:: Start server in background or new window
start "OfflineAI Server" "%EXE_PATH%" -m "%MODEL_PATH%" -c 8192 --port 8080 --host 127.0.0.1 --n-gpu-layers 0

:: Wait a moment for server to initialize
timeout /t 5 >nul

:: Open frontend
start "" "%WWW_DIR%\index.html"

echo Server is running.
echo To chat, go to the opened browser window.

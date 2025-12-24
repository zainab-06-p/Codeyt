$ErrorActionPreference = "Stop"

$baseDir = $PSScriptRoot
$binDir = Join-Path $baseDir "bin"
$wwwDir = Join-Path $baseDir "www"

# URLs
$llamaUrl = "https://github.com/ggml-org/llama.cpp/releases/download/b4300/llama-b4300-bin-win-avx2-x64.zip"
$modelUrl = "https://huggingface.co/TheBloke/TinyLlama-1.1B-Chat-v1.0-GGUF/resolve/main/tinyllama-1.1b-chat-v1.0.Q4_K_M.gguf"
$markedUrl = "https://cdn.jsdelivr.net/npm/marked/marked.min.js"

# Create directories
if (-not (Test-Path $binDir)) {
    New-Item -ItemType Directory -Path $binDir | Out-Null
    Write-Host "Created bin directory."
}

# Download marked.js for frontend
$markedPath = Join-Path $wwwDir "marked.min.js"
if (-not (Test-Path $markedPath)) {
    Write-Host "Downloading marked.js for markdown rendering..."
    Invoke-WebRequest -Uri $markedUrl -OutFile $markedPath
}

# Download llama.cpp
$zipPath = Join-Path $binDir "llama.zip"
# Check for llama-server.exe AND llama.dll to ensure integrity, or just force update if user reported error
# We will use a marker file or just check if dll exists
$exePath = Join-Path $binDir "llama-server.exe"
$dllPath = Join-Path $binDir "llama.dll"

if (-not (Test-Path $exePath) -or -not (Test-Path $dllPath)) {
    Write-Host "Downloading/Updating llama.cpp server and dependencies..."
    Invoke-WebRequest -Uri $llamaUrl -OutFile $zipPath
    
    Write-Host "Extracting files..."
    $tempDir = Join-Path $binDir "temp_extract"
    if (Test-Path $tempDir) { Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue }
    
    Expand-Archive -Path $zipPath -DestinationPath $tempDir -Force
    
    # Find the folder containing the exe (sometimes it's in a subfolder)
    $exeFile = Get-ChildItem -Path $tempDir -Filter "llama-server.exe" -Recurse | Select-Object -First 1
    
    if ($exeFile) {
        $sourceDir = $exeFile.Directory.FullName
        Write-Host "Found binaries in: $sourceDir"
        
        # Copy EVERYTHING from that directory to bin
        Copy-Item -Path "$sourceDir\*" -Destination $binDir -Force -Recurse
        
        Write-Host "llama-server.exe and dependencies installed."
    } else {
        Write-Error "Could not find llama-server.exe in the downloaded zip."
    }
    
    # Cleanup
    Start-Sleep -Seconds 1
    Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue
    Remove-Item -Path $zipPath -Force -ErrorAction SilentlyContinue
} else {
    Write-Host "llama-server.exe and dependencies already exist. Skipping."
}

# Download Model
$modelPath = Join-Path $binDir "model.gguf"
if (-not (Test-Path $modelPath)) {
    Write-Host "Downloading Model (TinyLlama 1.1B)... This may take a while..."
    try {
        Start-BitsTransfer -Source $modelUrl -Destination $modelPath -Priority Foreground
    } catch {
        Write-Host "BitsTransfer failed, falling back to Invoke-WebRequest..."
        Invoke-WebRequest -Uri $modelUrl -OutFile $modelPath
    }
    Write-Host "Model downloaded."
} else {
    Write-Host "Model already exists. Skipping."
}

Write-Host "Setup Complete! You can now run 'run.bat'."

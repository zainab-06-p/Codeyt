$ErrorActionPreference = "Stop"
$binDir = Join-Path $PSScriptRoot "bin"
$modelPath = Join-Path $binDir "model.gguf"
$backupPath = Join-Path $binDir "model.old.gguf"

# Qwen 2.5 Coder 7B Instruct - Excellent for coding
$newModelUrl = "https://huggingface.co/Qwen/Qwen2.5-Coder-7B-Instruct-GGUF/resolve/main/qwen2.5-coder-7b-instruct-q4_k_m.gguf"

Write-Host "WARNING: This will download a new AI Model (~4.5 GB)."
Write-Host "It is much smarter at coding than the current one."
Write-Host "Ensure you have good internet connection."
Write-Host ""
$confirmation = Read-Host "Do you want to continue? (y/n)"

if ($confirmation -ne 'y') {
    Write-Host "Cancelled."
    exit
}

# Backup existing model
if (Test-Path $modelPath) {
    Write-Host "Backing up current model to model.old.gguf..."
    Move-Item -Path $modelPath -Destination $backupPath -Force
}

Write-Host "Downloading Qwen 2.5 Coder 7B... (This will take time)"
try {
    Start-BitsTransfer -Source $newModelUrl -Destination $modelPath -Priority Foreground
} catch {
    Write-Host "BitsTransfer failed, using standard download..."
    Invoke-WebRequest -Uri $newModelUrl -OutFile $modelPath
}

Write-Host "Upgrade Complete! Restart the app (close black window and run run.bat) to use the new brain."

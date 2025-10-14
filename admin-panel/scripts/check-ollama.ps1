Write-Host "[AI Check] Checking Ollama installation..." -ForegroundColor Cyan

# Check if Ollama is installed
try {
    $version = ollama --version 2>$null
    if ($version) {
        Write-Host "[AI Check] ✓ Ollama installed: $version" -ForegroundColor Green
    } else {
        Write-Host "[AI Check] ✗ Ollama not found in PATH" -ForegroundColor Red
        Write-Host "[AI Check] Please install from: https://ollama.com/download" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "[AI Check] ✗ Ollama not installed" -ForegroundColor Red
    Write-Host "[AI Check] Please install from: https://ollama.com/download" -ForegroundColor Yellow
    exit 1
}

# Check if Ollama service is running
try {
    $response = Invoke-WebRequest -Uri "http://localhost:11434" -TimeoutSec 5 -ErrorAction Stop
    Write-Host "[AI Check] ✓ Ollama service is running" -ForegroundColor Green
} catch {
    Write-Host "[AI Check] ✗ Ollama service not running" -ForegroundColor Red
    Write-Host "[AI Check] Starting Ollama service..." -ForegroundColor Yellow
    Start-Process -NoNewWindow -FilePath "ollama" -ArgumentList "serve"
    Start-Sleep 5
}

# Check if models are installed
Write-Host "[AI Check] Checking models..." -ForegroundColor Cyan
$models = ollama list 2>$null | Out-String

if ($models -match "tinyllama") {
    Write-Host "[AI Check] ✓ tinyllama model found" -ForegroundColor Green
} else {
    Write-Host "[AI Check] Installing tinyllama model..." -ForegroundColor Yellow
    ollama pull tinyllama
}

if ($models -match "all-minilm") {
    Write-Host "[AI Check] ✓ all-minilm model found" -ForegroundColor Green
} else {
    Write-Host "[AI Check] Installing all-minilm model..." -ForegroundColor Yellow
    ollama pull all-minilm
}

Write-Host "[AI Check] ✓ All checks completed!" -ForegroundColor Green

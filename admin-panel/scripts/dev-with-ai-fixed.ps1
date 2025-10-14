Write-Host "[Dev] Starting Next.js with AI env (Ollama @ http://localhost:11434)" -ForegroundColor Cyan

# Add Ollama to PATH if not already there
$ollamaPath = "C:\Users\$env:USERNAME\AppData\Local\Programs\Ollama"
if (Test-Path $ollamaPath -and $env:PATH -notlike "*$ollamaPath*") {
    $env:PATH = "$env:PATH;$ollamaPath"
    Write-Host "[Dev] Added Ollama to PATH" -ForegroundColor Yellow
}

# Set AI environment variables
$env:AI_PROVIDER = "ollama"
$env:AI_BASE_URL = "http://localhost:11434"
$env:AI_MODEL = "tinyllama"
$env:AI_EMBED_MODEL = "all-minilm"

# Start Ollama service if not running
try {
    $response = Invoke-WebRequest -Uri "http://localhost:11434" -TimeoutSec 2 -ErrorAction Stop
    Write-Host "[Dev] ✓ Ollama service is running" -ForegroundColor Green
} catch {
    Write-Host "[Dev] Starting Ollama service..." -ForegroundColor Yellow
    Start-Process -WindowStyle Hidden -FilePath "ollama" -ArgumentList "serve"
    Start-Sleep 3
}

npm run dev

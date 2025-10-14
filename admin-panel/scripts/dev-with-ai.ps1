Write-Host '[Dev] Starting Next.js with AI environment' -ForegroundColor Cyan

# Add Ollama to PATH if needed
$ollamaPath = Join-Path $env:LOCALAPPDATA 'Programs\Ollama'
if (Test-Path -LiteralPath $ollamaPath) {
    if ($env:PATH -notlike "*$ollamaPath*") {
        $env:PATH = "$env:PATH;$ollamaPath"
        Write-Host '[Dev] Added Ollama to PATH' -ForegroundColor Yellow
    }
}

# Set AI environment variables (only if not already set)
if (-not $env:AI_PROVIDER) { $env:AI_PROVIDER = 'ollama' }
if (-not $env:AI_BASE_URL) { $env:AI_BASE_URL = 'http://localhost:11434' }
if (-not $env:AI_MODEL) { $env:AI_MODEL = 'tinyllama' }
if (-not $env:AI_EMBED_MODEL) { $env:AI_EMBED_MODEL = 'all-minilm' }

# Check if Ollama is running
Write-Host '[Dev] Checking Ollama service...' -ForegroundColor Cyan
$ollamaRunning = $false
try {
    Invoke-WebRequest -Uri 'http://localhost:11434' -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop | Out-Null
    $ollamaRunning = $true
    Write-Host '[Dev] ✓ Ollama service is already running' -ForegroundColor Green
} catch {
    # Not running
}

if (-not $ollamaRunning) {
    Write-Host '[Dev] Ollama not running, attempting to start...' -ForegroundColor Yellow
    $ollamaExe = Join-Path $ollamaPath 'ollama.exe'
    if (Get-Command 'ollama' -ErrorAction SilentlyContinue) {
        Start-Process -WindowStyle Hidden -FilePath 'ollama' -ArgumentList 'serve' -ErrorAction SilentlyContinue
    } elseif (Test-Path -LiteralPath $ollamaExe) {
        Start-Process -WindowStyle Hidden -FilePath $ollamaExe -ArgumentList 'serve' -ErrorAction SilentlyContinue
    } else {
        Write-Host '[Dev] ⚠ Ollama not found. AI will work in fallback mode' -ForegroundColor Yellow
    }
    Start-Sleep -Seconds 3
}

# Run cleanup (ignore non-zero exit)
Write-Host '[Dev] Running cleanup...' -ForegroundColor Cyan
npm run cleanup | Out-Host

# Start Next.js
Write-Host '[Dev] Starting Next.js dev server...' -ForegroundColor Cyan
npx next dev

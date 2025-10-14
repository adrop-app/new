param(
  [switch]$SkipInstall
)

Write-Host "[AI Setup] Preparing TinyLlama + embeddings on Ollama (Windows)" -ForegroundColor Cyan

function Test-Command {
  param([string]$Name)
  $null -ne (Get-Command $Name -ErrorAction SilentlyContinue)
}

if (-not $SkipInstall) {
  if (-not (Test-Command ollama)) {
    Write-Host "[AI Setup] Ollama not found. Attempting install via winget..." -ForegroundColor Yellow
    if (Test-Command winget) {
      winget install -e --id Ollama.Ollama -h || Write-Host "[AI Setup] winget install failed. Install Ollama manually: https://ollama.com/download" -ForegroundColor Red
    } elseif (Test-Command choco) {
      choco install ollama -y || Write-Host "[AI Setup] choco install failed. Install Ollama manually: https://ollama.com/download" -ForegroundColor Red
    } else {
      Write-Host "[AI Setup] Neither winget nor choco available. Please install Ollama manually: https://ollama.com/download" -ForegroundColor Red
    }
  }
}

if (Test-Command ollama) {
  Write-Host "[AI Setup] Pulling models (this may take a few minutes)..." -ForegroundColor Cyan
  try { ollama pull tinyllama } catch { Write-Host "[AI Setup] tinyllama pull failed. You can run 'ollama pull tinyllama' later." -ForegroundColor Yellow }
  try { ollama pull all-minilm } catch { Write-Host "[AI Setup] all-minilm pull failed. You can run 'ollama pull all-minilm' later." -ForegroundColor Yellow }
  Write-Host "[AI Setup] If Ollama service is not running, start it from Start Menu or run: 'ollama serve'" -ForegroundColor Green
} else {
  Write-Host "[AI Setup] Skipping model pulls because Ollama is not available." -ForegroundColor Yellow
}

Write-Host "[AI Setup] Done." -ForegroundColor Green

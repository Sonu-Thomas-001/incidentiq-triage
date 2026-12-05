# One-shot local setup (Windows PowerShell). Run from the repo root:
#   .\scripts\setup.ps1 [-DemoPassword <pw>] [-SkipFrontend]
param(
    [string]$DemoPassword = "",
    [switch]$SkipFrontend
)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not (Test-Path backend\.venv)) { python -m venv backend\.venv }
$py = Join-Path $root "backend\.venv\Scripts\python.exe"
& $py -m pip install --upgrade pip | Out-Null
& $py -m pip install -r backend\requirements-dev.txt

if (-not (Test-Path backend\.env)) { Copy-Item .env.example backend\.env }
if ($DemoPassword) { $env:DEMO_PASSWORD = $DemoPassword }

Push-Location backend
& $py -m alembic upgrade head
& $py -m app.db.seed
Pop-Location

if (-not $SkipFrontend) {
    Push-Location frontend
    npm ci
    Pop-Location
}
Write-Host "Setup done. Start the app with .\scripts\dev.ps1"

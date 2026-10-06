#!/usr/bin/env pwsh
# NextQuest - Start local development servers
# Usage: .\start.ps1

param(
    [switch]$NoBrowser,
    [switch]$ApiOnly,
    [switch]$WebOnly
)

$ErrorActionPreference = "Stop"

function Write-Step($msg) {
    Write-Host "`n[NextQuest] $msg" -ForegroundColor Cyan
}

function Write-Ok($msg) {
    Write-Host "  OK: $msg" -ForegroundColor Green
}

function Write-Warn($msg) {
    Write-Host "  WARN: $msg" -ForegroundColor Yellow
}

# ── 1. Check environment ──
Write-Step "Checking environment..."

if (-not (Test-Path ".env")) {
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env"
        Write-Warn ".env created from .env.example. Edit it if you need IGDB credentials."
    } else {
        Write-Error ".env.example not found!"
        exit 1
    }
}

# Load .env for checks
$envContent = Get-Content ".env" -Raw
$hasIgdb = $envContent -match "IGDB_CLIENT_ID" -and $envContent -match "IGDB_CLIENT_SECRET"
if (-not $hasIgdb) {
    Write-Warn "IGDB credentials not found in .env. Catalog search will use mock data."
}
Write-Ok "Environment OK"

# ── 2. Kill existing processes ──
Write-Step "Stopping existing Node processes on ports 3000/3001..."
$ports = @(3000, 3001)
foreach ($port in $ports) {
    $conn = netstat -ano | Select-String ":$port\s+.*LISTENING"
    if ($conn) {
        $procId = ($conn -split '\s+')[-1]
        if ($procId -match '^\d+$') {
            Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
            Write-Ok "Killed process $procId on port $port"
        }
    }
}
Start-Sleep -Seconds 1

# ── 3. Install dependencies if needed ──
Write-Step "Checking dependencies..."
if (-not (Test-Path "node_modules/.pnpm")) {
    Write-Warn "node_modules not found. Running pnpm install..."
    pnpm install
    Write-Ok "Dependencies installed"
} else {
    Write-Ok "Dependencies present"
}

# ── 4. Start servers ──
Write-Step "Starting NextQuest..."
Write-Host "  API will run on: http://localhost:3001/api/v1"
Write-Host "  Web will run on:  http://localhost:3000"
Write-Host "  Swagger docs:     http://localhost:3001/api"
Write-Host "  Press Ctrl+C to stop both servers`n" -ForegroundColor Gray

if (-not $NoBrowser) {
    Start-Sleep -Seconds 8
    Start-Process "http://localhost:3000"
}

# Run with turbo
pnpm run dev

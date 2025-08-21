# Start the server with proper error handling and logging
Write-Host "🚀 Starting Simple POS Server..." -ForegroundColor Cyan

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
}

# Build if needed
if (-not (Test-Path "dist") -or (Get-Item "src").LastWriteTime -gt (Get-Item "dist").LastWriteTime) {
    Write-Host "Building TypeScript..." -ForegroundColor Yellow
    npm run build
}

# Kill any existing processes on port 3000
Write-Host "Checking for existing processes on port 3000..." -ForegroundColor Yellow
$ExistingProcesses = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
if ($ExistingProcesses) {
    Write-Host "Found existing process on port 3000, attempting to stop..." -ForegroundColor Yellow
    foreach ($conn in $ExistingProcesses) {
        $process = Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue
        if ($process) {
            Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
            Write-Host "Stopped process $($process.Id)" -ForegroundColor Green
        }
    }
    Start-Sleep -Seconds 2
}

# Start the server
Write-Host "Starting server on port 3000..." -ForegroundColor Green
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host "Server logs will appear below:" -ForegroundColor Cyan
Write-Host "-----------------------------------" -ForegroundColor Gray

try {
    npm start
} catch {
    Write-Host "Error starting server: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

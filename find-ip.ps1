# PowerShell script to find local IP address for React Native configuration

Write-Host "🔍 Finding your computer's IP address for React Native..." -ForegroundColor Cyan
Write-Host ""

# Get all network adapters with IPv4 addresses
$networkAdapters = Get-NetIPAddress -AddressFamily IPv4 | Where-Object {
    $_.IPAddress -notlike "127.*" -and
    $_.IPAddress -notlike "169.254.*" -and
    $_.PrefixOrigin -eq "Dhcp" -or $_.PrefixOrigin -eq "Manual"
}

if ($networkAdapters.Count -eq 0) {
    Write-Host "❌ No suitable network adapters found" -ForegroundColor Red
    Write-Host "Make sure you're connected to Wi-Fi or Ethernet" -ForegroundColor Yellow
    exit 1
}

Write-Host "📡 Available Network Interfaces:" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Gray

foreach ($adapter in $networkAdapters) {
    $interfaceInfo = Get-NetAdapter -InterfaceIndex $adapter.InterfaceIndex
    Write-Host "Interface: $($interfaceInfo.Name)" -ForegroundColor Yellow
    Write-Host "IP Address: $($adapter.IPAddress)" -ForegroundColor White
    Write-Host "Status: $($interfaceInfo.Status)" -ForegroundColor Cyan
    Write-Host "Type: $($interfaceInfo.MediaType)" -ForegroundColor Magenta
    Write-Host "---------------------------------" -ForegroundColor Gray
}

# Find the primary IP (usually the first active one)
$primaryIP = $networkAdapters | Where-Object {
    $interface = Get-NetAdapter -InterfaceIndex $_.InterfaceIndex
    $interface.Status -eq "Up"
} | Select-Object -First 1

if ($primaryIP) {
    Write-Host ""
    Write-Host "🎯 Recommended IP for React Native: $($primaryIP.IPAddress)" -ForegroundColor Green
    Write-Host ""

    # Update the ReactNativeAuthDebugger.js file
    $debuggerFile = "ReactNativeAuthDebugger.js"
    if (Test-Path $debuggerFile) {
        Write-Host "🔧 Updating ReactNativeAuthDebugger.js..." -ForegroundColor Yellow

        $content = Get-Content $debuggerFile -Raw
        $updatedContent = $content -replace "http://192\.168\.1\.100:3000/api", "http://$($primaryIP.IPAddress):3000/api"
        Set-Content $debuggerFile $updatedContent

        Write-Host "✅ Updated ReactNativeAuthDebugger.js with your IP" -ForegroundColor Green
    }

    Write-Host ""
    Write-Host "📱 React Native Configuration:" -ForegroundColor Cyan
    Write-Host "===============================" -ForegroundColor Gray
    Write-Host "For Android Emulator: http://10.0.2.2:3000/api" -ForegroundColor White
    Write-Host "For iOS Simulator: http://localhost:3000/api" -ForegroundColor White
    Write-Host "For Physical Device: http://$($primaryIP.IPAddress):3000/api" -ForegroundColor White
    Write-Host ""

    Write-Host "🔥 Make sure your firewall allows connections to port 3000!" -ForegroundColor Yellow
    Write-Host ""

    Write-Host "📋 Copy this for your React Native app:" -ForegroundColor Cyan
    Write-Host "const API_BASE = 'http://$($primaryIP.IPAddress):3000/api';" -ForegroundColor White
} else {
    Write-Host "❌ Could not determine primary IP address" -ForegroundColor Red
}

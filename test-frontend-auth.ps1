# PowerShell script to test frontend authentication issues
Write-Host "🧪 Testing Frontend Authentication Issues..." -ForegroundColor Cyan
Write-Host ""

$ApiBase = "http://localhost:3000/api"
$Headers = @{
    "Content-Type" = "application/json"
    "Accept" = "application/json"
}

# Test 1: Health check
Write-Host "1. Testing health endpoint..." -ForegroundColor Yellow
try {
    $HealthResponse = Invoke-RestMethod -Uri "http://localhost:3000/health" -Method GET -Headers $Headers
    Write-Host "✅ Health check successful:" -ForegroundColor Green
    Write-Host ($HealthResponse | ConvertTo-Json -Depth 2)
} catch {
    Write-Host "❌ Health check failed:" -ForegroundColor Red
    Write-Host $_.Exception.Message
    Write-Host "Server might not be running. Please start it first." -ForegroundColor Yellow
    exit 1
}

Write-Host ""

# Test 2: Login with admin credentials
Write-Host "2. Testing login with admin credentials..." -ForegroundColor Yellow
$LoginData = @{
    email = "admin@pos.com"
    password = "admin123"
} | ConvertTo-Json

try {
    $LoginResponse = Invoke-RestMethod -Uri "$ApiBase/auth/login" -Method POST -Body $LoginData -Headers $Headers
    Write-Host "✅ Admin login successful:" -ForegroundColor Green
    Write-Host ($LoginResponse | ConvertTo-Json -Depth 3)
    $AdminToken = $LoginResponse.data.token
    Write-Host "Token extracted: $AdminToken" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Admin login failed:" -ForegroundColor Red
    Write-Host "Status Code: $($_.Exception.Response.StatusCode.Value__)"
    Write-Host "Status Description: $($_.Exception.Response.StatusDescription)"

    if ($_.Exception.Response) {
        $ResponseStream = $_.Exception.Response.GetResponseStream()
        $Reader = New-Object System.IO.StreamReader($ResponseStream)
        $ResponseBody = $Reader.ReadToEnd()
        Write-Host "Response Body: $ResponseBody"
    }
}

Write-Host ""

# Test 3: Login with cashier credentials
Write-Host "3. Testing login with cashier credentials..." -ForegroundColor Yellow
$CashierData = @{
    email = "cashier@pos.com"
    password = "cashier123"
} | ConvertTo-Json

try {
    $CashierResponse = Invoke-RestMethod -Uri "$ApiBase/auth/login" -Method POST -Body $CashierData -Headers $Headers
    Write-Host "✅ Cashier login successful:" -ForegroundColor Green
    Write-Host ($CashierResponse | ConvertTo-Json -Depth 3)
} catch {
    Write-Host "❌ Cashier login failed:" -ForegroundColor Red
    Write-Host "Status Code: $($_.Exception.Response.StatusCode.Value__)"
    Write-Host "Response: $($_.Exception.Message)"
}

Write-Host ""

# Test 4: Invalid credentials
Write-Host "4. Testing invalid credentials (should fail)..." -ForegroundColor Yellow
$InvalidData = @{
    email = "invalid@pos.com"
    password = "wrongpassword"
} | ConvertTo-Json

try {
    $InvalidResponse = Invoke-RestMethod -Uri "$ApiBase/auth/login" -Method POST -Body $InvalidData -Headers $Headers
    Write-Host "❌ This should have failed but didn't:" -ForegroundColor Red
    Write-Host ($InvalidResponse | ConvertTo-Json -Depth 2)
} catch {
    if ($_.Exception.Response.StatusCode.Value__ -eq 401) {
        Write-Host "✅ Invalid credentials correctly rejected (401)" -ForegroundColor Green
    } else {
        Write-Host "❌ Unexpected error code: $($_.Exception.Response.StatusCode.Value__)" -ForegroundColor Red
    }
}

Write-Host ""

# Test 5: Test with missing Content-Type header
Write-Host "5. Testing without Content-Type header..." -ForegroundColor Yellow
$NoContentTypeHeaders = @{
    "Accept" = "application/json"
}

try {
    $NoHeaderResponse = Invoke-RestMethod -Uri "$ApiBase/auth/login" -Method POST -Body $LoginData -Headers $NoContentTypeHeaders
    Write-Host "✅ Login without Content-Type worked:" -ForegroundColor Green
    Write-Host ($NoHeaderResponse | ConvertTo-Json -Depth 2)
} catch {
    Write-Host "❌ Login without Content-Type failed:" -ForegroundColor Red
    Write-Host "Status Code: $($_.Exception.Response.StatusCode.Value__)"
}

Write-Host ""

# Test 6: CORS preflight test
Write-Host "6. Testing CORS preflight (OPTIONS request)..." -ForegroundColor Yellow
try {
    $CorsHeaders = @{
        "Origin" = "http://localhost:3001"
        "Access-Control-Request-Method" = "POST"
        "Access-Control-Request-Headers" = "Content-Type"
    }

    $CorsResponse = Invoke-WebRequest -Uri "$ApiBase/auth/login" -Method OPTIONS -Headers $CorsHeaders -UseBasicParsing
    Write-Host "✅ CORS preflight successful:" -ForegroundColor Green
    Write-Host "Status: $($CorsResponse.StatusCode)"
    Write-Host "CORS Headers:"
    $CorsResponse.Headers.GetEnumerator() | Where-Object { $_.Key -like "*Access-Control*" } | ForEach-Object {
        Write-Host "  $($_.Key): $($_.Value -join ', ')"
    }
} catch {
    Write-Host "❌ CORS preflight failed:" -ForegroundColor Red
    Write-Host $_.Exception.Message
}

Write-Host ""
Write-Host "✨ All tests completed!" -ForegroundColor Cyan

# Simple POS API Test Script
Write-Host "🧪 Testing Simple POS API..." -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:3000"
$apiUrl = "$baseUrl/api"

try {
    # Test 1: Health Check
    Write-Host "1. Testing health check..." -ForegroundColor Yellow
    $health = Invoke-RestMethod -Uri "$baseUrl/health" -Method GET
    Write-Host "✅ Health check: $($health.status)" -ForegroundColor Green

    # Test 2: Login
    Write-Host "`n2. Testing admin login..." -ForegroundColor Yellow
    $loginBody = @{
        email = 'admin@pos.com'
        password = 'admin123'
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "$apiUrl/auth/login" -Method POST -Body $loginBody -ContentType 'application/json'
    Write-Host "✅ Login successful: $($loginResponse.data.user.username)" -ForegroundColor Green

    $token = $loginResponse.data.token
    $headers = @{
        'Authorization' = "Bearer $token"
        'Content-Type' = 'application/json'
    }

    # Test 3: Get Categories
    Write-Host "`n3. Testing get categories..." -ForegroundColor Yellow
    $categories = Invoke-RestMethod -Uri "$apiUrl/categories" -Method GET -Headers $headers
    Write-Host "✅ Categories retrieved: $($categories.data.Count) categories" -ForegroundColor Green

    # Test 4: Get Products
    Write-Host "`n4. Testing get products..." -ForegroundColor Yellow
    $products = Invoke-RestMethod -Uri "$apiUrl/products" -Method GET -Headers $headers
    Write-Host "✅ Products retrieved: $($products.data.products.Count) products" -ForegroundColor Green

    # Test 5: Create Order
    Write-Host "`n5. Testing create order..." -ForegroundColor Yellow
    $orderBody = @{
        items = @(
            @{
                productId = $products.data.products[0].id
                quantity = 2
            }
        )
    } | ConvertTo-Json -Depth 3

    $order = Invoke-RestMethod -Uri "$apiUrl/orders" -Method POST -Body $orderBody -Headers $headers
    Write-Host "✅ Order created: $($order.data.id) - Total: `$$($order.data.total)" -ForegroundColor Green

    # Test 6: Get Orders
    Write-Host "`n6. Testing get orders..." -ForegroundColor Yellow
    $orders = Invoke-RestMethod -Uri "$apiUrl/orders" -Method GET -Headers $headers
    Write-Host "✅ Orders retrieved: $($orders.data.orders.Count) orders" -ForegroundColor Green

    # Test 7: Get Users (Admin only)
    Write-Host "`n7. Testing get users (admin only)..." -ForegroundColor Yellow
    $users = Invoke-RestMethod -Uri "$apiUrl/users" -Method GET -Headers $headers
    Write-Host "✅ Users retrieved: $($users.data.users.Count) users" -ForegroundColor Green

    Write-Host "`n🎉 All API tests passed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📖 For detailed API documentation, see API_DOCUMENTATION.md" -ForegroundColor Blue
    Write-Host "🌐 API is running at: http://localhost:3000" -ForegroundColor Blue
    Write-Host ""
    Write-Host "🔑 Default Login Credentials:" -ForegroundColor Magenta
    Write-Host "Admin - Email: admin@pos.com, Password: admin123" -ForegroundColor White
    Write-Host "Cashier - Email: cashier@pos.com, Password: cashier123" -ForegroundColor White

} catch {
    Write-Host "❌ API Test failed:" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red

    if ($_.Exception.Response) {
        $statusCode = $_.Exception.Response.StatusCode.value__
        Write-Host "Status Code: $statusCode" -ForegroundColor Red
    }

    Write-Host "`nMake sure:" -ForegroundColor Yellow
    Write-Host "1. The server is running: npm run dev" -ForegroundColor White
    Write-Host "2. Database is seeded: npm run db:seed" -ForegroundColor White
}

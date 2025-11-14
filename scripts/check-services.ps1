# 检查服务是否运行

Write-Host "🔍 检查服务状态..." -ForegroundColor Cyan
Write-Host ""

$services = @(
    @{Name="Gateway"; URL="http://localhost:4000/health"},
    @{Name="Auth Service"; URL="http://localhost:4001/health"},
    @{Name="Content Service"; URL="http://localhost:4002/health"},
    @{Name="Config Service"; URL="http://localhost:4004/health"},
    @{Name="Media Service"; URL="http://localhost:4003/health"},
    @{Name="Monetization Service"; URL="http://localhost:4005/health"},
    @{Name="Search Service"; URL="http://localhost:4007/health"},
    @{Name="AI Service"; URL="http://localhost:4008/health"}
)

$allRunning = $true

foreach ($service in $services) {
    try {
        $response = Invoke-WebRequest -Uri $service.URL -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
        if ($response.StatusCode -eq 200) {
            Write-Host "✅ $($service.Name) - 运行中" -ForegroundColor Green
        } else {
            Write-Host "⚠️  $($service.Name) - 状态异常 ($($response.StatusCode))" -ForegroundColor Yellow
            $allRunning = $false
        }
    } catch {
        Write-Host "❌ $($service.Name) - 未运行" -ForegroundColor Red
        $allRunning = $false
    }
}

Write-Host ""
Write-Host "客户端检查:" -ForegroundColor Cyan

$clients = @(
    @{Name="Theme Client"; URL="http://localhost:3000"},
    @{Name="Admin Client"; URL="http://localhost:3001"}
)

foreach ($client in $clients) {
    try {
        $response = Invoke-WebRequest -Uri $client.URL -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
        Write-Host "✅ $($client.Name) - 运行中" -ForegroundColor Green
    } catch {
        Write-Host "❌ $($client.Name) - 未运行" -ForegroundColor Red
    }
}

Write-Host ""
if ($allRunning) {
    Write-Host "🎉 所有服务都在运行！" -ForegroundColor Green
    Write-Host "可以运行集成测试: npm run test:integration" -ForegroundColor White
} else {
    Write-Host "⚠️  部分服务未运行" -ForegroundColor Yellow
    Write-Host "启动服务:" -ForegroundColor White
    Write-Host "  npm run dev:gateway" -ForegroundColor Gray
    Write-Host "  npm run dev:auth" -ForegroundColor Gray
    Write-Host "  npm run dev:content" -ForegroundColor Gray
    Write-Host "  npm run dev:config" -ForegroundColor Gray
}

# 墨流 InkFlow 测试运行脚本 (PowerShell)

param(
    [string]$TestType = "all",
    [switch]$Coverage
)

Write-Host "🧪 墨流 InkFlow 测试套件" -ForegroundColor Cyan
Write-Host "========================" -ForegroundColor Cyan
Write-Host ""

# 加载测试环境变量
if (Test-Path .env.test) {
    Get-Content .env.test | ForEach-Object {
        if ($_ -match '^([^#][^=]+)=(.*)$') {
            [System.Environment]::SetEnvironmentVariable($matches[1], $matches[2], "Process")
        }
    }
    Write-Host "✅ 测试环境变量已加载" -ForegroundColor Green
} else {
    Write-Host "⚠️  警告: .env.test 文件不存在" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "测试类型: $TestType"
Write-Host "代码覆盖率: $Coverage"
Write-Host ""

# 函数：运行单元测试
function Run-UnitTests {
    Write-Host "📦 运行单元测试..." -ForegroundColor Yellow
    Write-Host ""
    
    $services = @(
        @{Name="Auth Service"; Path="services/auth-service"; Icon="🔐"},
        @{Name="Content Service"; Path="services/content-service"; Icon="📝"},
        @{Name="Config Service"; Path="services/config-service"; Icon="⚙️"},
        @{Name="Media Service"; Path="services/media-service"; Icon="🖼️"},
        @{Name="Monetization Service"; Path="services/monetization-service"; Icon="💰"},
        @{Name="Gateway"; Path="services/gateway"; Icon="🌐"}
    )
    
    foreach ($service in $services) {
        Write-Host "  $($service.Icon) $($service.Name)"
        Push-Location $service.Path
        npm test -- --passWithNoTests
        Pop-Location
    }
    
    Write-Host ""
    Write-Host "✅ 单元测试完成" -ForegroundColor Green
}

# 函数：运行集成测试
function Run-IntegrationTests {
    Write-Host "🔗 运行集成测试..." -ForegroundColor Yellow
    Write-Host ""
    
    # 检查服务是否运行
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:4000/health" -UseBasicParsing -TimeoutSec 2
    } catch {
        Write-Host "❌ Gateway 未运行，请先启动服务" -ForegroundColor Red
        Write-Host "   运行: npm run dev:gateway"
        exit 1
    }
    
    npm run test:integration
    
    Write-Host ""
    Write-Host "✅ 集成测试完成" -ForegroundColor Green
}

# 函数：运行 E2E 测试
function Run-E2ETests {
    Write-Host "🌍 运行 E2E 测试..." -ForegroundColor Yellow
    Write-Host ""
    
    # 检查客户端是否运行
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 2
    } catch {
        Write-Host "❌ Theme Client 未运行，请先启动服务" -ForegroundColor Red
        Write-Host "   运行: npm run dev:theme"
        exit 1
    }
    
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3001" -UseBasicParsing -TimeoutSec 2
    } catch {
        Write-Host "❌ Admin Client 未运行，请先启动服务" -ForegroundColor Red
        Write-Host "   运行: npm run dev:admin"
        exit 1
    }
    
    npm run test:e2e
    
    Write-Host ""
    Write-Host "✅ E2E 测试完成" -ForegroundColor Green
}

# 函数：生成覆盖率报告
function Generate-Coverage {
    Write-Host "📊 生成代码覆盖率报告..." -ForegroundColor Yellow
    Write-Host ""
    
    npm run test:coverage
    
    Write-Host ""
    Write-Host "✅ 覆盖率报告已生成" -ForegroundColor Green
    Write-Host "   查看报告: Start-Process coverage/index.html"
}

# 主逻辑
switch ($TestType) {
    "unit" {
        Run-UnitTests
    }
    "integration" {
        Run-IntegrationTests
    }
    "e2e" {
        Run-E2ETests
    }
    "all" {
        Run-UnitTests
        Write-Host ""
        Run-IntegrationTests
        Write-Host ""
        Run-E2ETests
    }
    default {
        Write-Host "❌ 未知的测试类型: $TestType" -ForegroundColor Red
        Write-Host ""
        Write-Host "用法: .\scripts\run-tests.ps1 [-TestType <unit|integration|e2e|all>] [-Coverage]"
        Write-Host ""
        Write-Host "示例:"
        Write-Host "  .\scripts\run-tests.ps1 -TestType unit          # 只运行单元测试"
        Write-Host "  .\scripts\run-tests.ps1 -TestType integration   # 只运行集成测试"
        Write-Host "  .\scripts\run-tests.ps1 -TestType e2e           # 只运行 E2E 测试"
        Write-Host "  .\scripts\run-tests.ps1 -TestType all           # 运行所有测试"
        Write-Host "  .\scripts\run-tests.ps1 -TestType all -Coverage # 运行所有测试并生成覆盖率"
        exit 1
    }
}

# 生成覆盖率报告
if ($Coverage) {
    Write-Host ""
    Generate-Coverage
}

Write-Host ""
Write-Host "🎉 所有测试完成！" -ForegroundColor Green
Write-Host ""

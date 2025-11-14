#!/usr/bin/env pwsh

# E2E 测试运行脚本
# 用法: .\run-e2e-tests.ps1 [-Headed] [-Project chromium|firefox|webkit]

param(
    [switch]$Headed,
    [string]$Project = "chromium",
    [switch]$UpdateSnapshots
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "墨流 InkFlow E2E 测试" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 加载测试环境变量
if (Test-Path ".env.test") {
    Write-Host "✓ 加载测试环境变量..." -ForegroundColor Green
    Get-Content .env.test | ForEach-Object {
        if ($_ -match '^([^#][^=]+)=(.*)$') {
            $name = $matches[1].Trim()
            $value = $matches[2].Trim()
            [Environment]::SetEnvironmentVariable($name, $value, "Process")
        }
    }
} else {
    Write-Host "✗ 未找到 .env.test 文件" -ForegroundColor Red
    exit 1
}

# 检查客户端是否运行
Write-Host ""
Write-Host "检查客户端应用状态..." -ForegroundColor Yellow

$themeRunning = $false
$adminRunning = $false

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 2 -ErrorAction SilentlyContinue
    if ($response.StatusCode -eq 200) {
        $themeRunning = $true
        Write-Host "✓ 主题客户端 (端口 3000) 正在运行" -ForegroundColor Green
    }
} catch {
    Write-Host "✗ 主题客户端 (端口 3000) 未运行" -ForegroundColor Red
}

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001" -UseBasicParsing -TimeoutSec 2 -ErrorAction SilentlyContinue
    if ($response.StatusCode -eq 200) {
        $adminRunning = $true
        Write-Host "✓ 管理后台 (端口 3001) 正在运行" -ForegroundColor Green
    }
} catch {
    Write-Host "✗ 管理后台 (端口 3001) 未运行" -ForegroundColor Red
}

if (-not $themeRunning -or -not $adminRunning) {
    Write-Host ""
    Write-Host "请先启动客户端应用:" -ForegroundColor Yellow
    if (-not $themeRunning) {
        Write-Host "  npm run dev:theme" -ForegroundColor Cyan
    }
    if (-not $adminRunning) {
        Write-Host "  npm run dev:admin" -ForegroundColor Cyan
    }
    exit 1
}

# 构建 Playwright 命令
$playwrightArgs = @(
    "test",
    "--config", "tests/e2e/playwright.config.ts",
    "--project", $Project
)

if ($Headed) {
    $playwrightArgs += "--headed"
}

if ($UpdateSnapshots) {
    $playwrightArgs += "--update-snapshots"
}

# 运行 E2E 测试
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "运行 E2E 测试 (浏览器: $Project)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

npx playwright @playwrightArgs

$exitCode = $LASTEXITCODE

Write-Host ""
if ($exitCode -eq 0) {
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "✓ E2E 测试全部通过!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
} else {
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "✗ E2E 测试失败" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
}

exit $exitCode

#!/usr/bin/env pwsh

Write-Host "🚀 准备运行集成测试..." -ForegroundColor Cyan

# 1. 创建测试数据
Write-Host "📝 创建测试数据..." -ForegroundColor Yellow
npx ts-node tests/integration/seed-test-data.ts

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ 创建测试数据失败" -ForegroundColor Red
    exit 1
}

# 2. 运行集成测试
Write-Host "🧪 运行集成测试..." -ForegroundColor Yellow
Set-Location tests/integration
npx vitest run

# 3. 保存测试结果
$TestResult = $LASTEXITCODE

# 4. 返回根目录
Set-Location ../..

# 5. 清理测试数据（可选）
# Write-Host "🧹 清理测试数据..." -ForegroundColor Yellow
# npx ts-node tests/integration/seed-test-data.ts --clean

exit $TestResult

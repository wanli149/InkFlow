# 重置数据库（危险操作！仅用于开发环境）
# 用法: .\scripts\reset-database.ps1 -Service "content-service"

param(
    [Parameter(Mandatory=$true)]
    [string]$Service,
    
    [switch]$Force
)

$ErrorActionPreference = "Stop"

if (-not $Force) {
    Write-Host "⚠️  警告: 此操作将删除所有数据！" -ForegroundColor Red
    $confirm = Read-Host "确认要重置 $Service 的数据库吗？(输入 'yes' 确认)"
    
    if ($confirm -ne "yes") {
        Write-Host "操作已取消" -ForegroundColor Yellow
        exit 0
    }
}

Write-Host "🔄 重置 $Service 数据库..." -ForegroundColor Cyan

$servicePath = "services\$Service"

if (-not (Test-Path "$servicePath\prisma")) {
    Write-Host "❌ 错误: $Service 没有 Prisma schema" -ForegroundColor Red
    exit 1
}

Push-Location $servicePath

try {
    Write-Host "正在重置数据库..." -ForegroundColor Yellow
    npx prisma migrate reset --force
    Write-Host "✅ 数据库重置成功！" -ForegroundColor Green
}
catch {
    Write-Host "❌ 重置失败: $_" -ForegroundColor Red
    Pop-Location
    exit 1
}

Pop-Location

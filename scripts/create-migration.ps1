# 创建新的数据库迁移
# 用法: .\scripts\create-migration.ps1 -Service "content-service" -Name "add_new_field"

param(
    [Parameter(Mandatory=$true)]
    [string]$Service,
    
    [Parameter(Mandatory=$true)]
    [string]$Name
)

$ErrorActionPreference = "Stop"

Write-Host "📝 为 $Service 创建迁移: $Name" -ForegroundColor Cyan

$servicePath = "services\$Service"

if (-not (Test-Path "$servicePath\prisma")) {
    Write-Host "❌ 错误: $Service 没有 Prisma schema" -ForegroundColor Red
    exit 1
}

Push-Location $servicePath

try {
    Write-Host "正在创建迁移..." -ForegroundColor Yellow
    npx prisma migrate dev --name $Name
    Write-Host "✅ 迁移创建成功！" -ForegroundColor Green
}
catch {
    Write-Host "❌ 创建迁移失败: $_" -ForegroundColor Red
    Pop-Location
    exit 1
}

Pop-Location

Write-Host ""
Write-Host "💡 提示:" -ForegroundColor Cyan
Write-Host "  - 迁移文件已创建在: $servicePath\prisma\migrations\" -ForegroundColor Gray
Write-Host "  - 请检查生成的 SQL 文件" -ForegroundColor Gray
Write-Host "  - 提交迁移文件到版本控制" -ForegroundColor Gray

# 数据库迁移脚本 - 所有服务 (PowerShell 版本)
# 用于 Windows 环境的数据库迁移

$ErrorActionPreference = "Stop"

Write-Host "Starting database migrations for all services..." -ForegroundColor Cyan

# 服务列表
$services = @(
    "auth-service",
    "content-service",
    "media-service",
    "config-service",
    "monetization-service"
)

# 迁移函数
function Migrate-Service {
    param($serviceName)
    
    Write-Host ""
    Write-Host "Migrating $serviceName..." -ForegroundColor Yellow
    
    $servicePath = "services\$serviceName"
    
    if (-not (Test-Path "$servicePath\prisma")) {
        Write-Host "WARNING: $serviceName has no Prisma schema, skipping" -ForegroundColor DarkYellow
        return
    }
    
    Push-Location $servicePath
    
    try {
        npx prisma migrate deploy
        Write-Host "SUCCESS: $serviceName migrated successfully" -ForegroundColor Green
    }
    catch {
        Write-Host "ERROR: $serviceName migration failed: $_" -ForegroundColor Red
        Pop-Location
        exit 1
    }
    
    Pop-Location
}

# 执行迁移
foreach ($service in $services) {
    Migrate-Service -serviceName $service
}

Write-Host ""
Write-Host "All services migrated successfully!" -ForegroundColor Green

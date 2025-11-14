# 新功能数据库迁移脚本
# 用于迁移点赞、相关文章推荐、友情链接功能

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "墨流 InkFlow - 新功能数据库迁移" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 检查 Docker 服务是否运行
Write-Host "检查 Docker 服务..." -ForegroundColor Yellow
$dockerRunning = docker ps 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker 未运行，请先启动 Docker" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Docker 正在运行" -ForegroundColor Green
Write-Host ""

# 检查数据库容器
Write-Host "检查数据库容器..." -ForegroundColor Yellow
$postgresRunning = docker ps --filter "name=postgres" --format "{{.Names}}" 2>$null
if (-not $postgresRunning) {
    Write-Host "❌ PostgreSQL 容器未运行" -ForegroundColor Red
    Write-Host "请运行: npm run docker:up" -ForegroundColor Yellow
    exit 1
}
Write-Host "✅ PostgreSQL 容器正在运行" -ForegroundColor Green
Write-Host ""

# 迁移 Content Service
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "1. 迁移 Content Service (点赞 + 相关文章)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Set-Location "services/content-service"

Write-Host "生成 Prisma Client..." -ForegroundColor Yellow
npx prisma generate
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Prisma Client 生成失败" -ForegroundColor Red
    Set-Location "../.."
    exit 1
}
Write-Host "✅ Prisma Client 生成成功" -ForegroundColor Green
Write-Host ""

Write-Host "应用数据库迁移..." -ForegroundColor Yellow
npx prisma migrate dev --name add_likes_and_related_posts
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ 数据库迁移失败" -ForegroundColor Red
    Set-Location "../.."
    exit 1
}
Write-Host "✅ Content Service 迁移成功" -ForegroundColor Green
Write-Host ""

Set-Location "../.."

# 迁移 Config Service
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "2. 迁移 Config Service (友情链接)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Set-Location "services/config-service"

Write-Host "生成 Prisma Client..." -ForegroundColor Yellow
npx prisma generate
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Prisma Client 生成失败" -ForegroundColor Red
    Set-Location "../.."
    exit 1
}
Write-Host "✅ Prisma Client 生成成功" -ForegroundColor Green
Write-Host ""

Write-Host "应用数据库迁移..." -ForegroundColor Yellow
npx prisma migrate dev --name add_friend_links
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ 数据库迁移失败" -ForegroundColor Red
    Set-Location "../.."
    exit 1
}
Write-Host "✅ Config Service 迁移成功" -ForegroundColor Green
Write-Host ""

Set-Location "../.."

# 完成
Write-Host "========================================" -ForegroundColor Green
Write-Host "✅ 所有数据库迁移完成！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "新增功能:" -ForegroundColor Cyan
Write-Host "  ⭐ 点赞功能" -ForegroundColor White
Write-Host "  🔗 相关文章推荐" -ForegroundColor White
Write-Host "  🔗 友情链接" -ForegroundColor White
Write-Host ""
Write-Host "下一步:" -ForegroundColor Yellow
Write-Host "  1. 重启服务: npm run dev" -ForegroundColor White
Write-Host "  2. 查看 GraphQL Playground: http://localhost:4000/graphql" -ForegroundColor White
Write-Host ""

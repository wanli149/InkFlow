#!/bin/bash

# 数据库迁移脚本 - 所有服务
# 用于开发环境和生产环境的数据库迁移

set -e  # 遇到错误立即退出

echo "🚀 开始迁移所有服务的数据库..."

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 服务列表
SERVICES=(
  "auth-service"
  "content-service"
  "media-service"
  "config-service"
  "monetization-service"
)

# 迁移函数
migrate_service() {
  local service=$1
  echo ""
  echo "📦 迁移 ${service}..."
  
  cd "services/${service}"
  
  # 检查是否有 prisma 目录
  if [ ! -d "prisma" ]; then
    echo -e "${YELLOW}⚠️  ${service} 没有 Prisma schema，跳过${NC}"
    cd ../..
    return
  fi
  
  # 运行迁移
  if npx prisma migrate deploy; then
    echo -e "${GREEN}✅ ${service} 迁移成功${NC}"
  else
    echo -e "${RED}❌ ${service} 迁移失败${NC}"
    cd ../..
    exit 1
  fi
  
  cd ../..
}

# 执行迁移
for service in "${SERVICES[@]}"; do
  migrate_service "$service"
done

echo ""
echo -e "${GREEN}🎉 所有服务迁移完成！${NC}"

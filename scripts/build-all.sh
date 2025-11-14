#!/bin/bash

# 构建所�?Docker 镜像的脚�?
set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 配置
REGISTRY="${DOCKER_REGISTRY:-inkflow}"
VERSION="${VERSION:-latest}"

echo -e "${GREEN}开始构建所�?Docker 镜像...${NC}"
echo "Registry: $REGISTRY"
echo "Version: $VERSION"
echo ""

# 构建 Gateway
echo -e "${YELLOW}构建 Gateway...${NC}"
docker build \
  -f docker/production/Dockerfile.gateway \
  -t $REGISTRY/gateway:$VERSION \
  -t $REGISTRY/gateway:latest \
  .
echo -e "${GREEN}�?Gateway 构建完成${NC}\n"

# 构建微服�?SERVICES=(
  "auth-service"
  "content-service"
  "media-service"
  "config-service"
  "monetization-service"
  "search-service"
  "ai-service"
)

for service in "${SERVICES[@]}"; do
  echo -e "${YELLOW}构建 $service...${NC}"
  docker build \
    --build-arg SERVICE_NAME=$service \
    -f docker/production/Dockerfile.service \
    -t $REGISTRY/$service:$VERSION \
    -t $REGISTRY/$service:latest \
    .
  echo -e "${GREEN}�?$service 构建完成${NC}\n"
done

# 构建客户�?CLIENTS=(
  "admin-client"
  "theme-client"
)

for client in "${CLIENTS[@]}"; do
  echo -e "${YELLOW}构建 $client...${NC}"
  docker build \
    --build-arg CLIENT_NAME=$client \
    -f docker/production/Dockerfile.client \
    -t $REGISTRY/$client:$VERSION \
    -t $REGISTRY/$client:latest \
    .
  echo -e "${GREEN}�?$client 构建完成${NC}\n"
done

echo -e "${GREEN}所有镜像构建完成！${NC}"
echo ""
echo "推送镜像到仓库�?
echo "  docker push $REGISTRY/gateway:$VERSION"
echo "  docker push $REGISTRY/auth-service:$VERSION"
echo "  ..."

#!/bin/bash

# Kubernetes 部署脚本

set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# 配置
NAMESPACE="${NAMESPACE:-inkflow}"
KUBECTL="${KUBECTL:-kubectl}"

echo -e "${GREEN}开始部署到 Kubernetes...${NC}"
echo "Namespace: $NAMESPACE"
echo ""

# 检查 kubectl
if ! command -v $KUBECTL &> /dev/null; then
  echo -e "${RED}错误: kubectl 未安装${NC}"
  exit 1
fi

# 检查 secrets.yaml 是否存在
if [ ! -f "k8s/secrets.yaml" ]; then
  echo -e "${RED}错误: k8s/secrets.yaml 不存在${NC}"
  echo "请复制 k8s/secrets.yaml.example 并填入实际值"
  exit 1
fi

# 创建命名空间
echo -e "${YELLOW}创建命名空间...${NC}"
$KUBECTL apply -f k8s/namespace.yaml
echo -e "${GREEN}✓ 命名空间创建完成${NC}\n"

# 部署配置和密钥
echo -e "${YELLOW}部署配置和密钥...${NC}"
$KUBECTL apply -f k8s/configmap.yaml
$KUBECTL apply -f k8s/secrets.yaml
echo -e "${GREEN}✓ 配置和密钥部署完成${NC}\n"

# 部署数据库
echo -e "${YELLOW}部署 PostgreSQL...${NC}"
$KUBECTL apply -f k8s/postgres-statefulset.yaml
echo "等待 PostgreSQL 就绪..."
$KUBECTL wait --for=condition=ready pod -l app=postgres -n $NAMESPACE --timeout=300s
echo -e "${GREEN}✓ PostgreSQL 部署完成${NC}\n"

# 部署微服务
echo -e "${YELLOW}部署微服务...${NC}"
for file in k8s/*-service-deployment.yaml; do
  if [ -f "$file" ]; then
    echo "部署 $(basename $file)..."
    $KUBECTL apply -f $file
  fi
done
echo -e "${GREEN}✓ 微服务部署完成${NC}\n"

# 部署 Gateway
echo -e "${YELLOW}部署 Gateway...${NC}"
$KUBECTL apply -f k8s/gateway-deployment.yaml
echo -e "${GREEN}✓ Gateway 部署完成${NC}\n"

# 部署客户端
echo -e "${YELLOW}部署客户端...${NC}"
for file in k8s/*-client-deployment.yaml; do
  if [ -f "$file" ]; then
    echo "部署 $(basename $file)..."
    $KUBECTL apply -f $file
  fi
done
echo -e "${GREEN}✓ 客户端部署完成${NC}\n"

# 部署 Ingress
echo -e "${YELLOW}部署 Ingress...${NC}"
$KUBECTL apply -f k8s/ingress.yaml
echo -e "${GREEN}✓ Ingress 部署完成${NC}\n"

# 部署备份 CronJob
echo -e "${YELLOW}部署备份任务...${NC}"
$KUBECTL apply -f k8s/backup-cronjob.yaml
echo -e "${GREEN}✓ 备份任务部署完成${NC}\n"

# 等待所有 Pod 就绪
echo -e "${YELLOW}等待所有 Pod 就绪...${NC}"
$KUBECTL wait --for=condition=ready pod --all -n $NAMESPACE --timeout=600s

echo ""
echo -e "${GREEN}部署完成！${NC}"
echo ""
echo "查看部署状态："
echo "  kubectl get pods -n $NAMESPACE"
echo "  kubectl get svc -n $NAMESPACE"
echo "  kubectl get ingress -n $NAMESPACE"

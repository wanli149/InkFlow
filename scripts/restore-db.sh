#!/bin/bash

# 数据库恢复脚本

set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# 配置
NAMESPACE="${NAMESPACE:-inkflow}"
BACKUP_FILE="$1"

if [ -z "$BACKUP_FILE" ]; then
  echo -e "${RED}错误: 请指定备份文件${NC}"
  echo "用法: $0 <backup-file>"
  exit 1
fi

if [ ! -f "$BACKUP_FILE" ]; then
  echo -e "${RED}错误: 备份文件不存在: $BACKUP_FILE${NC}"
  exit 1
fi

echo -e "${YELLOW}警告: 此操作将覆盖现有数据库！${NC}"
read -p "确认继续? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
  echo "操作已取消"
  exit 0
fi

echo -e "${GREEN}开始恢复数据库...${NC}"
echo "Namespace: $NAMESPACE"
echo "Backup file: $BACKUP_FILE"
echo ""

# 获取 PostgreSQL Pod 名称
POSTGRES_POD=$(kubectl get pod -n $NAMESPACE -l app=postgres -o jsonpath='{.items[0].metadata.name}')

if [ -z "$POSTGRES_POD" ]; then
  echo -e "${RED}错误: 找不到 PostgreSQL Pod${NC}"
  exit 1
fi

echo -e "${YELLOW}恢复到 Pod $POSTGRES_POD...${NC}"

# 解压并恢复
gunzip -c "$BACKUP_FILE" | kubectl exec -i -n $NAMESPACE $POSTGRES_POD -- \
  psql -U inkflow -d inkflow

if [ $? -eq 0 ]; then
  echo -e "${GREEN}✓ 恢复完成${NC}"
else
  echo -e "${RED}✗ 恢复失败${NC}"
  exit 1
fi

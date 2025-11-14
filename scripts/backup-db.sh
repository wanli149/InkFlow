#!/bin/bash

# 数据库备份脚本

set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# 配置
NAMESPACE="${NAMESPACE:-inkflow}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_FILE="inkflow-$TIMESTAMP.sql.gz"

echo -e "${GREEN}开始备份数据库...${NC}"
echo "Namespace: $NAMESPACE"
echo "Backup file: $BACKUP_FILE"
echo ""

# 创建备份目录
mkdir -p $BACKUP_DIR

# 获取 PostgreSQL Pod 名称
POSTGRES_POD=$(kubectl get pod -n $NAMESPACE -l app=postgres -o jsonpath='{.items[0].metadata.name}')

if [ -z "$POSTGRES_POD" ]; then
  echo -e "${RED}错误: 找不到 PostgreSQL Pod${NC}"
  exit 1
fi

echo -e "${YELLOW}从 Pod $POSTGRES_POD 备份数据库...${NC}"

# 执行备份
kubectl exec -n $NAMESPACE $POSTGRES_POD -- \
  pg_dump -U inkflow -d inkflow | gzip > "$BACKUP_DIR/$BACKUP_FILE"

if [ $? -eq 0 ]; then
  echo -e "${GREEN}✓ 备份完成${NC}"
  echo "备份文件: $BACKUP_DIR/$BACKUP_FILE"
  echo "文件大小: $(du -h $BACKUP_DIR/$BACKUP_FILE | cut -f1)"
else
  echo -e "${RED}✗ 备份失败${NC}"
  exit 1
fi

# 可选: 上传到 S3
if [ ! -z "$S3_BUCKET" ]; then
  echo -e "${YELLOW}上传到 S3...${NC}"
  aws s3 cp "$BACKUP_DIR/$BACKUP_FILE" "s3://$S3_BUCKET/postgres/"
  echo -e "${GREEN}✓ 上传完成${NC}"
fi

# 清理旧备份 (保留最近 30 天)
echo -e "${YELLOW}清理旧备份...${NC}"
find $BACKUP_DIR -name "inkflow-*.sql.gz" -mtime +30 -delete
echo -e "${GREEN}✓ 清理完成${NC}"

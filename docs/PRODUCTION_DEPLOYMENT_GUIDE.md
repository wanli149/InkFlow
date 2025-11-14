# 墨流 InkFlow 生产环境部署指南

## 概述

本文档提供墨流 InkFlow 系统在生产环境的完整部署指南，包括基础设施准备、配置管理、部署流程、监控设置和故障处理。

## 目录

1. [基础设施要求](#基础设施要求)
2. [环境配置](#环境配置)
3. [部署流程](#部署流程)
4. [监控和日志](#监控和日志)
5. [安全加固](#安全加固)
6. [性能优化](#性能优化)
7. [备份和恢复](#备份和恢复)
8. [故障处理](#故障处理)

---

## 基础设施要求

### 1. Kubernetes 集群

**最低配置**:
- 3 个 Master 节点（高可用）
- 5 个 Worker 节点
- 每个节点：4 CPU, 16GB RAM, 100GB SSD

**推荐配置**:
- 3 个 Master 节点
- 10 个 Worker 节点
- 每个节点：8 CPU, 32GB RAM, 200GB SSD

### 2. 数据库

**PostgreSQL 主从复制**:
- 1 个主库（写）：8 CPU, 32GB RAM, 500GB SSD
- 2 个从库（读）：8 CPU, 32GB RAM, 500GB SSD
- 自动故障转移（使用 Patroni 或 Stolon）

### 3. 缓存

**Redis 集群**:
- 3 个主节点 + 3 个从节点
- 每个节点：4 CPU, 16GB RAM
- 持久化：AOF + RDB

### 4. 存储

**对象存储**:
- AWS S3 或阿里云 OSS
- 至少 1TB 存储空间
- CDN 加速

### 5. 监控

**监控栈**:
- Prometheus + Grafana
- Jaeger（分布式追踪）
- ELK Stack（日志聚合）

---

## 环境配置

### 1. 创建 Kubernetes Namespace

```bash
kubectl create namespace inkflow-production
kubectl label namespace inkflow-production environment=production
```

### 2. 配置 Secrets

```bash
# 创建数据库密钥
kubectl create secret generic postgres-credentials \
  --from-literal=username=inkflow_user \
  --from-literal=password=YOUR_STRONG_PASSWORD \
  -n inkflow-production

# 创建 JWT 密钥
kubectl create secret generic jwt-secrets \
  --from-file=private-key=./private.key \
  --from-file=public-key=./public.key \
  -n inkflow-production

# 创建支付密钥
kubectl create secret generic payment-credentials \
  --from-literal=wechat-api-key=YOUR_WECHAT_KEY \
  --from-literal=alipay-private-key=YOUR_ALIPAY_KEY \
  -n inkflow-production

# 创建 S3 凭证
kubectl create secret generic s3-credentials \
  --from-literal=access-key-id=YOUR_ACCESS_KEY \
  --from-literal=secret-access-key=YOUR_SECRET_KEY \
  -n inkflow-production
```

### 3. 配置 ConfigMaps

```bash
# 应用配置
kubectl apply -f k8s/production/configmaps/app-config.yaml
kubectl apply -f k8s/production/configmaps/nginx-config.yaml
```

---

## 部署流程

### 1. 部署数据库

```bash
# 部署 PostgreSQL StatefulSet
kubectl apply -f k8s/production/statefulsets/postgres.yaml

# 等待 Pod 就绪
kubectl wait --for=condition=ready pod -l app=postgres -n inkflow-production --timeout=300s

# 初始化数据库
kubectl exec -it postgres-0 -n inkflow-production -- psql -U inkflow_user -c "CREATE DATABASE auth_db;"
kubectl exec -it postgres-0 -n inkflow-production -- psql -U inkflow_user -c "CREATE DATABASE content_db;"
kubectl exec -it postgres-0 -n inkflow-production -- psql -U inkflow_user -c "CREATE DATABASE config_db;"
kubectl exec -it postgres-0 -n inkflow-production -- psql -U inkflow_user -c "CREATE DATABASE monetization_db;"
kubectl exec -it postgres-0 -n inkflow-production -- psql -U inkflow_user -c "CREATE DATABASE media_db;"
```

### 2. 部署 Redis

```bash
# 部署 Redis 集群
kubectl apply -f k8s/production/statefulsets/redis.yaml

# 验证集群状态
kubectl exec -it redis-0 -n inkflow-production -- redis-cli cluster info
```

### 3. 部署微服务

```bash
# 部署 Gateway
kubectl apply -f k8s/production/deployments/gateway.yaml

# 部署 Auth Service
kubectl apply -f k8s/production/deployments/auth-service.yaml

# 部署 Content Service
kubectl apply -f k8s/production/deployments/content-service.yaml

# 部署其他服务
kubectl apply -f k8s/production/deployments/
```

### 4. 运行数据库迁移

```bash
# Auth Service 迁移
kubectl exec -it $(kubectl get pod -l app=auth-service -n inkflow-production -o jsonpath='{.items[0].metadata.name}') \
  -n inkflow-production -- npm run prisma:migrate:deploy

# Content Service 迁移
kubectl exec -it $(kubectl get pod -l app=content-service -n inkflow-production -o jsonpath='{.items[0].metadata.name}') \
  -n inkflow-production -- npm run prisma:migrate:deploy

# 其他服务迁移...
```

### 5. 部署前端客户端

```bash
# 部署 Theme Client
kubectl apply -f k8s/production/deployments/theme-client.yaml

# 部署 Admin Client
kubectl apply -f k8s/production/deployments/admin-client.yaml
```

### 6. 配置 Ingress

```bash
# 部署 Ingress Controller（如果未安装）
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.1/deploy/static/provider/cloud/deploy.yaml

# 应用 Ingress 规则
kubectl apply -f k8s/production/ingress/inkflow-ingress.yaml
```

---

## 监控和日志

### 1. 部署 Prometheus

```bash
# 添加 Prometheus Helm Repo
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update

# 安装 Prometheus
helm install prometheus prometheus-community/kube-prometheus-stack \
  --namespace monitoring \
  --create-namespace \
  -f k8s/monitoring/prometheus-values.yaml
```

### 2. 配置 Grafana

```bash
# 获取 Grafana 密码
kubectl get secret --namespace monitoring prometheus-grafana -o jsonpath="{.data.admin-password}" | base64 --decode

# 端口转发访问 Grafana
kubectl port-forward -n monitoring svc/prometheus-grafana 3000:80

# 导入仪表板
# 访问 http://localhost:3000
# 导入 k8s/monitoring/grafana-dashboards/*.json
```

### 3. 部署 Jaeger

```bash
# 部署 Jaeger Operator
kubectl create namespace observability
kubectl apply -f https://github.com/jaegertracing/jaeger-operator/releases/download/v1.49.0/jaeger-operator.yaml -n observability

# 部署 Jaeger 实例
kubectl apply -f k8s/monitoring/jaeger.yaml
```

### 4. 部署 ELK Stack

```bash
# 部署 Elasticsearch
kubectl apply -f k8s/logging/elasticsearch.yaml

# 部署 Logstash
kubectl apply -f k8s/logging/logstash.yaml

# 部署 Kibana
kubectl apply -f k8s/logging/kibana.yaml

# 部署 Filebeat
kubectl apply -f k8s/logging/filebeat.yaml
```

---

## 安全加固

### 1. 网络策略

```bash
# 应用网络策略
kubectl apply -f k8s/production/network-policies/
```

### 2. Pod Security Policies

```bash
# 应用 PSP
kubectl apply -f k8s/production/security/pod-security-policy.yaml
```

### 3. RBAC 配置

```bash
# 创建 Service Account
kubectl apply -f k8s/production/security/service-accounts.yaml

# 应用 RBAC 规则
kubectl apply -f k8s/production/security/rbac.yaml
```

### 4. 启用审计日志

```yaml
# /etc/kubernetes/manifests/kube-apiserver.yaml
spec:
  containers:
  - command:
    - kube-apiserver
    - --audit-log-path=/var/log/kubernetes/audit.log
    - --audit-policy-file=/etc/kubernetes/audit-policy.yaml
```

---

## 性能优化

### 1. 资源限制

```yaml
# 示例：Gateway Deployment
resources:
  requests:
    cpu: 500m
    memory: 512Mi
  limits:
    cpu: 2000m
    memory: 2Gi
```

### 2. 水平自动扩展

```bash
# 配置 HPA
kubectl apply -f k8s/production/hpa/gateway-hpa.yaml
```

### 3. 数据库连接池

```env
# 生产环境配置
DB_POOL_MIN=10
DB_POOL_MAX=50
```

### 4. Redis 缓存优化

```env
# 启用缓存
ENABLE_GRAPHQL_CACHE=true
REDIS_POOL_MAX=100
```

---

## 备份和恢复

### 1. 数据库备份

```bash
# 创建备份脚本
cat > backup-db.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
kubectl exec -it postgres-0 -n inkflow-production -- \
  pg_dumpall -U inkflow_user | \
  gzip > /backups/inkflow-${DATE}.sql.gz
EOF

# 配置 CronJob
kubectl apply -f k8s/production/cronjobs/db-backup.yaml
```

### 2. 恢复数据库

```bash
# 恢复备份
gunzip < /backups/inkflow-20250109.sql.gz | \
  kubectl exec -i postgres-0 -n inkflow-production -- \
  psql -U inkflow_user
```

---

## 故障处理

### 1. 服务不可用

```bash
# 检查 Pod 状态
kubectl get pods -n inkflow-production

# 查看日志
kubectl logs -f <pod-name> -n inkflow-production

# 查看事件
kubectl describe pod <pod-name> -n inkflow-production
```

### 2. 数据库连接失败

```bash
# 检查数据库状态
kubectl exec -it postgres-0 -n inkflow-production -- pg_isready

# 检查连接数
kubectl exec -it postgres-0 -n inkflow-production -- \
  psql -U inkflow_user -c "SELECT count(*) FROM pg_stat_activity;"
```

### 3. 性能下降

```bash
# 检查资源使用
kubectl top pods -n inkflow-production
kubectl top nodes

# 查看慢查询
kubectl exec -it postgres-0 -n inkflow-production -- \
  psql -U inkflow_user -c "SELECT * FROM pg_stat_statements ORDER BY mean_time DESC LIMIT 10;"
```

---

## 相关文档

- [部署检查清单](./deployment-checklist.md)
- [监控和日志文档](./MONITORING_AND_LOGGING.md)
- [架构文档](./ARCHITECTURE.md)
- [API 文档](./API_DOCUMENTATION.md)

---

**最后更新**: 2025-01-09
**维护者**: DevOps Team

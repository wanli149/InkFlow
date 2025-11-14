# 生产环境部署检查清单

## 部署前检查 (Pre-Deployment)

### 1. 环境配置 ✅
- [ ] 复制 `.env.production.example` 为 `.env.production`
- [ ] 修改所有 `CHANGE_ME_` 开头的配置项
- [ ] 生成强随机密码（至少 32 字符）
- [ ] 生成 JWT RSA 密钥对
- [ ] 配置数据库连接字符串
- [ ] 配置 Redis 连接信息
- [ ] 配置 S3/OSS 存储凭证
- [ ] 配置支付网关密钥
- [ ] 验证所有环境变量

### 2. 基础设施准备 ✅
- [ ] Kubernetes 集群已创建
- [ ] PostgreSQL 主从复制已配置
- [ ] Redis 集群已部署
- [ ] Elasticsearch/OpenSearch 已部署
- [ ] S3/OSS 存储桶已创建
- [ ] CDN 已配置
- [ ] 负载均衡器已配置
- [ ] SSL 证书已申请和配置

### 3. 安全配置 ✅
- [ ] 防火墙规则已配置
- [ ] 网络策略已应用
- [ ] RBAC 权限已配置
- [ ] Secrets 已创建
- [ ] 敏感信息已加密
- [ ] 审计日志已启用
- [ ] 2FA 已测试
- [ ] 内容访问控制已验证

### 4. 监控和日志 ✅
- [ ] Prometheus 已部署
- [ ] Grafana 已部署和配置
- [ ] Jaeger 已部署
- [ ] ELK Stack 已部署
- [ ] 告警规则已配置
- [ ] Slack/Email 通知已配置
- [ ] 仪表板已导入
- [ ] 日志聚合已测试

### 5. 数据库准备 ✅
- [ ] 数据库迁移已执行
- [ ] 索引已创建
- [ ] 种子数据已导入
- [ ] 备份策略已配置
- [ ] 恢复流程已测试
- [ ] 连接池已优化
- [ ] 慢查询监控已启用

### 6. 代码和构建 ✅
- [ ] 代码已合并到 main 分支
- [ ] 版本号已更新
- [ ] Docker 镜像已构建
- [ ] 镜像已推送到 Registry
- [ ] 镜像安全扫描已通过
- [ ] 依赖漏洞已修复

### 7. 测试验证 ✅
- [ ] 单元测试已通过
- [ ] 集成测试已通过
- [ ] E2E 测试已通过
- [ ] 性能测试已通过
- [ ] 安全测试已通过
- [ ] 负载测试已通过

## 部署步骤 (Deployment)

### 1. 数据库备份
```bash
# 备份生产数据库
kubectl exec -it postgres-0 -- pg_dump -U inkflow_user inkflow_db > backup-$(date +%Y%m%d).sql
```

### 2. 应用 Kubernetes 配置
```bash
# 应用 ConfigMaps
kubectl apply -f k8s/production/configmaps/

# 应用 Secrets
kubectl apply -f k8s/production/secrets/

# 应用 Services
kubectl apply -f k8s/production/services/

# 应用 Deployments
kubectl apply -f k8s/production/deployments/
```

### 3. 数据库迁移
```bash
# 运行迁移
kubectl exec -it auth-service-0 -- npm run prisma:migrate:deploy
kubectl exec -it content-service-0 -- npm run prisma:migrate:deploy
```

### 4. 验证部署
```bash
# 检查 Pod 状态
kubectl get pods -n inkflow

# 检查服务健康
kubectl exec -it gateway-0 -- curl http://localhost:4000/health
```

## 部署后检查 (Post-Deployment)

### 1. 服务健康检查 ✅
- [ ] 所有 Pod 状态为 Running
- [ ] 健康检查端点返回 200
- [ ] 服务间通信正常
- [ ] 数据库连接正常
- [ ] Redis 连接正常

### 2. 功能验证 ✅
- [ ] 用户注册功能正常
- [ ] 用户登录功能正常
- [ ] 2FA 功能正常
- [ ] 文章创建功能正常
- [ ] 付费墙显示正常
- [ ] 支付流程正常
- [ ] 搜索功能正常
- [ ] 文件上传功能正常

### 3. 性能验证 ✅
- [ ] 响应时间 < 500ms (P95)
- [ ] 错误率 < 0.1%
- [ ] 缓存命中率 > 90%
- [ ] 数据库查询 < 100ms
- [ ] CPU 使用率 < 70%
- [ ] 内存使用率 < 80%

### 4. 监控验证 ✅
- [ ] Prometheus 正在收集指标
- [ ] Grafana 仪表板显示正常
- [ ] Jaeger 追踪数据正常
- [ ] 日志正在聚合到 Elasticsearch
- [ ] 告警规则正常工作

### 5. 安全验证 ✅
- [ ] HTTPS 强制启用
- [ ] CORS 配置正确
- [ ] Rate Limiting 生效
- [ ] JWT 验证正常
- [ ] 内容访问控制生效
- [ ] 支付回调签名验证正常

## 回滚计划 (Rollback)

### 触发条件
- 错误率 > 5%
- 响应时间 > 5s
- 关键功能不可用
- 数据丢失或损坏

### 回滚步骤
```bash
# 1. 回滚 Deployment
kubectl rollout undo deployment/gateway -n inkflow
kubectl rollout undo deployment/auth-service -n inkflow
kubectl rollout undo deployment/content-service -n inkflow

# 2. 恢复数据库（如需要）
kubectl exec -it postgres-0 -- psql -U inkflow_user inkflow_db < backup-YYYYMMDD.sql

# 3. 清除缓存
kubectl exec -it redis-0 -- redis-cli FLUSHALL

# 4. 验证回滚
kubectl get pods -n inkflow
```

## 监控和维护

### 日常监控
- 每小时检查 Grafana 仪表板
- 每天检查错误日志
- 每周检查性能趋势
- 每月检查资源使用

### 定期维护
- 每周数据库备份验证
- 每月安全补丁更新
- 每季度性能优化
- 每年灾难恢复演练

## 联系人

- **运维负责人**: ops@inkflow.com
- **开发负责人**: dev@inkflow.com
- **安全负责人**: security@inkflow.com
- **紧急联系**: +86-xxx-xxxx-xxxx

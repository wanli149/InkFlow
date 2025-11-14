# 环境变量配置指南

本文档详细说明所有环境变量的配置和用途。

## 自动验证

系统在启动时会自动验证环境变量：
- ✅ 检查必需字段
- ✅ 验证数据类型和格式
- ✅ 检测危险的默认值
- ⚠️ 发出安全警告

## 核心配置

### 运行环境

```bash
# 运行环境：development | production | test
NODE_ENV=development
```

### 数据库配置

```bash
# Auth Service 数据库
AUTH_DATABASE_URL="postgresql://inkflow_user:inkflow_password@localhost:5432/auth_db"

# Content Service 数据库
CONTENT_DATABASE_URL="postgresql://inkflow_user:inkflow_password@localhost:5432/content_db"

# Media Service 数据库
MEDIA_DATABASE_URL="postgresql://inkflow_user:inkflow_password@localhost:5432/media_db"

# Config Service 数据库
CONFIG_DATABASE_URL="postgresql://inkflow_user:inkflow_password@localhost:5432/config_db"

# Monetization Service 数据库
MONETIZATION_DATABASE_URL="postgresql://inkflow_user:inkflow_password@localhost:5432/monetization_db"
```

**格式**: `postgresql://用户名:密码@主机:端口/数据库名`

**连接池参数**（可选）:
```bash
DATABASE_URL="postgresql://user:pass@host:5432/db?connection_limit=20&pool_timeout=20"
```

### Redis 配置

```bash
# Redis 主机
REDIS_HOST=localhost

# Redis 端口
REDIS_PORT=6379

# Redis 密码（可选）
REDIS_PASSWORD=

# Redis 数据库编号
REDIS_DB=0
```

### JWT 配置

```bash
# Access Token 密钥（必须至少 32 字符）
JWT_ACCESS_SECRET="your-very-long-and-secure-secret-key-here-at-least-32-chars"

# Refresh Token 密钥（必须至少 32 字符）
JWT_REFRESH_SECRET="another-very-long-and-secure-secret-key-here-at-least-32-chars"

# Access Token 过期时间
JWT_ACCESS_EXPIRES_IN=15m

# Refresh Token 过期时间
JWT_REFRESH_EXPIRES_IN=7d
```

**时间格式**:
- `s`: 秒
- `m`: 分钟
- `h`: 小时
- `d`: 天

示例: `15m`, `1h`, `7d`

### 服务端口

```bash
# Gateway 端口
GATEWAY_PORT=4000

# Auth Service 端口
AUTH_SERVICE_PORT=4001

# Content Service 端口
CONTENT_SERVICE_PORT=4002

# Media Service 端口
MEDIA_SERVICE_PORT=4003

# Config Service 端口
CONFIG_SERVICE_PORT=4004

# Monetization Service 端口
MONETIZATION_SERVICE_PORT=4005

# Admin Client 端口
ADMIN_CLIENT_PORT=3001

# Theme Client 端口
THEME_CLIENT_PORT=3000
```

### 服务 URL（Gateway 使用）

```bash
# Auth Service URL
AUTH_SERVICE_URL=http://localhost:4001/graphql

# Content Service URL
CONTENT_SERVICE_URL=http://localhost:4002/graphql

# Media Service URL
MEDIA_SERVICE_URL=http://localhost:4003/graphql

# Config Service URL
CONFIG_SERVICE_URL=http://localhost:4004/graphql

# Monetization Service URL
MONETIZATION_SERVICE_URL=http://localhost:4005/graphql
```

## 文件存储配置

### S3/MinIO

```bash
# S3 端点
S3_ENDPOINT=http://localhost:9000

# S3 访问密钥
S3_ACCESS_KEY=inkflow_minio

# S3 密钥（至少 8 字符）
S3_SECRET_KEY=inkflow_minio_password

# S3 存储桶名称
S3_BUCKET_NAME=inkflow-media

# S3 区域
S3_REGION=us-east-1
```

## 支付配置

### 微信支付

```bash
# 微信支付 App ID
WECHAT_PAY_APP_ID=your-wechat-app-id

# 微信支付商户号
WECHAT_PAY_MCH_ID=your-wechat-merchant-id

# 微信支付 API 密钥
WECHAT_PAY_API_KEY=your-wechat-api-key
```

### 支付宝

```bash
# 支付宝 App ID
ALIPAY_APP_ID=your-alipay-app-id

# 支付宝私钥
ALIPAY_PRIVATE_KEY=your-alipay-private-key

# 支付宝公钥
ALIPAY_PUBLIC_KEY=your-alipay-public-key
```

## 安全配置

### CORS

```bash
# 允许的源（逗号分隔）
CORS_ORIGIN=http://localhost:3000,http://localhost:3001
```

生产环境示例:
```bash
CORS_ORIGIN=https://yourdomain.com,https://admin.yourdomain.com
```

### 请求限制

```bash
# 限流窗口时间（毫秒）
RATE_LIMIT_WINDOW_MS=900000

# 限流最大请求数
RATE_LIMIT_MAX_REQUESTS=100
```

### 文件上传限制

```bash
# 最大文件大小（字节）
MAX_FILE_SIZE=10485760

# 允许的文件类型（逗号分隔）
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,image/webp,application/pdf,text/plain

# 启用图片处理（压缩、WebP 转换）
ENABLE_IMAGE_PROCESSING=true
```

## 日志配置

```bash
# 日志级别：debug | info | warn | error
LOG_LEVEL=info

# Elasticsearch URL（可选，用于日志收集）
ELASTICSEARCH_URL=http://localhost:9200

# Elasticsearch 用户名
ELASTICSEARCH_USERNAME=elastic

# Elasticsearch 密码
ELASTICSEARCH_PASSWORD=
```

## 监控和告警配置

### Slack 告警

```bash
# 启用 Slack 告警
ALERT_SLACK_ENABLED=false

# Slack Webhook URL
ALERT_SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL

# Slack 频道
ALERT_SLACK_CHANNEL=#alerts
```

### 钉钉告警

```bash
# 启用钉钉告警
ALERT_DINGTALK_ENABLED=false

# 钉钉 Webhook URL
ALERT_DINGTALK_WEBHOOK_URL=https://oapi.dingtalk.com/robot/send?access_token=YOUR_TOKEN

# 钉钉密钥（可选）
ALERT_DINGTALK_SECRET=
```

### 企业微信告警

```bash
# 启用企业微信告警
ALERT_WECOM_ENABLED=false

# 企业微信 Webhook URL
ALERT_WECOM_WEBHOOK_URL=https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=YOUR_KEY
```

### 邮件告警

```bash
# 启用邮件告警
ALERT_EMAIL_ENABLED=false

# 收件人（逗号分隔）
ALERT_EMAIL_RECIPIENTS=admin@example.com,ops@example.com

# SMTP 主机
ALERT_EMAIL_SMTP_HOST=smtp.gmail.com

# SMTP 端口
ALERT_EMAIL_SMTP_PORT=587

# SMTP 用户名
ALERT_EMAIL_SMTP_USER=your-email@gmail.com

# SMTP 密码
ALERT_EMAIL_SMTP_PASSWORD=your-app-password
```

## 性能配置

### 缓存

```bash
# 启用 GraphQL 缓存
ENABLE_GRAPHQL_CACHE=true

# 缓存 TTL（秒）
CACHE_TTL=300
```

### 数据库连接池

在数据库 URL 中配置：
```bash
DATABASE_URL="postgresql://user:pass@host:5432/db?connection_limit=20&pool_timeout=20&connect_timeout=10"
```

参数说明：
- `connection_limit`: 最大连接数（推荐 20-50）
- `pool_timeout`: 获取连接超时（秒）
- `connect_timeout`: 连接超时（秒）

### 读写分离（生产环境）

```bash
# 启用读写分离
ENABLE_READ_WRITE_SPLITTING=true

# 从库连接（支持多个，逗号分隔）
DATABASE_REPLICA_URLS="postgresql://user:pass@replica1:5432/db,postgresql://user:pass@replica2:5432/db"
```

### APM 和链路追踪

```bash
# 启用分布式追踪
ENABLE_TRACING=true

# Jaeger 配置
JAEGER_ENDPOINT=http://localhost:14268/api/traces
JAEGER_AGENT_HOST=localhost
JAEGER_AGENT_PORT=6831

# Datadog 配置（可选）
DD_AGENT_HOST=localhost
DD_TRACE_AGENT_PORT=8126
DD_SERVICE=inkflow-service
DD_ENV=production
```

## 开发环境示例

```bash
NODE_ENV=development
GATEWAY_PORT=4000
AUTH_SERVICE_PORT=4001
CONTENT_SERVICE_PORT=4002
MEDIA_SERVICE_PORT=4003
CONFIG_SERVICE_PORT=4004
MONETIZATION_SERVICE_PORT=4005

AUTH_DATABASE_URL="postgresql://inkflow_user:inkflow_password@localhost:5432/auth_db"
CONTENT_DATABASE_URL="postgresql://inkflow_user:inkflow_password@localhost:5432/content_db"
MEDIA_DATABASE_URL="postgresql://inkflow_user:inkflow_password@localhost:5432/media_db"
CONFIG_DATABASE_URL="postgresql://inkflow_user:inkflow_password@localhost:5432/config_db"
MONETIZATION_DATABASE_URL="postgresql://inkflow_user:inkflow_password@localhost:5432/monetization_db"

REDIS_HOST=localhost
REDIS_PORT=6379

JWT_ACCESS_SECRET="dev-access-secret-key-at-least-32-characters-long"
JWT_REFRESH_SECRET="dev-refresh-secret-key-at-least-32-characters-long"
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=inkflow_minio
S3_SECRET_KEY=inkflow_minio_password
S3_BUCKET_NAME=inkflow-media
S3_REGION=us-east-1

CORS_ORIGIN=http://localhost:3000,http://localhost:3001

LOG_LEVEL=debug
ENABLE_GRAPHQL_CACHE=true
```

## 生产环境示例

```bash
NODE_ENV=production
GATEWAY_PORT=4000

# 使用强密钥
JWT_ACCESS_SECRET="prod-very-long-random-secret-key-generated-securely"
JWT_REFRESH_SECRET="prod-another-very-long-random-secret-key-generated-securely"

# 生产数据库（使用环境变量或密钥管理服务）
AUTH_DATABASE_URL="${AUTH_DB_URL}"
CONTENT_DATABASE_URL="${CONTENT_DB_URL}"

# Redis（可能使用 Redis Cluster）
REDIS_HOST=redis-cluster.example.com
REDIS_PORT=6379
REDIS_PASSWORD="${REDIS_PASSWORD}"

# S3（使用云服务）
S3_ENDPOINT=https://s3.amazonaws.com
S3_ACCESS_KEY="${AWS_ACCESS_KEY}"
S3_SECRET_KEY="${AWS_SECRET_KEY}"
S3_BUCKET_NAME=inkflow-prod-media
S3_REGION=us-east-1

# CORS（只允许生产域名）
CORS_ORIGIN=https://yourdomain.com,https://admin.yourdomain.com

# 日志
LOG_LEVEL=info
ELASTICSEARCH_URL=https://elasticsearch.example.com:9200

# 告警
ALERT_SLACK_ENABLED=true
ALERT_SLACK_WEBHOOK_URL="${SLACK_WEBHOOK_URL}"
ALERT_EMAIL_ENABLED=true
ALERT_EMAIL_RECIPIENTS=ops@example.com

# 性能
ENABLE_GRAPHQL_CACHE=true
CACHE_TTL=600
```

## 安全最佳实践

1. **永远不要提交 `.env` 文件到 Git**
2. **使用强随机密钥**（至少 32 字符）
3. **生产环境使用密钥管理服务**（如 AWS Secrets Manager）
4. **定期轮换密钥**
5. **限制环境变量访问权限**
6. **使用不同的密钥用于不同环境**
7. **启用环境变量验证**（系统自动进行）

## 验证配置

启动服务时，系统会自动验证环境变量：

```bash
npm run dev:auth
```

如果配置有问题，会看到类似输出：

```
❌ Environment Variable Validation Failed:
  Missing required environment variable: JWT_ACCESS_SECRET
  JWT_ACCESS_SECRET must be at least 32 characters and not use default value
```

修复问题后重新启动即可。

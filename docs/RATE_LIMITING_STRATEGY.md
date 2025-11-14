# API 限流策略文档

## 概述

本文档详细说明墨流 InkFlow 系统的 API 限流策略，包括基于用户角色的差异化限流、不同操作类型的限流规则，以及限流的实现细节。

---

## 限流策略

### 1. 基于角色的全局限流

不同用户角色享有不同的 API 请求配额：

| 用户角色 | 生产环境限制 | 开发环境限制 | 时间窗口 |
|---------|-------------|-------------|---------|
| ADMIN（管理员） | 500 次/分钟 | 2500 次/分钟 | 60 秒 |
| EDITOR（编辑） | 300 次/分钟 | 1500 次/分钟 | 60 秒 |
| AUTHOR（作者） | 200 次/分钟 | 1000 次/分钟 | 60 秒 |
| USER（普通用户） | 100 次/分钟 | 500 次/分钟 | 60 秒 |
| GUEST（访客） | 20 次/分钟 | 100 次/分钟 | 60 秒 |
| 匿名用户 | 20 次/分钟 | 100 次/分钟 | 60 秒 |

### 2. 写操作限流

创建、更新、删除等写操作有更严格的限制：

| 用户角色 | 生产环境限制 | 开发环境限制 | 时间窗口 |
|---------|-------------|-------------|---------|
| ADMIN | 100 次/分钟 | 500 次/分钟 | 60 秒 |
| EDITOR | 60 次/分钟 | 300 次/分钟 | 60 秒 |
| AUTHOR | 40 次/分钟 | 200 次/分钟 | 60 秒 |
| USER | 20 次/分钟 | 100 次/分钟 | 60 秒 |
| 匿名用户 | 10 次/分钟 | 50 次/分钟 | 60 秒 |

### 3. 文件上传限流

媒体文件上传操作的限制：

| 用户角色 | 生产环境限制 | 开发环境限制 | 时间窗口 |
|---------|-------------|-------------|---------|
| ADMIN | 200 次/小时 | 1000 次/小时 | 3600 秒 |
| EDITOR | 100 次/小时 | 500 次/小时 | 3600 秒 |
| AUTHOR | 60 次/小时 | 300 次/小时 | 3600 秒 |
| USER | 20 次/小时 | 100 次/小时 | 3600 秒 |
| 匿名用户 | 10 次/小时 | 50 次/小时 | 3600 秒 |

### 4. 敏感操作限流

登录、注册、密码重置等敏感操作：

| 操作类型 | 限制 | 时间窗口 |
|---------|------|---------|
| 所有用户 | 5 次 | 5 分钟 |

---

## 实现细节

### 中间件

#### 1. 全局限流中间件

```typescript
import { rateLimitMiddleware } from './middleware/rate-limit';

app.use(rateLimitMiddleware);
```

**功能**：
- 根据用户角色自动应用不同的限流规则
- 在响应头中返回限流信息
- 超出限制时返回 429 状态码

#### 2. 写操作限流中间件

```typescript
import { writeOperationRateLimitMiddleware } from './middleware/rate-limit';

app.post('/api/*', writeOperationRateLimitMiddleware);
app.put('/api/*', writeOperationRateLimitMiddleware);
app.delete('/api/*', writeOperationRateLimitMiddleware);
```

#### 3. 文件上传限流中间件

```typescript
import { uploadRateLimitMiddleware } from './middleware/rate-limit';

app.post('/api/upload', uploadRateLimitMiddleware);
```

#### 4. 敏感操作限流中间件

```typescript
import { strictRateLimitMiddleware } from './middleware/rate-limit';

app.post('/api/auth/login', strictRateLimitMiddleware);
app.post('/api/auth/register', strictRateLimitMiddleware);
app.post('/api/auth/reset-password', strictRateLimitMiddleware);
```

---

## 响应头

所有请求都会在响应头中包含限流信息：

```http
X-RateLimit-Limit: 100          # 时间窗口内的最大请求数
X-RateLimit-Remaining: 95       # 剩余可用请求数
X-RateLimit-Reset: 2024-11-14T10:30:00.000Z  # 限流重置时间
X-RateLimit-Role: USER          # 用户角色
```

---

## 超出限制的响应

当请求超出限制时，API 返回 429 状态码：

```json
{
  "error": "Too Many Requests",
  "message": "请求过于频繁，请稍后再试",
  "retryAfter": 45,
  "limit": 100,
  "role": "USER"
}
```

**字段说明**：
- `error`: 错误类型
- `message`: 错误消息
- `retryAfter`: 建议重试等待时间（秒）
- `limit`: 当前角色的请求限制
- `role`: 用户角色

---

## 限流键策略

### 1. 认证用户

使用用户 ID 作为限流键：
```
key = userId
```

### 2. 匿名用户

使用 IP 地址作为限流键：
```
key = ipAddress
```

### 3. 不同操作类型

使用前缀区分不同操作：
```
全局限流: userId 或 ipAddress
写操作: write:userId 或 write:ipAddress
上传操作: upload:userId 或 upload:ipAddress
敏感操作: strict:userId 或 strict:ipAddress
```

---

## 配置

### 环境变量

```bash
# 环境模式（影响限流倍数）
NODE_ENV=production  # production 或 development

# Redis 配置（用于存储限流计数）
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_password
REDIS_DB=0
```

### 开发环境 vs 生产环境

- **开发环境**：限流倍数 × 5，方便开发调试
- **生产环境**：标准限流规则，保护系统资源

---

## 监控和告警

### 1. 限流日志

所有限流事件都会被记录：

```typescript
logger.warn('Rate limit exceeded', {
  userId: req.user?.id,
  ip: req.ip,
  role: req.user?.role,
  endpoint: req.path,
  limit: config.maxRequests,
});
```

### 2. 告警触发

当用户频繁触发限流时，系统会发送告警：

- 同一用户 5 分钟内触发 3 次限流 → 发送警告告警
- 同一 IP 10 分钟内触发 10 次限流 → 发送严重告警

### 3. 监控指标

建议监控以下指标：

- 限流触发次数（按角色、端点统计）
- 限流触发率（触发次数 / 总请求数）
- 被限流的用户数量
- 被限流的 IP 数量

---

## 最佳实践

### 客户端实现

#### 1. 检查响应头

```typescript
const response = await fetch('/api/posts');

const limit = response.headers.get('X-RateLimit-Limit');
const remaining = response.headers.get('X-RateLimit-Remaining');
const reset = response.headers.get('X-RateLimit-Reset');

console.log(`剩余请求: ${remaining}/${limit}`);
console.log(`重置时间: ${reset}`);
```

#### 2. 处理 429 错误

```typescript
try {
  const response = await fetch('/api/posts');
  
  if (response.status === 429) {
    const data = await response.json();
    const retryAfter = data.retryAfter;
    
    // 等待指定时间后重试
    await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
    return fetch('/api/posts');
  }
  
  return response.json();
} catch (error) {
  console.error('请求失败:', error);
}
```

#### 3. 实现指数退避

```typescript
async function fetchWithRetry(url: string, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url);
      
      if (response.status === 429) {
        const waitTime = Math.pow(2, i) * 1000; // 指数退避
        await new Promise(resolve => setTimeout(resolve, waitTime));
        continue;
      }
      
      return response.json();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
    }
  }
}
```

---

## 调整限流规则

### 临时提升用户配额

如果需要临时提升某个用户的配额：

```typescript
// 在 Redis 中设置临时配额
await redis.set(
  `ratelimit:override:${userId}`,
  JSON.stringify({ maxRequests: 1000, windowMs: 60000 }),
  'EX',
  3600 // 1 小时后过期
);
```

### 白名单

将某些 IP 或用户加入白名单，不受限流限制：

```typescript
// 在 Redis 中设置白名单
await redis.sadd('ratelimit:whitelist:ip', '192.168.1.100');
await redis.sadd('ratelimit:whitelist:user', 'admin-user-id');
```

---

## 故障排查

### 问题 1: 用户报告请求被限流

**排查步骤**：
1. 检查用户角色和对应的限流配置
2. 查看 Redis 中的限流计数
3. 检查是否有异常的请求模式
4. 查看限流日志

```bash
# 查看用户的限流计数
redis-cli GET ratelimit:userId:count
redis-cli TTL ratelimit:userId:count
```

### 问题 2: 限流不生效

**排查步骤**：
1. 检查 Redis 连接状态
2. 检查中间件是否正确配置
3. 检查环境变量设置
4. 查看错误日志

### 问题 3: 开发环境限流过严

**解决方案**：
确保 `NODE_ENV` 设置为 `development`：

```bash
export NODE_ENV=development
```

---

## 相关文档

- [安全实现文档](./SECURITY_IMPLEMENTATION.md)
- [系统架构文档](./ARCHITECTURE.md)
- [API 文档](./API_DOCUMENTATION.md)

---

**最后更新**: 2024-11-14  
**维护者**: DevOps Team

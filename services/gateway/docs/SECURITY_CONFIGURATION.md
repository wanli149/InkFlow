# 安全配置文档

## 概述

本文档描述了墨流 InkFlow 系统的安全配置和最佳实践。

## 1. 跨服务安全验证

### 1.1 统一权限校验

所有 Subgraph 使用统一的权限校验机制：

```typescript
import { UseGuards } from '@nestjs/common';
import { PermissionGuard, RequirePermissions } from '@inkflow/shared-utils';

@Resolver()
export class PostResolver {
  @Mutation(() => Post)
  @UseGuards(PermissionGuard)
  @RequirePermissions('post:write', 'post:publish')
  async createPost() {
    // 只有拥有 post:write 和 post:publish 权限的用户才能执行
  }
}
```

### 1.2 权限层级

系统定义了以下权限层级：

- **ADMIN**: 完全访问权限
- **EDITOR**: 内容管理权限
- **AUTHOR**: 内容创作权限
- **USER**: 基础用户权限
- **GUEST**: 公共访问权限

### 1.3 权限列表

```typescript
// 用户管理
'user:read'      // 查看用户信息
'user:write'     // 修改用户信息
'user:delete'    // 删除用户

// 内容管理
'post:read'      // 查看文章
'post:write'     // 创建/编辑文章
'post:delete'    // 删除文章
'post:publish'   // 发布文章

// 媒体管理
'media:upload'   // 上传文件
'media:delete'   // 删除文件

// 系统配置
'theme:write'    // 修改主题配置
'ad:write'       // 管理广告位
'system:write'   // 系统设置

// 订阅管理
'order:read'     // 查看订单
'subscription:manage' // 管理订阅
```

## 2. 二次验证机制

### 2.1 敏感操作保护

以下操作需要二次验证：

- 删除账户
- 修改密码
- 修改邮箱
- 删除重要内容
- 修改支付信息

### 2.2 使用方式

```typescript
import { UseGuards } from '@nestjs/common';
import { TwoFactorGuard, RequireTwoFactor } from '@inkflow/shared-utils';

@Resolver()
export class UserResolver {
  @Mutation(() => Boolean)
  @UseGuards(AuthGuard, TwoFactorGuard)
  @RequireTwoFactor()
  async deleteAccount() {
    // 需要二次验证才能执行
  }
}
```

### 2.3 验证流程

1. 用户请求敏感操作
2. 系统返回需要二次验证的错误
3. 用户调用 `requestTwoFactorCode` 获取验证码
4. 用户输入验证码调用 `verifyTwoFactorCode`
5. 验证成功后，在请求头中添加 `X-Two-Factor-Verified: true`
6. 重新执行敏感操作

## 3. 请求频率限制

### 3.1 全局限流

- **认证用户**: 每分钟 100 次请求
- **匿名用户**: 每分钟 20 次请求

### 3.2 敏感操作限流

- **严格限流**: 5 分钟内最多 5 次请求

### 3.3 自定义限流

```typescript
import { UseGuards } from '@nestjs/common';
import { RateLimitGuard, RateLimit } from '@inkflow/shared-utils';

@Resolver()
export class PostResolver {
  @Mutation(() => Post)
  @UseGuards(RateLimitGuard)
  @RateLimit({ windowMs: 60000, maxRequests: 10 })
  async createPost() {
    // 每分钟最多 10 次请求
  }
}
```

## 4. 安全头部

Gateway 自动添加以下安全头部：

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
- `Content-Security-Policy`: 限制资源加载来源

## 5. 请求验证

### 5.1 请求大小限制

- 最大请求体大小: 10MB
- 超过限制返回 413 错误

### 5.2 查询复杂度限制

- 最大查询深度: 10 层
- 最大字段数量: 50 个
- 超过限制返回 400 错误

## 6. 审计日志

系统自动记录以下敏感操作：

- 用户删除
- 文章删除
- 角色修改
- 主题配置修改
- 订单创建

日志包含：
- 时间戳
- 操作名称
- 用户 ID
- 用户角色
- IP 地址
- User-Agent

## 7. IP 白名单

管理员操作可以配置 IP 白名单：

```typescript
import { ipWhitelistMiddleware } from './middleware/security';

// 只允许特定 IP 访问管理接口
app.use('/admin', ipWhitelistMiddleware(['192.168.1.1', '10.0.0.1']));
```

## 8. 环境变量配置

```env
# JWT 密钥
JWT_ACCESS_SECRET=your-access-secret
JWT_REFRESH_SECRET=your-refresh-secret

# Redis 连接
REDIS_URL=redis://localhost:6379

# 限流配置
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# 安全配置
ENABLE_INTROSPECTION=false
ENABLE_PLAYGROUND=false
```

## 9. 生产环境建议

1. **禁用 GraphQL Introspection 和 Playground**
2. **使用 HTTPS**
3. **配置 CORS 白名单**
4. **启用请求日志**
5. **定期更新依赖**
6. **使用强密码策略**
7. **定期备份数据**
8. **监控异常请求**
9. **配置防火墙规则**
10. **使用 CDN 和 DDoS 防护**

## 10. 安全检查清单

- [ ] JWT 密钥已更换为强随机值
- [ ] 生产环境禁用了 Introspection
- [ ] 配置了 HTTPS
- [ ] 设置了 CORS 白名单
- [ ] 启用了请求频率限制
- [ ] 配置了审计日志
- [ ] 敏感操作启用了二次验证
- [ ] 数据库连接使用了强密码
- [ ] Redis 配置了密码保护
- [ ] 文件上传限制了类型和大小

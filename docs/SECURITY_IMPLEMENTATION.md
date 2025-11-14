# 安全实现文档

## 概述

本文档详细说明墨流 InkFlow 系统的安全实现，包括防止前端绕过、2FA 实现、内容访问控制、支付安全等关键安全措施。

---

## 1. 防止前端绕过付费墙

### 问题描述

前端付费墙可能被技术用户通过以下方式绕过：
- 修改浏览器 JavaScript
- 使用开发者工具删除付费墙 DOM
- 直接调用 GraphQL API 获取完整内容

### 解决方案

#### 1.1 后端强制访问控制

**实现位置**: `services/content-service/src/post/guards/content-access.guard.ts`

```typescript
@Injectable()
export class ContentAccessGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 1. 获取文章访问级别
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      select: { accessLevel: true, authorId: true },
    });

    // 2. 公开内容直接允许
    if (post.accessLevel === AccessLevel.PUBLIC) {
      return true;
    }

    // 3. 验证用户身份
    const userId = req.headers['x-user-id'];
    if (!userId) {
      throw new ForbiddenException('Authentication required');
    }

    // 4. 验证订阅状态（调用 Monetization Service）
    const hasAccess = await this.checkUserSubscription(userId, post.accessLevel);
    
    if (!hasAccess) {
      // 5. 记录未授权访问尝试
      this.logUnauthorizedAccess(postId, userId, post.accessLevel);
      throw new ForbiddenException({
        code: 'PAYMENT_REQUIRED',
        requiredLevel: post.accessLevel,
      });
    }

    return true;
  }
}
```

**关键点**:
- ✅ 所有付费内容查询必须经过 Guard 验证
- ✅ 后端验证用户订阅状态，不依赖前端
- ✅ 记录所有未授权访问尝试
- ✅ 返回明确的错误码，前端据此显示付费墙

#### 1.2 内容分级返回

**实现位置**: `services/content-service/src/post/post.resolver.ts`

```typescript
@Query(() => Post)
@UseGuards(ContentAccessGuard)
async post(@Args('id') id: string, @Context() context: any) {
  const post = await this.postService.findOne(id);
  
  // 根据用户权限决定返回内容
  if (post.isRestricted && !context.user?.hasAccess) {
    // 返回受限内容（只有摘要）
    return {
      ...post,
      content: post.excerpt || '此内容需要订阅后查看',
      isRestricted: true,
    };
  }
  
  // 返回完整内容
  return post;
}
```

#### 1.3 审计日志

所有未授权访问尝试都会被记录：

```typescript
private logUnauthorizedAccess(postId: string, userId: string, requiredLevel: AccessLevel) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    event: 'UNAUTHORIZED_CONTENT_ACCESS',
    postId,
    userId,
    requiredLevel,
    ip: 'from request',
  };
  
  // 发送到日志系统
  logger.warn('Unauthorized access attempt:', logEntry);
  
  // 如果同一用户频繁尝试，触发告警
  if (this.isFrequentAttempt(userId)) {
    alerting.send('Potential paywall bypass attempt', logEntry);
  }
}
```

---

## 2. 双因素认证 (2FA) 实现

### 2.1 技术方案

**算法**: TOTP (Time-based One-Time Password)
**兼容**: Google Authenticator, Authy, Microsoft Authenticator

**实现位置**: `services/auth-service/src/auth/two-factor/`

### 2.2 启用流程

```
1. 用户请求启用 2FA
   ↓
2. 生成密钥和二维码
   generateTwoFactorSecret(userId)
   ↓
3. 用户扫描二维码
   ↓
4. 用户输入验证码确认
   enableTwoFactor(userId, token)
   ↓
5. 验证成功，启用 2FA
   twoFactorEnabled = true
```

### 2.3 登录流程

```
1. 用户输入用户名密码
   ↓
2. 验证密码
   ↓
3. 检查是否启用 2FA
   if (user.twoFactorEnabled)
   ↓
4. 要求输入 2FA 验证码
   ↓
5. 验证 2FA 令牌
   verifyTwoFactorToken(userId, token)
   ↓
6. 验证成功，颁发 JWT Token
```

### 2.4 备用恢复码

每个用户有 10 个备用恢复码：

```typescript
// 生成备用码
const backupCodes = this.generateBackupCodes(10);
// 格式：ABCD-1234

// 使用后自动失效
if (backupCodes.includes(token)) {
  backupCodes.splice(index, 1);
  await this.updateBackupCodes(userId, backupCodes);
}
```

### 2.5 安全措施

- ✅ 密钥使用 Base32 编码存储
- ✅ 备用码使用后立即失效
- ✅ 支持时间窗口容错（±60秒）
- ✅ 禁用 2FA 需要验证码确认
- ✅ 记录所有 2FA 操作日志

---

## 3. 支付安全

### 3.1 支付回调签名验证

**实现位置**: `services/monetization-service/src/payment/payment.service.ts`

```typescript
async handleWechatCallback(data: any): Promise<void> {
  // 1. 验证签名
  const isValid = this.verifyWechatSignature(data);
  if (!isValid) {
    throw new UnauthorizedException('Invalid signature');
  }

  // 2. 验证订单存在
  const order = await this.findOrder(data.out_trade_no);
  if (!order) {
    throw new NotFoundException('Order not found');
  }

  // 3. 验证金额
  if (order.amount !== data.total_fee / 100) {
    throw new BadRequestException('Amount mismatch');
  }

  // 4. 使用数据库事务更新状态
  await this.prisma.$transaction(async (tx) => {
    // 更新订单状态
    await tx.order.update({
      where: { id: order.id },
      data: { status: 'PAID' },
    });

    // 激活用户订阅
    await tx.userSubscription.create({
      data: {
        userId: order.userId,
        tierId: order.tierId,
        startsAt: new Date(),
        expiresAt: this.calculateExpiryDate(order.tierId),
      },
    });
  });

  // 5. 记录审计日志
  logger.info('Payment completed', {
    orderId: order.id,
    userId: order.userId,
    amount: order.amount,
  });
}
```

### 3.2 防重放攻击

```typescript
// 使用 Redis 记录已处理的回调
const callbackKey = `payment:callback:${data.transaction_id}`;
const exists = await redis.exists(callbackKey);

if (exists) {
  throw new BadRequestException('Duplicate callback');
}

// 处理回调
await this.processPayment(data);

// 标记为已处理（24小时过期）
await redis.setex(callbackKey, 86400, '1');
```

### 3.3 金额验证

```typescript
// 前端提交的金额必须与后端计算的金额一致
const calculatedAmount = this.calculateOrderAmount(tierId);
if (input.amount !== calculatedAmount) {
  throw new BadRequestException('Amount tampering detected');
}
```

---

## 4. JWT 安全

### 4.1 Token 策略

- **Access Token**: 15 分钟有效期
- **Refresh Token**: 7 天有效期
- **算法**: RS256（RSA 签名）

### 4.2 Token 刷新

```typescript
async refreshToken(refreshToken: string): Promise<TokenPair> {
  // 1. 验证 Refresh Token
  const payload = this.jwtService.verify(refreshToken, {
    secret: process.env.JWT_REFRESH_SECRET,
  });

  // 2. 检查用户状态
  const user = await this.userService.findById(payload.sub);
  if (!user || !user.isActive) {
    throw new UnauthorizedException('User not found or inactive');
  }

  // 3. 生成新的 Token 对
  return this.generateTokenPair(user);
}
```

### 4.3 Token 撤销

```typescript
// 使用 Redis 黑名单
async revokeToken(token: string): Promise<void> {
  const payload = this.jwtService.decode(token);
  const expiresIn = payload.exp - Math.floor(Date.now() / 1000);
  
  // 添加到黑名单
  await redis.setex(`token:revoked:${token}`, expiresIn, '1');
}

// 验证时检查黑名单
async validateToken(token: string): Promise<boolean> {
  const isRevoked = await redis.exists(`token:revoked:${token}`);
  return !isRevoked;
}
```

---

## 5. 输入验证和清理

### 5.1 HTML 内容清理

**实现位置**: `services/config-service/src/theme/theme.service.ts`

```typescript
import * as DOMPurify from 'isomorphic-dompurify';

async saveThemeSettings(input: SaveThemeSettingsInput): Promise<ThemeSettings> {
  // 清理自定义 HTML 内容
  if (input.configJson.customHtml) {
    input.configJson.customHtml = DOMPurify.sanitize(input.configJson.customHtml, {
      ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'a', 'img'],
      ALLOWED_ATTR: ['href', 'src', 'alt', 'title'],
      ALLOW_DATA_ATTR: false,
    });
  }

  // 验证 JSON Schema
  const isValid = this.validateThemeConfig(input.configJson);
  if (!isValid) {
    throw new BadRequestException('Invalid theme configuration');
  }

  return this.prisma.themeSettings.upsert({
    where: { themeId: input.themeId },
    update: { configJson: input.configJson },
    create: { themeId: input.themeId, configJson: input.configJson },
  });
}
```

### 5.2 SQL 注入防护

使用 Prisma ORM 自动防护：

```typescript
// ✅ 安全：参数化查询
const posts = await prisma.post.findMany({
  where: { title: { contains: userInput } },
});

// ❌ 危险：原始 SQL（避免使用）
const posts = await prisma.$queryRaw`
  SELECT * FROM posts WHERE title LIKE '%${userInput}%'
`;
```

---

## 6. Rate Limiting

### 6.1 全局限流

**实现位置**: `services/gateway/src/middleware/rate-limit.ts`

```typescript
import rateLimit from 'express-rate-limit';

export const rateLimitMiddleware = rateLimit({
  windowMs: 60 * 1000, // 1 分钟
  max: 100, // 最多 100 个请求
  message: 'Too many requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  // 根据用户 ID 或 IP 限流
  keyGenerator: (req) => {
    return req.user?.id || req.ip;
  },
});
```

### 6.2 GraphQL 查询复杂度限制

```typescript
import { createComplexityLimitRule } from 'graphql-validation-complexity';

const complexityLimit = createComplexityLimitRule(1000, {
  onCost: (cost) => {
    console.log('Query complexity:', cost);
  },
});
```

---

## 7. HTTPS 和 CORS

### 7.1 强制 HTTPS

```typescript
// Nginx 配置
server {
  listen 80;
  server_name inkflow.com;
  return 301 https://$server_name$request_uri;
}

server {
  listen 443 ssl http2;
  server_name inkflow.com;
  
  ssl_certificate /etc/ssl/certs/inkflow.crt;
  ssl_certificate_key /etc/ssl/private/inkflow.key;
  ssl_protocols TLSv1.2 TLSv1.3;
}
```

### 7.2 CORS 配置

```typescript
app.use(cors({
  origin: [
    'https://inkflow.com',
    'https://admin.inkflow.com',
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
```

---

## 8. 环境变量安全验证

### 自动验证机制

**实现位置**: `packages/shared-utils/src/env-validator.ts`

```typescript
// 服务启动时自动验证
const envValidator = createServiceEnvValidator('auth-service');
envValidator.addRules([
  ...getDatabaseEnvRules('AUTH'),
  ...getJWTEnvRules(),
]);
envValidator.validateOrThrow();
```

### 验证规则

- **必需字段检查**: 确保所有必需的环境变量存在
- **类型验证**: 验证数值、布尔值、URL、邮箱格式
- **安全检查**: 检测危险的默认值（如 'secret', 'change-me'）
- **长度验证**: JWT 密钥至少 32 字符
- **格式验证**: 正则表达式验证特定格式

### 安全警告

系统会在以下情况发出警告：
- 使用默认密钥
- JWT 密钥过短
- 数据库连接字符串格式错误
- 缺少必需的环境变量

## 9. 安全检查清单

### 部署前检查

- [x] 环境变量自动验证已启用
- [ ] 所有密码和密钥已更改
- [ ] JWT 密钥使用 RS256 算法（至少 32 字符）
- [ ] 2FA 功能已测试
- [ ] 内容访问控制已验证
- [ ] 支付回调签名验证已测试
- [ ] HTML 内容清理已启用
- [ ] Rate Limiting 已配置
- [ ] HTTPS 已强制启用
- [ ] CORS 已正确配置
- [ ] 审计日志已启用
- [x] 结构化日志系统已配置
- [x] 健康检查服务已启用
- [x] 告警服务已配置

### 定期检查

- [ ] 每周检查安全日志
- [ ] 每月更新依赖包
- [ ] 每季度进行安全审计
- [ ] 每年进行渗透测试
- [x] 自动健康检查（每 30 秒）
- [x] 自动告警（异常情况）

---

## 相关文档

- [生产环境部署指南](./PRODUCTION_DEPLOYMENT_GUIDE.md)
- [API 文档](./API_DOCUMENTATION.md)
- [架构文档](./ARCHITECTURE.md)

---

**最后更新**: 2025-01-09
**维护者**: Security Team

# GraphQL Gateway

墨流 InkFlow 系统的 GraphQL 网关服务，使用 Apollo Gateway 实现 GraphQL Federation 架构。

## 功能特性

- **GraphQL Federation**: 聚合所有微服务的 GraphQL Schema
- **JWT 认证**: 验证用户身份并注入上下文
- **权限控制**: 基于角色的访问控制 (RBAC)
- **请求限流**: 防止 API 滥用
- **CORS 配置**: 跨域资源共享
- **安全防护**: Helmet 安全头配置
- **健康检查**: 服务健康状态监控

## 技术栈

- **Apollo Gateway**: GraphQL Federation 网关
- **Express**: Web 框架
- **TypeScript**: 类型安全
- **rate-limiter-flexible**: 请求限流
- **helmet**: 安全中间件
- **cors**: CORS 配置

## 环境变量

复制 `.env.example` 到 `.env` 并配置：

```bash
cp .env.example .env
```

主要配置项：

- `GATEWAY_PORT`: 网关端口（默认 4000）
- `JWT_ACCESS_SECRET`: JWT 访问令牌密钥
- `CORS_ORIGIN`: 允许的跨域来源
- `RATE_LIMIT_MAX_REQUESTS`: 限流最大请求数
- `*_SERVICE_URL`: 各微服务的 GraphQL 端点

## 开发

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建

```bash
npm run build
```

### 启动生产服务器

```bash
npm start
```

## API 端点

### GraphQL API

- **URL**: `http://localhost:4000/graphql`
- **方法**: POST
- **认证**: Bearer Token (可选)

### 健康检查

- **URL**: `http://localhost:4000/health`
- **方法**: GET
- **响应**: `{ "status": "ok", "timestamp": "..." }`

## 认证

### JWT 认证中间件

Gateway 实现了完整的 JWT 认证中间件，支持：

- ✅ JWT Token 验证
- ✅ 权限 Context 注入
- ✅ 认证降级策略（公共内容访问）
- ✅ 基于角色的访问控制 (RBAC)
- ✅ GraphQL 操作级别的认证检查

详细文档请参考：[JWT 认证实现文档](./docs/JWT_AUTH.md)

### 请求头格式

```
Authorization: Bearer <JWT_TOKEN>
```

### 公共访问

不需要认证的请求可以直接访问，系统会自动降级为访客权限。

**公共查询操作：**
- `posts`, `post` - 查看文章
- `categories`, `tags` - 查看分类和标签
- `themeSettings` - 获取主题配置
- `searchPosts` - 搜索文章

**公共 Mutation 操作：**
- `register` - 用户注册
- `login` - 用户登录
- `refreshToken` - 刷新令牌

**需要认证的操作：**
- 所有 `create*`, `update*`, `delete*` 操作
- 所有 `publish*`, `save*` 操作

### 认证流程

1. 客户端从 Auth Service 获取 JWT Token
2. 在请求头中携带 Token：`Authorization: Bearer <token>`
3. Gateway 的 `authMiddleware` 验证 Token
4. 提取用户信息（userId, email, role, membershipTier）
5. 根据角色生成权限列表
6. 注入到 GraphQL Context
7. 各 Subgraph Resolver 可以从 Context 获取用户信息和权限

### 认证降级策略

当 JWT Token 缺失或验证失败时：
- ✅ 允许请求继续执行
- ✅ 注入空的用户信息和访客权限
- ✅ 可以访问公共内容
- ❌ 写操作会返回 `FORBIDDEN` 错误

### 生成测试 Token

```bash
npm run generate-tokens
```

这将生成不同角色的测试 JWT Token，用于开发和测试。

## 权限系统

### 角色层级

- **ADMIN**: 管理员（所有权限）
- **EDITOR**: 编辑（内容管理权限）
- **AUTHOR**: 作者（内容创建权限）
- **USER**: 普通用户（基础权限）
- **GUEST**: 访客（只读权限）

### 权限列表

- `user:read`, `user:write`, `user:delete`
- `post:read`, `post:write`, `post:delete`, `post:publish`
- `category:write`, `tag:write`
- `media:upload`, `media:delete`
- `theme:write`, `ad:write`, `system:write`
- `order:read`, `subscription:manage`

## 请求限流

默认配置：
- 时间窗口：15 分钟
- 最大请求数：100 次

超过限制返回 429 状态码。

## 错误处理

### 错误响应格式

```json
{
  "error": "Error Name",
  "message": "错误描述",
  "statusCode": 500,
  "details": {},
  "stack": "..."
}
```

### 常见错误码

- `401`: 未认证
- `403`: 无权限
- `429`: 请求过于频繁
- `500`: 服务器内部错误

## Subgraph 配置

Gateway 聚合以下微服务：

1. **Auth Service** (4001): 用户认证和授权
2. **Content Service** (4002): 内容管理
3. **Media Service** (4003): 媒体存储
4. **Config Service** (4004): 系统配置
5. **Monetization Service** (4005): 付费订阅
6. **Search Service** (4006): 搜索服务

## 监控和日志

### 日志级别

- `info`: 一般信息
- `warn`: 警告信息
- `error`: 错误信息
- `debug`: 调试信息（仅开发环境）

### 日志格式

开发环境：可读格式
生产环境：JSON 格式

## 安全最佳实践

1. **生产环境必须修改 JWT 密钥**
2. **启用 HTTPS**
3. **配置正确的 CORS 来源**
4. **定期更新依赖包**
5. **监控异常请求**
6. **设置合理的限流策略**

## 故障排查

### Gateway 无法启动

1. 检查端口是否被占用
2. 验证环境变量配置
3. 确认 Subgraph 服务可访问

### 认证失败

1. 检查 JWT 密钥配置
2. 验证 Token 格式
3. 确认 Token 未过期

### 请求被限流

1. 检查限流配置
2. 考虑增加限流阈值
3. 实现客户端重试机制

## 相关文档

- [Apollo Gateway 文档](https://www.apollographql.com/docs/apollo-server/using-federation/apollo-gateway-setup/)
- [GraphQL Federation 规范](https://www.apollographql.com/docs/federation/)
- [项目整体架构](../../README.md)
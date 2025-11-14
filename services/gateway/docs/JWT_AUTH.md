# JWT 认证中间件实现文档

## 概述

本文档描述了 GraphQL Gateway 中 JWT 认证中间件的实现细节，符合需求文档中的认证与授权系统要求。

## 架构设计

### 认证流程

```
客户端请求 → Express 中间件 → JWT 验证 → 权限注入 → GraphQL Context → Resolver
```

### 核心组件

1. **authMiddleware** (`src/middleware/auth.ts`)
   - JWT Token 提取与验证
   - 用户信息注入到 Express Request
   - 权限列表生成
   - 认证降级策略（公共内容访问）

2. **createAuthPlugin** (`src/plugins/auth-plugin.ts`)
   - Apollo Server 插件
   - GraphQL 操作级别的认证检查
   - 操作日志记录
   - 错误处理

3. **Context Helpers** (`src/utils/context-helpers.ts`)
   - 认证状态检查
   - 权限验证辅助函数
   - 角色层级检查
   - 资源所有权验证

## 实现细节

### 1. JWT Token 验证

```typescript
// 从 Authorization 头提取 Token
Authorization: Bearer <jwt_token>

// Token 验证流程
1. 检查 Authorization 头是否存在
2. 验证格式：Bearer <token>
3. 使用 JWT secret 验证 Token
4. 提取用户信息（userId, email, role, membershipTier）
5. 注入到 Express Request 对象
```

### 2. 权限 Context 注入

**成功认证时：**
```typescript
req.user = {
  id: string,
  email: string,
  role: UserRole,
  membershipTier?: string
}
req.permissions = ['user:read', 'post:write', ...]
```

**认证失败或无 Token 时（降级策略）：**
```typescript
req.user = undefined
req.permissions = []
// 允许请求继续，可访问公共内容
```

### 3. 基于角色的权限系统 (RBAC)

权限层级（从低到高）：
- **GUEST**: 仅读取公共内容
- **USER**: 基本用户权限
- **AUTHOR**: 内容创作权限
- **EDITOR**: 内容编辑和管理权限
- **ADMIN**: 完整系统管理权限

权限映射示例：
```typescript
ADMIN: [
  'user:read', 'user:write', 'user:delete',
  'post:read', 'post:write', 'post:delete', 'post:publish',
  'category:write', 'tag:write',
  'media:upload', 'media:delete',
  'theme:write', 'ad:write', 'system:write',
  'order:read', 'subscription:manage'
]

AUTHOR: [
  'user:read',
  'post:read', 'post:write', 'post:publish',
  'media:upload'
]
```

### 4. 公共操作配置

**公共查询（无需认证）：**
- `posts`, `post` - 查看文章
- `categories`, `tags` - 查看分类和标签
- `themeSettings` - 获取主题配置
- `adSlot` - 获取广告位
- `searchPosts` - 搜索文章

**公共 Mutations（无需认证）：**
- `register` - 用户注册
- `login` - 用户登录
- `refreshToken` - 刷新令牌

**需要认证的操作模式：**
- 所有 `create*` 操作
- 所有 `update*` 操作
- 所有 `delete*` 操作
- 所有 `publish*` 操作
- 所有 `save*` 操作

### 5. GraphQL Context 结构

```typescript
interface GraphQLContext {
  user?: {
    id: string;
    email: string;
    role: UserRole;
    membershipTier?: string;
  };
  permissions: string[];
  isAuthenticated: boolean;
}
```

## 使用示例

### 在 GraphQL Resolver 中使用

```typescript
import { requireAuthentication, requirePermission, hasRole } from '../utils/context-helpers';

// 示例 1: 要求用户已认证
async createPost(parent, args, context: GraphQLContext) {
  requireAuthentication(context);
  // 业务逻辑...
}

// 示例 2: 要求特定权限
async deletePost(parent, args, context: GraphQLContext) {
  requirePermission(context, 'post:delete');
  // 业务逻辑...
}

// 示例 3: 要求特定角色
async manageUsers(parent, args, context: GraphQLContext) {
  requireRole(context, UserRole.ADMIN);
  // 业务逻辑...
}

// 示例 4: 检查资源所有权
async updatePost(parent, { id, input }, context: GraphQLContext) {
  const post = await getPost(id);
  requireOwnerOrAdmin(context, post.authorId);
  // 业务逻辑...
}
```

### 在 Express 路由中使用

```typescript
import { requireAuth, requirePermission } from '../middleware/auth';

// 要求认证
app.post('/api/upload', requireAuth, uploadHandler);

// 要求特定权限
app.delete('/api/media/:id', requirePermission('media:delete'), deleteHandler);
```

## 安全考虑

### 1. JWT Secret 管理
- 使用环境变量存储 JWT secret
- 生产环境使用强随机密钥
- 定期轮换密钥

### 2. Token 过期策略
- Access Token: 15 分钟
- Refresh Token: 7 天
- 实施 Token 轮换机制

### 3. 认证降级策略
- JWT 验证失败时不阻止请求
- 允许访问公共内容
- 写操作时强制要求认证

### 4. 错误处理
- 不暴露敏感的认证错误信息
- 统一的错误响应格式
- 详细的服务器端日志记录

## 测试

### 生成测试 Token

```bash
npm run generate-tokens
```

这将生成不同角色的测试 JWT Token，用于开发和测试。

### 测试场景

1. **无 Token 访问公共内容**
   - 应该成功返回数据

2. **无 Token 执行写操作**
   - 应该返回 401 Unauthorized

3. **有效 Token 访问受保护资源**
   - 应该成功返回数据

4. **过期 Token**
   - 应该返回 401 Unauthorized

5. **无效 Token**
   - 应该返回 401 Unauthorized

6. **权限不足**
   - 应该返回 403 Forbidden

## 配置

### 环境变量

```env
# JWT 配置
JWT_ACCESS_SECRET=your-super-secret-jwt-access-key
JWT_REFRESH_SECRET=your-super-secret-jwt-refresh-key

# CORS 配置
CORS_ORIGIN=http://localhost:3000,http://localhost:3001

# 请求限流
RATE_LIMIT_WINDOW_MS=900000  # 15 分钟
RATE_LIMIT_MAX_REQUESTS=100   # 最大请求数
```

## 相关需求

本实现满足以下需求：

- **需求 4.1**: 使用 JWT Token 进行身份认证
- **需求 4.2**: Gateway 验证 JWT Token 并注入权限 Context
- **需求 4.3**: JWT 缺失或验证失败时，为读取操作注入 public/guest 权限
- **需求 4.4**: 权限缺失或不足时，为写入操作返回 FORBIDDEN 错误
- **需求 4.5**: 每个 Subgraph 的 Resolver 使用 Guard 或 Decorator 检查权限

## 后续改进

1. **Token 刷新机制**
   - 实现自动 Token 刷新
   - Refresh Token 轮换

2. **Token 黑名单**
   - 使用 Redis 存储已撤销的 Token
   - 实现登出功能

3. **多因素认证 (MFA)**
   - 支持 TOTP
   - 短信验证码

4. **OAuth 集成**
   - 支持第三方登录（微信、GitHub 等）

5. **审计日志**
   - 记录所有认证和授权事件
   - 异常行为检测

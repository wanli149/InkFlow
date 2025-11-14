# 付费内容访问控制

## 概述

Content Service 实现了基于会员等级的内容访问控制系统，确保只有具有相应权限的用户才能访问付费内容。

## 访问级别

系统支持以下访问级别：

| 访问级别 | 枚举值 | 说明 | 所需会员等级 |
|---------|--------|------|-------------|
| 公开内容 | PUBLIC | 所有人都可以访问 | 无需登录 |
| 付费内容 | PAID | 任何付费会员都可以访问 | 1+ |
| 青铜会员 | TIER_1 | 青铜会员及以上 | 1+ |
| 白银会员 | TIER_2 | 白银会员及以上 | 2+ |
| 黄金会员 | TIER_3 | 黄金会员 | 3 |

## 工作原理

### 1. 用户上下文

Gateway 在验证 JWT Token 后，会将用户信息注入到 GraphQL Context 中：

```typescript
context.req.user = {
  id: string,
  email: string,
  username: string,
  role: UserRole,
  membershipLevel: number, // 会员等级（0-3）
}
```

### 2. 内容过滤

当用户请求文章内容时，Content Service 会：

1. 从 Context 获取用户的会员等级
2. 检查用户是否有权限访问该内容
3. 如果有权限，返回完整内容
4. 如果没有权限，返回受限提示信息

### 3. 访问控制服务

`AccessControlService` 提供以下核心方法：

#### canAccessContent()

检查用户是否有权限访问指定级别的内容。

```typescript
canAccessContent(
  contentAccessLevel: AccessLevel,
  userMembershipLevel?: number,
  isAuthenticated: boolean = false,
): boolean
```

#### filterContent()

根据用户权限过滤内容。

```typescript
filterContent(
  content: string,
  accessLevel: AccessLevel,
  userMembershipLevel?: number,
  isAuthenticated: boolean = false,
): string
```

#### validateAccess()

验证访问权限，如果没有权限则抛出异常。

```typescript
validateAccess(
  contentAccessLevel: AccessLevel,
  userMembershipLevel?: number,
  isAuthenticated: boolean = false,
): void
```

## GraphQL API

### 查询文章

```graphql
query GetPost($id: ID!) {
  post(id: $id) {
    id
    title
    content          # 根据权限自动过滤
    accessLevel
    isRestricted     # 标识内容是否受限
    resourceLinks    # 受限时为空数组
  }
}
```

### 检查访问权限

```graphql
query CanAccessPost($postId: ID!) {
  canAccessPost(postId: $postId)
}
```

## 使用示例

### 场景 1：未登录用户访问付费内容

**请求：**
```graphql
query {
  post(id: "post-123") {
    title
    content
    accessLevel
    isRestricted
  }
}
```

**响应：**
```json
{
  "data": {
    "post": {
      "title": "TypeScript 最佳实践",
      "content": "此内容需要付费会员才能查看。",
      "accessLevel": "PAID",
      "isRestricted": true
    }
  }
}
```

### 场景 2：青铜会员访问白银会员内容

**请求：**
```graphql
query {
  post(id: "post-456") {
    title
    content
    accessLevel
    isRestricted
  }
}
```

**响应：**
```json
{
  "data": {
    "post": {
      "title": "Node.js 微服务架构",
      "content": "此内容需要白银会员及以上等级才能查看。",
      "accessLevel": "TIER_2",
      "isRestricted": true
    }
  }
}
```

### 场景 3：白银会员访问白银会员内容

**请求：**
```graphql
query {
  post(id: "post-456") {
    title
    content
    accessLevel
    isRestricted
  }
}
```

**响应：**
```json
{
  "data": {
    "post": {
      "title": "Node.js 微服务架构",
      "content": "<完整的文章内容...>",
      "accessLevel": "TIER_2",
      "isRestricted": false
    }
  }
}
```

## 与 Auth Service 的集成

Content Service 通过 GraphQL Federation 与 Auth Service 集成：

1. Gateway 从 Auth Service 获取用户的会员信息
2. Gateway 将会员等级注入到 Context 中
3. Content Service 从 Context 读取会员等级
4. Content Service 根据会员等级过滤内容

## 安全考虑

1. **服务端验证**：所有访问控制逻辑都在服务端执行，客户端无法绕过
2. **内容过滤**：受限内容不会发送到客户端，确保数据安全
3. **资源链接保护**：付费资源链接只对有权限的用户可见
4. **浏览计数**：只有在用户访问文章详情时才增加浏览次数

## 前端集成

前端可以使用 `isRestricted` 字段来显示付费墙：

```vue
<template>
  <div v-if="post.isRestricted" class="paywall">
    <p>{{ post.content }}</p>
    <button @click="subscribe">订阅以查看完整内容</button>
  </div>
  <div v-else class="content">
    <div v-html="post.content"></div>
  </div>
</template>
```

## 测试

### 测试用户

种子数据创建了以下测试用户：

- **免费用户**: user@inkflow.com (无会员等级)
- **白银会员**: user@inkflow.com (会员等级 2)

### 测试文章

种子数据创建了不同访问级别的文章：

- **公开文章**: "GraphQL 入门指南" (PUBLIC)
- **付费文章**: "TypeScript 最佳实践" (PAID)
- **白银会员文章**: "Node.js 微服务架构" (TIER_2)

## 未来扩展

1. **临时访问权限**：允许为特定用户授予临时访问权限
2. **内容预览**：显示付费内容的前几段作为预览
3. **访问日志**：记录用户的内容访问历史
4. **动态定价**：根据内容质量动态调整访问级别

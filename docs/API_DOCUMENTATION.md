# 墨流 InkFlow API 文档

## 概述

墨流 InkFlow 提供基于 GraphQL Federation 的统一 API 接口。所有客户端通过 GraphQL Gateway 访问各个微服务的功能。

## API 端点

- **GraphQL API**: `http://localhost:4000/graphql`
- **健康检查**: `http://localhost:4000/health`
- **缓存清除**: `POST http://localhost:4000/cache/invalidate`

## 认证方式

### JWT Token 认证

所有需要认证的请求必须在 HTTP Header 中携带 JWT Token：

```http
Authorization: Bearer <your-jwt-token>
```

### 获取 Token

通过登录或注册接口获取 JWT Token：

```graphql
mutation Login {
  login(input: {
    email: "user@example.com"
    password: "password123"
  }) {
    accessToken
    refreshToken
    user {
      id
      email
      username
      role
    }
  }
}
```

### Token 刷新

使用 Refresh Token 获取新的 Access Token：

```graphql
mutation RefreshToken {
  refreshToken(refreshToken: "your-refresh-token") {
    accessToken
    refreshToken
  }
}
```

## 核心 API

### 1. 用户认证 (Auth Service)

#### 用户注册

```graphql
mutation Register {
  register(input: {
    email: "newuser@example.com"
    username: "newuser"
    password: "securePassword123"
  }) {
    accessToken
    refreshToken
    user {
      id
      email
      username
      role
    }
  }
}
```

#### 用户登录

```graphql
mutation Login {
  login(input: {
    email: "user@example.com"
    password: "password123"
  }) {
    accessToken
    refreshToken
    user {
      id
      email
      username
      role
      membershipTier {
        id
        name
        level
      }
    }
  }
}
```

#### 获取当前用户信息

```graphql
query Me {
  me {
    id
    email
    username
    role
    membershipTier {
      id
      name
      level
      price
      features
    }
    createdAt
    updatedAt
  }
}
```

#### 检查管理员权限

```graphql
query CheckAdminAccess {
  checkAdminAccess
}
```

### 2. 内容管理 (Content Service)

#### 查询文章列表

```graphql
query Posts {
  posts(
    status: PUBLISHED
    limit: 10
    offset: 0
  ) {
    id
    title
    excerpt
    content
    accessLevel
    status
    author {
      id
      username
    }
    category {
      id
      name
    }
    tags {
      id
      name
    }
    createdAt
    updatedAt
  }
}
```

#### 查询单篇文章

```graphql
query Post($id: ID!) {
  post(id: $id) {
    id
    title
    content
    excerpt
    accessLevel
    status
    resourceLinks {
      title
      url
      type
      description
    }
    author {
      id
      username
    }
    category {
      id
      name
    }
    tags {
      id
      name
    }
    isRestricted
    createdAt
    updatedAt
  }
}
```

#### 通过 Slug 查询文章

```graphql
query PostBySlug($slug: String!) {
  postBySlug(slug: $slug) {
    id
    title
    content
    accessLevel
    isRestricted
  }
}
```

#### 检查文章访问权限

```graphql
query CanAccessPost($postId: ID!) {
  canAccessPost(postId: $postId)
}
```

#### 创建文章

```graphql
mutation CreatePost {
  createPost(input: {
    title: "我的第一篇文章"
    content: "<p>这是文章内容...</p>"
    excerpt: "文章摘要"
    accessLevel: PUBLIC
    categoryId: "category-id"
    tagIds: ["tag-id-1", "tag-id-2"]
    status: DRAFT
  }) {
    id
    title
    status
    createdAt
  }
}
```

#### 更新文章

```graphql
mutation UpdatePost {
  updatePost(input: {
    id: "post-id"
    title: "更新后的标题"
    content: "<p>更新后的内容...</p>"
    accessLevel: TIER_1
    status: PUBLISHED
  }) {
    id
    title
    status
    updatedAt
  }
}
```

#### 发布文章

```graphql
mutation PublishPost($id: ID!) {
  publishPost(id: $id) {
    id
    status
    publishedAt
  }
}
```

#### 删除文章

```graphql
mutation DeletePost($id: ID!) {
  deletePost(id: $id)
}
```

#### 添加资源链接

```graphql
mutation AddResourceLink {
  addResourceLink(
    postId: "post-id"
    link: {
      title: "相关资源"
      url: "https://example.com/resource"
      type: EXTERNAL
      description: "资源描述"
    }
  ) {
    id
    resourceLinks {
      title
      url
      type
    }
  }
}
```

### 3. 主题配置 (Config Service)

#### 获取主题配置

```graphql
query ThemeSettings {
  themeSettings(themeId: "puyu") {
    id
    themeId
    configJson {
      primaryBackground
      secondaryBackground
      headingText
      accentColor
      borderColor
      fontStack
      baseFontSize
      baseLineHeight
      contentMaxWidth
      sidebarEnabled
      borderRadius
      shadowIntensity
      transitionSpeed
      hoverEffect
      smoothScrollEnabled
    }
    homePageModules {
      type
      settings
      order
    }
    sidebarWidgets {
      type
      settings
      order
    }
    updatedAt
  }
}
```

#### 保存主题配置

```graphql
mutation SaveThemeSettings {
  saveThemeSettings(input: {
    themeId: "puyu"
    configJson: {
      primaryBackground: "#F8F7F2"
      secondaryBackground: "#FFFFFF"
      headingText: "#1F1F1F"
      accentColor: "#3A5F5B"
      borderColor: "#EAEAEA"
      fontStack: "system-serif"
      baseFontSize: 17
      baseLineHeight: 1.8
      contentMaxWidth: 720
      sidebarEnabled: true
      borderRadius: 6
      shadowIntensity: SUBTLE
      transitionSpeed: 300
      hoverEffect: LIFT_SHADOW
      smoothScrollEnabled: true
    }
    homePageModules: [
      {
        type: "FeaturedContentGrid"
        settings: { limit: 3 }
        order: 1
      }
    ]
    sidebarWidgets: [
      {
        type: "MembershipBlock"
        settings: {}
        order: 1
      }
    ]
  }) {
    id
    themeId
    updatedAt
  }
}
```

#### 获取广告位

```graphql
query AdSlot($slotId: String!) {
  adSlot(slotId: $slotId) {
    id
    slotId
    name
    adCode
    isActive
  }
}
```

### 4. 积分和订单 (Monetization Service)

#### 获取积分套餐列表

```graphql
query PointsPackages {
  pointsPackages {
    id
    name
    points
    price
    bonus
    isActive
    description
  }
}
```

#### 创建积分购买订单

```graphql
mutation CreateOrder {
  createOrder(input: {
    orderType: POINTS_PURCHASE
    amount: 9.90
    paymentMethod: WECHAT_PAY
    pointsAmount: 100
  }) {
    id
    amount
    status
    paymentMethod
    paymentUrl
    createdAt
  }
}
```

#### 创建资源访问订单

```graphql
mutation CreateResourceOrder {
  createOrder(input: {
    orderType: RESOURCE_ACCESS
    amount: 5.00
    paymentMethod: ALIPAY
    resourceId: "resource-id"
  }) {
    id
    amount
    status
    paymentUrl
  }
}
```

#### 获取用户积分信息

```graphql
query UserPoints {
  userPointsStats(userId: "user-id") {
    currentPoints
    totalEarned
    totalSpent
    transactions {
      id
      type
      amount
      balance
      reason
      createdAt
    }
  }
}
```

#### 查询订单详情

```graphql
query Order($id: ID!) {
  order(id: $id) {
    id
    userId
    amount
    status
    paymentMethod
    paymentUrl
    createdAt
    updatedAt
  }
}
```

#### 查询我的订单列表

```graphql
query MyOrders {
  myOrders(
    status: PAID
    skip: 0
    take: 10
  ) {
    id
    amount
    status
    paymentMethod
    createdAt
  }
}
```

#### 查询订单统计

```graphql
query MyOrderStats {
  myOrderStats {
    totalOrders
    totalAmount
    paidOrders
    pendingOrders
  }
}
```

#### 取消订单

```graphql
mutation CancelOrder($orderId: ID!) {
  cancelOrder(orderId: $orderId) {
    id
    status
  }
}
```

#### 签到

```graphql
mutation SignIn {
  signIn {
    success
    pointsEarned
    consecutiveDays
    message
  }
}
```

#### 获取签到记录

```graphql
query SignInRecords {
  signInRecords(userId: "user-id", limit: 30) {
    id
    signInDate
    pointsEarned
    consecutiveDays
    createdAt
  }
}
```

#### 获取邀请信息

```graphql
query MyInviteInfo {
  myInviteInfo {
    inviteCode
    inviteUrl
    totalInvites
    registeredCount
    paidCount
    totalRewards
  }
}
```

### 5. 媒体存储 (Media Service)

#### 获取上传签名

```graphql
mutation GetUploadSignature {
  getUploadSignature(
    filename: "image.jpg"
    contentType: "image/jpeg"
  ) {
    uploadId
    uploadUrl
    signedUrl
    expiresAt
  }
}
```

#### 确认上传

```graphql
mutation ConfirmUpload($uploadId: ID!) {
  confirmUpload(uploadId: $uploadId) {
    id
    filename
    filePath
    mimeType
    fileSize
    isPublic
    createdAt
  }
}
```

### 6. 搜索服务 (Search Service)

#### 搜索文章

```graphql
query SearchPosts {
  searchPosts(
    query: "GraphQL"
    filters: {
      categories: ["tech"]
      tags: ["tutorial"]
      accessLevel: PUBLIC
    }
    limit: 10
    offset: 0
  ) {
    total
    hits {
      id
      title
      excerpt
      highlight {
        title
        content
      }
      score
    }
  }
}
```

### 7. AI 服务 (AI Service)

#### 生成文章摘要

```graphql
mutation GenerateSummary {
  generateSummary(
    content: "这是一篇很长的文章内容..."
    maxLength: 200
  ) {
    summary
    status
  }
}
```

#### 内容润色

```graphql
mutation PolishContent {
  polishContent(
    content: "需要润色的内容..."
    style: PROFESSIONAL
  ) {
    polishedContent
    suggestions
  }
}
```

#### 推荐标签

```graphql
mutation RecommendTags {
  recommendTags(
    title: "文章标题"
    content: "文章内容..."
    maxTags: 5
  ) {
    tags
    confidence
  }
}
```

## 错误处理

### 错误码

| 错误码 | 说明 | HTTP 状态码 |
|--------|------|-------------|
| `UNAUTHORIZED` | 未授权，需要登录 | 401 |
| `FORBIDDEN` | 禁止访问，权限不足 | 403 |
| `NOT_FOUND` | 资源不存在 | 404 |
| `VALIDATION_ERROR` | 输入验证失败 | 400 |
| `PAYMENT_REQUIRED` | 需要付费 | 402 |
| `RATE_LIMITED` | 请求频率超限 | 429 |

### 错误响应格式

```json
{
  "errors": [
    {
      "message": "Access denied. Required tier: TIER_1",
      "extensions": {
        "code": "PAYMENT_REQUIRED",
        "statusCode": 402,
        "details": {
          "requiredTier": "TIER_1",
          "userTier": null
        }
      }
    }
  ]
}
```

## 访问级别

### AccessLevel 枚举

- `PUBLIC`: 公开内容，所有人可访问
- `PAID`: 付费内容，需要任意会员等级
- `TIER_1`: 需要会员等级 1 或更高
- `TIER_2`: 需要会员等级 2 或更高
- `TIER_3`: 需要会员等级 3

## 分页参数

大多数列表查询支持分页参数：

- `limit` / `take`: 返回结果数量（默认 10）
- `offset` / `skip`: 跳过的结果数量（默认 0）

## 速率限制

- 全局限制：每个 IP 每分钟 100 个请求
- 认证用户：每个用户每分钟 200 个请求
- 管理员：无限制

## GraphQL Playground

开发环境下可以访问 GraphQL Playground 进行 API 测试：

```
http://localhost:4000/graphql
```

在 Playground 中设置 HTTP Headers：

```json
{
  "Authorization": "Bearer your-jwt-token"
}
```

## 示例客户端代码

### JavaScript/TypeScript (Apollo Client)

```typescript
import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

const httpLink = createHttpLink({
  uri: 'http://localhost:4000/graphql',
});

const authLink = setContext((_, { headers }) => {
  const token = localStorage.getItem('accessToken');
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    }
  };
});

const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});
```

### cURL

```bash
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-jwt-token" \
  -d '{
    "query": "query { me { id username email } }"
  }'
```

## 更多资源

- [GraphQL 官方文档](https://graphql.org/)
- [Apollo Federation 文档](https://www.apollographql.com/docs/federation/)
- [系统架构设计文档](./ARCHITECTURE.md)
- [部署运维文档](./PRODUCTION_DEPLOYMENT.md)

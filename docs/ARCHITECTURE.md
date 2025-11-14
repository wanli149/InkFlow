# 墨流 InkFlow 系统架构文档

## 系统概述

墨流 InkFlow 是一个基于 GraphQL Federation 的微服务架构全栈博客系统，采用 Monorepo 项目结构，支持数据驱动的主题系统、付费内容管理和会员订阅功能。

## 技术栈

### 后端技术栈

- **运行时**: Node.js 18+
- **框架**: NestJS (微服务框架)
- **API 层**: GraphQL (Apollo Federation)
- **ORM**: Prisma
- **数据库**: PostgreSQL 14+
- **缓存**: Redis 6+
- **搜索引擎**: ElasticSearch 8+ (可选)
- **消息队列**: Bull (基于 Redis)
- **语言**: TypeScript

### 前端技术栈

- **框架**: Nuxt.js 3 (Vue 3)
- **状态管理**: Pinia
- **GraphQL 客户端**: Apollo Client
- **样式方案**: Tailwind CSS + SCSS
- **富文本编辑器**: Tiptap (ProseMirror)
- **语言**: TypeScript

### DevOps 技术栈

- **容器化**: Docker + Docker Compose
- **编排**: Kubernetes
- **CI/CD**: GitHub Actions
- **监控**: Prometheus + Grafana
- **日志**: ELK Stack
- **反向代理**: Nginx

## 系统架构图

```
┌─────────────────────────────────────────────────────────────┐
│                        客户端层                              │
├──────────────────────────┬──────────────────────────────────┤
│   Admin Client           │   Theme Client (璞玉主题)         │
│   (管理后台)              │   (内容展示 + 创作)               │
│   Nuxt.js 3              │   Nuxt.js 3                      │
└──────────────────────────┴──────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    GraphQL Gateway                           │
│                    (Apollo Gateway)                          │
│  - JWT 认证中间件                                             │
│  - 请求频率限制                                               │
│  - 查询复杂度限制                                             │
│  - 缓存策略                                                   │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ Auth Service │   │Content Service│   │Config Service│
│  (NestJS)    │   │   (NestJS)    │   │   (NestJS)   │
└──────────────┘   └──────────────┘   └──────────────┘
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ PostgreSQL   │   │ PostgreSQL   │   │ PostgreSQL   │
│   (用户)      │   │   (内容)      │   │   (配置)      │
└──────────────┘   └──────────────┘   └──────────────┘
                                               │
                                               ▼
                                       ┌──────────────┐
                                       │    Redis     │
                                       │   (缓存)      │
                                       └──────────────┘

        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│Media Service │   │Monetization  │   │Search Service│
│  (NestJS)    │   │   Service    │   │   (NestJS)   │
│              │   │   (NestJS)   │   │              │
└──────────────┘   └──────────────┘   └──────────────┘
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│   S3/OSS     │   │ PostgreSQL   │   │ElasticSearch │
│  (文件存储)   │   │   (订单)      │   │   (搜索)      │
└──────────────┘   └──────────────┘   └──────────────┘
                            │
                            ▼
                    ┌──────────────┐
                    │  微信/支付宝  │
                    │  支付网关     │
                    └──────────────┘

        ┌───────────────────┐
        │                   │
        ▼                   ▼
┌──────────────┐   ┌──────────────┐
│  AI Service  │   │Shared Packages│
│  (NestJS)    │   │              │
│              │   │ - Types      │
└──────────────┘   │ - Utils      │
        │           │ - Guards     │
        ▼           └──────────────┘
┌──────────────┐
│  OpenAI API  │
│  (可选)       │
└──────────────┘
```

## 微服务详细设计

### 1. GraphQL Gateway

**职责**: 统一 API 入口、认证授权、请求路由、缓存管理

**核心功能**:
- Apollo Gateway 实现 GraphQL Federation
- JWT Token 验证和权限注入
- 请求频率限制 (Rate Limiting)
- 查询复杂度限制 (Query Complexity)
- GraphQL 查询结果缓存
- 安全头部和 CORS 配置
- 操作审计日志

**端口**: 4000

**依赖**:
- Redis (缓存和速率限制)
- 所有 Subgraph 服务

### 2. User & Auth Service

**职责**: 用户管理、身份认证、角色权限、积分系统

**核心功能**:
- 用户注册和登录
- JWT Token 颁发和刷新
- 密码加密 (bcrypt)
- RBAC 权限管理
- 积分系统（购买、消费、记录）
- 签到奖励机制
- 邀请奖励系统
- 双因素认证 (2FA)
- 环境变量自动验证

**端口**: 4001

**数据库**: PostgreSQL (users, membership_tiers, user_subscriptions)

**GraphQL Schema**:
```graphql
type User {
  id: ID!
  email: String!
  username: String!
  role: UserRole!
  membershipTier: MembershipTier
}

type MembershipTier {
  id: ID!
  name: String!
  level: Int!
  price: Float!
  features: [String!]!
}
```

### 3. Content Service

**职责**: 内容 CRUD、访问控制、分类标签、评论管理

**核心功能**:
- 文章、页面 CRUD 操作
- 文章状态管理 (草稿、发布、归档)
- 访问级别控制 (PUBLIC, PAID, TIER_1/2/3)
- 分类和标签管理
- 评论系统
- 外部资源链接管理
- Tiptap/ProseMirror 内容存储
- 向 Search Service 推送索引

**端口**: 4002

**数据库**: PostgreSQL (posts, categories, tags, comments, media)

**GraphQL Schema**:
```graphql
type Post {
  id: ID!
  title: String!
  content: String!
  accessLevel: AccessLevel!
  resourceLinks: [ResourceLink!]
  author: User!
  category: Category
  tags: [Tag!]
  isRestricted: Boolean!
}

enum AccessLevel {
  PUBLIC
  PAID
  TIER_1
  TIER_2
  TIER_3
}
```

### 4. Media & Storage Service

**职责**: 文件上传、存储管理、访问控制

**核心功能**:
- 文件上传签名 URL 生成
- S3/OSS 存储集成
- 文件类型和大小验证
- 私有文件访问控制
- 签名 URL 生成
- 图片处理和优化

**端口**: 4003

**数据库**: PostgreSQL (media 元数据)

**存储**: S3 / 阿里云 OSS

**GraphQL Schema**:
```graphql
type UploadSignature {
  uploadId: ID!
  uploadUrl: String!
  signedUrl: String!
  expiresAt: DateTime!
}

type MediaFile {
  id: ID!
  filename: String!
  filePath: String!
  mimeType: String!
  fileSize: Int!
  isPublic: Boolean!
}
```

### 5. System & Config Service

**职责**: 系统配置、主题设置、广告位管理

**核心功能**:
- ThemeSettings JSON 配置管理
- homePageModules 和 sidebarWidgets 配置
- 广告位 (ad_slots) 管理
- 广告活动 (ad_campaigns) 管理
- 配置内容安全清理 (HTML Sanitization)
- Redis 缓存策略
- 配置版本管理

**端口**: 4004

**数据库**: PostgreSQL (theme_settings, ad_slots, ad_campaigns)

**缓存**: Redis

**GraphQL Schema**:
```graphql
type ThemeSettings {
  id: ID!
  themeId: String!
  configJson: ThemeConfigJson!
  homePageModules: [HomePageModule!]!
  sidebarWidgets: [SidebarWidget!]!
}

type AdSlot {
  id: ID!
  slotId: String!
  name: String!
  adCode: String!
  isActive: Boolean!
}
```

### 6. Monetization Service

**职责**: 积分购买、订单管理、支付集成、打赏系统

**核心功能**:
- 订单创建和状态管理（资源访问、积分购买、打赏）
- 支付网关集成 (微信支付、支付宝)
- 支付回调处理和验证
- 积分套餐管理
- 积分交易记录
- 打赏功能
- 退款处理

**端口**: 4005

**数据库**: PostgreSQL (orders, transactions, user_subscriptions)

**外部服务**: 微信支付 API、支付宝 API

**GraphQL Schema**:
```graphql
type Order {
  id: ID!
  userId: ID!
  amount: Float!
  status: OrderStatus!
  paymentMethod: PaymentMethod!
  paymentUrl: String
}

type SubscriptionStatus {
  userId: ID!
  currentTier: MembershipTier
  expiresAt: DateTime
  isActive: Boolean!
}
```

### 7. Search Service (可选)

**职责**: 全文搜索、内容索引

**核心功能**:
- ElasticSearch 索引管理
- 全文搜索查询
- 搜索结果排序和高亮
- 搜索统计和分析
- 接收 Content Service 的索引推送

**端口**: 4006

**搜索引擎**: ElasticSearch

**GraphQL Schema**:
```graphql
type SearchResult {
  total: Int!
  hits: [SearchHit!]!
}

type SearchHit {
  id: ID!
  title: String!
  excerpt: String!
  highlight: Highlight
  score: Float!
}
```

### 8. AI Service (可选)

**职责**: AI 辅助功能

**核心功能**:
- 文章摘要自动生成
- 内容润色和优化建议
- 智能标签推荐
- 异步 AI 任务处理 (Bull Queue)
- OpenAI API 集成

**端口**: 4007

**消息队列**: Bull (Redis)

**外部服务**: OpenAI API

**GraphQL Schema**:
```graphql
type SummaryResult {
  summary: String!
  status: String!
}

type PolishResult {
  polishedContent: String!
  suggestions: [String!]
}
```

## 数据流设计

### 1. 用户认证流程

```
1. 用户登录 → Gateway → Auth Service
2. Auth Service 验证密码 → 生成 JWT Token
3. 返回 Access Token (15分钟) + Refresh Token (7天)
4. 客户端存储 Token → 后续请求携带 Token
5. Gateway 验证 Token → 注入用户信息到 Context
6. Subgraph 从 Context 获取用户信息
```

### 2. 付费内容访问流程

```
1. 用户请求文章 → Gateway → Content Service
2. Content Service 检查 accessLevel
3. 如果需要付费 → Federation 调用 Monetization Service
4. Monetization Service 检查用户订阅状态
5. 返回权限结果 → Content Service 决定返回完整内容或受限内容
6. 客户端根据 isRestricted 字段显示付费墙
```

### 3. 支付回调流程

```
1. 用户发起支付 → Monetization Service 创建订单
2. 返回支付 URL → 用户完成支付
3. 支付网关回调 → POST /payment/callback
4. Monetization Service 验证签名
5. 数据库事务更新订单状态 + 用户订阅状态
6. 发送订阅成功通知
```

### 4. 主题配置更新流程

```
1. Admin Client 保存配置 → Gateway → Config Service
2. Config Service 验证和清理配置 JSON
3. 保存到数据库 → 清除 Redis 缓存
4. Theme Client 下次请求 → 从数据库读取新配置
5. 应用新配置到 CSS Variables → UI 实时更新
```

## 安全设计

### 1. 认证安全

- JWT Token 使用 RS256 算法签名
- Access Token 短期有效 (15分钟)
- Refresh Token 长期有效 (7天) 并支持轮换
- 敏感操作需要双因素认证 (2FA)

### 2. 授权安全

- Gateway 层统一认证
- Subgraph 层细粒度授权 (NestJS Guards)
- RBAC 角色权限控制
- 资源所有权验证

### 3. 数据安全

- 密码 bcrypt 加密存储
- 敏感数据传输 HTTPS 加密
- SQL 注入防护 (Prisma ORM)
- XSS 防护 (HTML 内容白名单清理)
- CSRF 防护 (SameSite Cookie)

### 4. API 安全

- 请求频率限制 (Rate Limiting)
- 查询复杂度限制 (Query Complexity)
- 请求大小限制
- 操作审计日志
- 支付回调签名验证

## 性能优化

### 1. 缓存策略

**Redis 缓存**:
- ThemeSettings 配置缓存 (60分钟)
- 用户会话信息缓存
- 热门内容查询结果缓存
- GraphQL 查询结果缓存

**数据一致性**:
- 自动缓存字段同步（postCount, commentCount 等）
- Prisma 中间件自动更新计数
- 定期同步任务验证一致性

**CDN 缓存**:
- 静态资源 CDN 分发
- 图片自适应压缩
- 页面级缓存

### 2. 数据库优化

- DataLoader 解决 N+1 问题
- 数据库索引优化（单列索引 + 复合索引）
- 自动缓存字段同步
- 读写分离支持
- 连接池管理
- 查询性能监控

### 3. GraphQL 优化

- 游标分页（Relay Cursor Connections）
- 偏移分页（Offset Pagination）
- 批量操作支持
- 查询复杂度限制
- 请求频率限制

### 3. 前端优化

- 代码分割和懒加载
- 图片懒加载和响应式
- 字体子集化
- CSS/JS 压缩和合并
- Service Worker 缓存

## 监控和日志

### 1. 结构化日志系统

- Winston 日志框架
- JSON 格式日志输出
- 自动脱敏敏感信息
- 多渠道输出（控制台、文件、Elasticsearch）
- 日志级别管理（info, warn, error, debug）
- 业务事件日志
- 安全事件日志
- 慢查询日志

### 2. 健康检查服务

- 自动健康检查（数据库、Redis、HTTP 服务）
- 定期检查和状态监控
- 响应时间监控
- 状态变化告警
- 内存和磁盘监控

### 3. 告警服务

- 多渠道告警（邮件、Slack、钉钉、企业微信）
- 告警级别（INFO、WARNING、ERROR、CRITICAL）
- 频率限制（防止告警风暴）
- 自动告警（服务宕机、性能下降、错误率超阈值）

### 4. 应用监控

- Prometheus 指标收集
- Grafana 可视化仪表板
- 服务健康检查
- 性能指标监控

## 扩展性设计

### 1. 水平扩展

- 无状态服务设计
- 负载均衡 (Nginx / K8s Ingress)
- 数据库读写分离
- Redis 集群

### 2. 垂直扩展

- 服务资源配置优化
- 数据库性能调优
- 缓存容量扩展

### 3. 功能扩展

- 新增 Subgraph 服务
- 插件化主题系统
- 第三方集成接口

## 部署架构

### 开发环境

```
Docker Compose
├── Gateway (4000)
├── Auth Service (4001)
├── Content Service (4002)
├── Media Service (4003)
├── Config Service (4004)
├── Monetization Service (4005)
├── Search Service (4006)
├── AI Service (4007)
├── PostgreSQL (5432)
├── Redis (6379)
└── ElasticSearch (9200)
```

### 生产环境

```
Kubernetes Cluster
├── Ingress (HTTPS + Load Balancer)
├── Gateway Deployment (3 replicas)
├── Microservices Deployments (2-3 replicas each)
├── PostgreSQL StatefulSet (Master-Slave)
├── Redis Cluster
├── ElasticSearch Cluster
└── S3/OSS External Storage
```

## 技术决策

### 为什么选择 GraphQL Federation？

- 统一 API 入口，简化客户端集成
- 微服务独立开发和部署
- 类型安全和自动文档生成
- 灵活的数据查询能力

### 为什么选择 NestJS？

- 成熟的企业级框架
- 内置依赖注入和模块化
- 完善的 GraphQL 支持
- TypeScript 原生支持

### 为什么选择 Prisma？

- 类型安全的 ORM
- 自动迁移管理
- 优秀的开发体验
- 性能优化

### 为什么选择 Nuxt.js 3？

- Vue 3 生态系统
- SSR/SSG 支持
- 优秀的性能表现
- 丰富的插件生态

## 未来规划

- [ ] 多租户支持
- [ ] 国际化 (i18n)
- [ ] 移动端 App
- [ ] 实时协作编辑
- [ ] 内容推荐算法
- [ ] 社交功能集成
- [ ] 数据分析和报表
- [ ] A/B 测试平台

## 相关文档

- [API 文档](./API_DOCUMENTATION.md)
- [部署文档](./PRODUCTION_DEPLOYMENT.md)
- [开发指南](../CONTRIBUTING.md)
- [快速开始](../GETTING_STARTED.md)

# Content Service - 内容管理服务

墨流 InkFlow 系统的内容管理微服务。

## 功能特性

- 文章 CRUD 操作
- 分类和标签管理
- 评论系统
- 页面管理
- 访问级别控制
- 外部资源链接管理
- GraphQL Federation 支持

## 技术栈

- NestJS
- Prisma ORM
- PostgreSQL
- GraphQL (Apollo Federation)

## 环境配置

复制 `.env.example` 到 `.env` 并配置环境变量：

```bash
cp .env.example .env
```

## 安装依赖

```bash
npm install
```

## 数据库设置

### 生成 Prisma Client

```bash
npm run db:generate
```

### 运行数据库迁移

```bash
npm run db:migrate
```

### 运行种子数据

```bash
npm run db:seed
```

## 开发

启动开发服务器：

```bash
npm run dev
```

服务将运行在 `http://localhost:4002/graphql`

## 构建

```bash
npm run build
```

## 生产环境

```bash
npm start
```

## GraphQL Schema

### 查询

- `post(id: ID!)`: 获取单篇文章
- `postBySlug(slug: String!)`: 通过 slug 获取文章
- `posts(status: PostStatus, limit: Int, offset: Int)`: 获取文章列表
- `postsByAuthor(authorId: ID!, limit: Int, offset: Int)`: 获取作者的文章
- `postsByCategory(categoryId: ID!, limit: Int, offset: Int)`: 获取分类下的文章
- `categories`: 获取所有分类
- `category(id: ID!)`: 获取单个分类
- `categoryBySlug(slug: String!)`: 通过 slug 获取分类
- `tags`: 获取所有标签
- `tag(id: ID!)`: 获取单个标签
- `tagBySlug(slug: String!)`: 通过 slug 获取标签

### 变更

- `createPost`: 创建文章
- `updatePost`: 更新文章
- `deletePost`: 删除文章
- `publishPost`: 发布文章

## 数据模型

### Post (文章)

- id: UUID
- title: String
- slug: String (唯一)
- content: String (HTML/JSON)
- excerpt: String
- accessLevel: AccessLevel (PUBLIC, PAID, TIER_1, TIER_2, TIER_3)
- status: PostStatus (DRAFT, PUBLISHED, ARCHIVED)
- authorId: UUID
- categoryId: UUID
- resourceLinks: JSON
- metaTitle: String
- metaDescription: String
- viewCount: Int
- commentCount: Int
- publishedAt: DateTime
- createdAt: DateTime
- updatedAt: DateTime

### Category (分类)

- id: UUID
- name: String
- slug: String (唯一)
- description: String
- parentId: UUID
- order: Int
- createdAt: DateTime
- updatedAt: DateTime

### Tag (标签)

- id: UUID
- name: String (唯一)
- slug: String (唯一)
- createdAt: DateTime
- updatedAt: DateTime

### Comment (评论)

- id: UUID
- postId: UUID
- authorId: UUID
- content: String
- status: CommentStatus (PENDING, APPROVED, REJECTED, SPAM)
- parentId: UUID
- createdAt: DateTime
- updatedAt: DateTime

### Page (页面)

- id: UUID
- title: String
- slug: String (唯一)
- content: String
- accessLevel: AccessLevel
- status: PostStatus
- authorId: UUID
- metaTitle: String
- metaDescription: String
- publishedAt: DateTime
- createdAt: DateTime
- updatedAt: DateTime

## Federation 集成

Content Service 通过 GraphQL Federation 与 Auth Service 集成：

- Post.author 字段通过 Federation 引用 User 实体
- Comment.author 字段通过 Federation 引用 User 实体
- Page.author 字段通过 Federation 引用 User 实体

## 开发规范

- 使用 TypeScript 严格模式
- 遵循 NestJS 最佳实践
- GraphQL 字段使用 camelCase
- 数据库字段使用 snake_case
- 提交信息格式: `feat(content-svc): 描述`

# Auth Service - 用户认证服务

墨流 InkFlow 系统的用户认证和授权微服务。

## 功能特性

- 用户注册和登录
- JWT Token 认证
- 基于角色的访问控制 (RBAC)
- 会员等级管理
- 用户订阅管理
- GraphQL Federation 支持

## 技术栈

- NestJS
- Prisma ORM
- PostgreSQL
- GraphQL (Apollo Federation)
- JWT
- bcryptjs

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

服务将运行在 `http://localhost:4001/graphql`

## 构建

```bash
npm run build
```

## 生产环境

```bash
npm start
```

## 测试账号

种子数据会创建以下测试账号：

- **管理员**: admin@inkflow.com / admin123456
- **编辑**: editor@inkflow.com / editor123456
- **用户**: user@inkflow.com / user123456 (白银会员)

## GraphQL Schema

### 查询

- `user(id: ID!)`: 获取单个用户
- `users`: 获取所有用户
- `membershipTiers`: 获取所有会员等级
- `membershipTier(id: ID!)`: 获取单个会员等级
- `userSubscription(userId: ID!)`: 获取用户当前订阅
- `userSubscriptions(userId: ID!)`: 获取用户所有订阅历史

### 变更

- `register`: 用户注册
- `login`: 用户登录
- `refreshToken`: 刷新访问令牌

## 数据模型

### User (用户)

- id: UUID
- email: String (唯一)
- username: String (唯一)
- passwordHash: String
- role: UserRole (ADMIN, EDITOR, USER, GUEST)
- createdAt: DateTime
- updatedAt: DateTime

### MembershipTier (会员等级)

- id: UUID
- name: String
- level: Int (唯一)
- price: Decimal
- features: JSON
- isActive: Boolean
- createdAt: DateTime

### UserSubscription (用户订阅)

- id: UUID
- userId: UUID
- tierId: UUID
- startsAt: DateTime
- expiresAt: DateTime
- isActive: Boolean
- createdAt: DateTime

## 开发规范

- 使用 TypeScript 严格模式
- 遵循 NestJS 最佳实践
- GraphQL 字段使用 camelCase
- 数据库字段使用 snake_case
- 提交信息格式: `feat(auth-svc): 描述`

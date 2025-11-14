# Auth Service 快速启动指南

## 前置要求

- Node.js >= 18.0.0
- PostgreSQL >= 14
- npm >= 9.0.0

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env` 文件，配置数据库连接：

```env
AUTH_DATABASE_URL="postgresql://inkflow_user:inkflow_password@localhost:5432/auth_db"
JWT_ACCESS_SECRET="your-super-secret-jwt-access-key"
JWT_REFRESH_SECRET="your-super-secret-jwt-refresh-key"
PORT=4001
```

### 3. 初始化数据库

```bash
# 生成 Prisma Client
npm run db:generate

# 运行数据库迁移
npm run db:migrate

# 运行种子数据
npm run db:seed
```

### 4. 启动服务

```bash
# 开发模式
npm run dev

# 生产模式
npm run build
npm start
```

服务将运行在 `http://localhost:4001/graphql`

## 测试 GraphQL API

访问 `http://localhost:4001/graphql` 打开 GraphQL Playground。

### 用户注册

```graphql
mutation {
  register(input: {
    email: "test@example.com"
    username: "testuser"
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

### 用户登录

```graphql
mutation {
  login(input: {
    emailOrUsername: "admin@inkflow.com"
    password: "admin123456"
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

### 查询会员等级

```graphql
query {
  membershipTiers {
    id
    name
    level
    price
    features
  }
}
```

### 查询用户订阅（需要认证）

在 HTTP Headers 中添加：
```json
{
  "Authorization": "Bearer YOUR_ACCESS_TOKEN"
}
```

```graphql
query {
  userSubscription(userId: "USER_ID") {
    id
    startsAt
    expiresAt
    isActive
    tier {
      name
      level
      price
    }
  }
}
```

## 测试账号

| 角色 | 邮箱 | 密码 | 会员等级 |
|------|------|------|----------|
| 管理员 | admin@inkflow.com | admin123456 | - |
| 编辑 | editor@inkflow.com | editor123456 | - |
| 用户 | user@inkflow.com | user123456 | 白银会员 |

## 常见问题

### 数据库连接失败

确保 PostgreSQL 服务正在运行，并且数据库 `auth_db` 已创建：

```sql
CREATE DATABASE auth_db;
```

### Prisma Client 未生成

运行以下命令重新生成：

```bash
npm run db:generate
```

### 端口被占用

修改 `.env` 文件中的 `PORT` 配置。

## 下一步

- 查看 [README.md](./README.md) 了解完整功能
- 查看 [docs/TASK_3_COMPLETION.md](./docs/TASK_3_COMPLETION.md) 了解实现细节
- 集成到 Gateway 服务

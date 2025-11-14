# 快速开始指南

本指南将帮助你在 5 分钟内启动墨流 InkFlow 博客系统。

## 前置要求

确保你的系统已安装：

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **Docker Desktop** (用于运行数据库)

检查版本：
```bash
node --version  # 应该 >= v18.0.0
npm --version   # 应该 >= 9.0.0
docker --version
```

## 步骤 1: 克隆项目

```bash
git clone <repository-url>
cd inkflow-blog-system
```

## 步骤 2: 安装依赖

```bash
npm install
```

这将安装所有服务和客户端的依赖（可能需要 3-5 分钟）。

## 步骤 3: 配置环境变量

```bash
cp .env.example .env
```

**重要**: 编辑 `.env` 文件，修改以下关键配置：

```bash
# JWT 密钥（必须修改，至少 32 字符）
JWT_ACCESS_SECRET="your-very-long-and-secure-secret-key-here-at-least-32-chars"
JWT_REFRESH_SECRET="another-very-long-and-secure-secret-key-here-at-least-32-chars"

# 数据库配置（默认值可用于开发）
AUTH_DATABASE_URL="postgresql://inkflow_user:inkflow_password@localhost:5432/auth_db"
CONTENT_DATABASE_URL="postgresql://inkflow_user:inkflow_password@localhost:5432/content_db"
# ... 其他数据库配置
```

## 步骤 4: 启动数据库

```bash
npm run docker:up
```

这将启动：
- PostgreSQL (端口 5432)
- Redis (端口 6379)
- MinIO (端口 9000/9001)
- Adminer (端口 8080)

等待约 30 秒，确保所有服务启动完成。

## 步骤 5: 运行数据库迁移

```bash
# 进入每个服务目录运行迁移
cd services/auth-service
npx prisma migrate dev
cd ../..

cd services/content-service
npx prisma migrate dev
cd ../..

cd services/config-service
npx prisma migrate dev
cd ../..

cd services/media-service
npx prisma migrate dev
cd ../..

cd services/monetization-service
npx prisma migrate dev
cd ../..
```

## 步骤 6: 启动服务

### 方式 1: 分别启动（推荐用于开发）

打开多个终端窗口：

```bash
# 终端 1: Gateway
cd services/gateway
npm run dev

# 终端 2: Auth Service
cd services/auth-service
npm run dev

# 终端 3: Content Service
cd services/content-service
npm run dev

# 终端 4: Config Service
cd services/config-service
npm run dev

# 终端 5: Media Service
cd services/media-service
npm run dev

# 终端 6: Monetization Service
cd services/monetization-service
npm run dev

# 终端 7: Admin Client
cd clients/admin-client
npm run dev

# 终端 8: Theme Client
cd clients/theme-client
npm run dev
```

### 方式 2: 使用 npm scripts（简化版）

```bash
# 在根目录运行
npm run dev:gateway    # 启动 Gateway
npm run dev:auth       # 启动 Auth Service
npm run dev:content    # 启动 Content Service
npm run dev:config     # 启动 Config Service
npm run dev:media      # 启动 Media Service
npm run dev:monetization # 启动 Monetization Service
npm run dev:admin      # 启动 Admin Client
npm run dev:theme      # 启动 Theme Client
```

## 步骤 7: 验证服务

打开浏览器访问：

- **GraphQL Playground**: http://localhost:4000/graphql
- **Admin Client**: http://localhost:3001
- **Theme Client**: http://localhost:3000
- **Adminer (数据库管理)**: http://localhost:8080

### 测试 GraphQL API

在 GraphQL Playground 中运行：

```graphql
query {
  __typename
}
```

如果返回 `{ "__typename": "Query" }`，说明 Gateway 正常运行。

## 常见问题

### 1. 端口被占用

如果端口被占用，修改 `.env` 文件中的端口配置：

```bash
GATEWAY_PORT=4000
AUTH_SERVICE_PORT=4001
CONTENT_SERVICE_PORT=4002
# ...
```

### 2. 数据库连接失败

确保 Docker 容器正在运行：

```bash
docker ps
```

应该看到 `inkflow-postgres`, `inkflow-redis`, `inkflow-minio` 等容器。

### 3. JWT 密钥警告

如果看到警告：
```
⚠️  Using default value for JWT_ACCESS_SECRET. Please change it in production!
```

请修改 `.env` 文件中的 JWT 密钥。

### 4. Prisma 迁移失败

删除并重新创建数据库：

```bash
npm run docker:down
npm run docker:up
# 等待 30 秒
# 重新运行迁移
```

## 下一步

- 查看 [API 文档](docs/API_DOCUMENTATION.md) 了解可用的 API
- 查看 [架构文档](docs/ARCHITECTURE.md) 了解系统设计
- 查看 [安全实现](docs/SECURITY_IMPLEMENTATION.md) 了解安全措施
- 查看 [数据库优化](docs/DATABASE_PERFORMANCE_OPTIMIZATION.md) 了解性能优化

## 开发技巧

### 查看日志

所有服务都使用结构化日志，日志会输出到控制台和文件：

```bash
# 查看服务日志
tail -f services/auth-service/logs/auth-service-combined.log
```

### 数据库管理

使用 Adminer 管理数据库：
1. 访问 http://localhost:8080
2. 系统: PostgreSQL
3. 服务器: postgres
4. 用户名: inkflow_user
5. 密码: inkflow_password
6. 数据库: auth_db (或其他数据库)

### 清理和重置

```bash
# 停止所有服务
npm run docker:down

# 删除所有数据（包括数据库）
docker-compose down -v

# 重新开始
npm run docker:up
# 重新运行迁移
```

## 获取帮助

如有问题，请：
1. 查看文档目录 `docs/`
2. 检查 GitHub Issues
3. 联系开发团队

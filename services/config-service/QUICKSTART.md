# Config Service - 快速启动指南

## 前置要求

- Node.js 18+
- PostgreSQL 数据库
- Redis 服务器

## 快速启动步骤

### 1. 安装依赖

```bash
cd services/config-service
npm install
```

### 2. 配置环境变量

创建 `.env` 文件：

```bash
cp .env.example .env
```

编辑 `.env` 文件，配置数据库连接：

```env
CONFIG_DATABASE_URL="postgresql://inkflow:inkflow123@localhost:5432/inkflow_config?schema=public"
REDIS_HOST=localhost
REDIS_PORT=6379
PORT=4005
```

### 3. 初始化数据库

生成 Prisma 客户端：

```bash
npm run db:generate
```

运行数据库迁移：

```bash
npm run db:migrate
```

播种初始数据：

```bash
npm run db:seed
```

### 4. 启动服务

开发模式：

```bash
npm run dev
```

服务将在 `http://localhost:4005/graphql` 启动。

## 测试 GraphQL API

访问 GraphQL Playground: `http://localhost:4005/graphql`

### 测试查询 1: 获取主题配置

```graphql
query {
  themeSettings(themeId: "puyu") {
    id
    themeId
    configJson {
      colors {
        primaryBackground
        accentColor
      }
      typography {
        fontStack
        baseFontSize
      }
      layout {
        contentMaxWidth
        sidebarEnabled
      }
    }
    homePageModules {
      type
      order
    }
    sidebarWidgets {
      type
      order
    }
  }
}
```

### 测试查询 2: 获取广告位

```graphql
query {
  adSlot(slotId: "header-banner") {
    id
    slotId
    name
    adCode
    isActive
  }
}
```

### 测试查询 3: 获取所有广告位

```graphql
query {
  adSlots {
    id
    slotId
    name
    isActive
  }
}
```

## 常见问题

### 数据库连接失败

确保 PostgreSQL 正在运行，并且连接字符串正确。

### Redis 连接失败

确保 Redis 正在运行。如果 Redis 不可用，服务仍然可以启动，但缓存功能将不可用。

### 端口冲突

如果端口 4005 被占用，可以在 `.env` 文件中修改 `PORT` 变量。

## 下一步

- 实现 `saveThemeSettings` Mutation（任务 6.2）
- 添加配置内容安全清理功能（任务 6.2）
- 实现广告位 CRUD 操作（任务 6.3）

## 相关文档

- [README.md](./README.md) - 完整文档
- [需求文档](../../.kiro/specs/inkflow-blog-system/requirements.md)
- [设计文档](../../.kiro/specs/inkflow-blog-system/design.md)

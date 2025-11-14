# Monetization Service 快速启动指南

## 前置条件

- Node.js 18+
- PostgreSQL 14+
- 已配置的微信支付/支付宝商户账号（可选，开发环境可使用模拟模式）

## 5 分钟快速启动

### 1. 安装依赖

```bash
cd services/monetization-service
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
```

最小配置（开发环境）：

```env
PORT=4005
MONETIZATION_DATABASE_URL="postgresql://inkflow:inkflow123@localhost:5432/inkflow_monetization?schema=public"
NODE_ENV="development"
```

### 3. 初始化数据库

```bash
# 生成 Prisma Client
npm run db:generate

# 运行迁移
npm run db:migrate

# 播种测试数据
npm run db:seed
```

### 4. 启动服务

```bash
npm run dev
```

服务启动后访问：`http://localhost:4005/graphql`

## 测试 GraphQL API

### 创建订单

```graphql
mutation CreateOrder {
  createOrder(input: {
    amount: 99.00
    paymentMethod: WECHAT_PAY
    tierId: "tier-1"
  }) {
    id
    userId
    amount
    status
    paymentUrl
    externalOrderId
    createdAt
  }
}
```

### 查询订单

```graphql
query GetOrder {
  order(id: "order-id-here") {
    id
    amount
    status
    paymentMethod
    createdAt
  }
}
```

### 查询用户订阅状态

```graphql
query GetSubscriptionStatus {
  subscriptionStatus(userId: "user-id-here") {
    userId
    isActive
    currentTier {
      id
      name
      level
    }
    expiresAt
  }
}
```

## 开发模式特性

- 🔄 热重载（nodemon）
- 🎮 GraphQL Playground
- 📝 自动生成 Schema
- 🧪 模拟支付网关（无需真实配置）

## 生产环境配置

### 微信支付

```env
WECHAT_APP_ID="wx1234567890abcdef"
WECHAT_MCH_ID="1234567890"
WECHAT_API_KEY="your-32-character-api-key-here"
WECHAT_CERT_PATH="./certs/wechat/apiclient_cert.pem"
WECHAT_KEY_PATH="./certs/wechat/apiclient_key.pem"
```

### 支付宝

```env
ALIPAY_APP_ID="2021001234567890"
ALIPAY_PRIVATE_KEY="MIIEvQIBADANBgkqhkiG9w0BAQE..."
ALIPAY_PUBLIC_KEY="MIIBIjANBgkqhkiG9w0BAQEFAA..."
```

## 常见问题

### 数据库连接失败

确保 PostgreSQL 正在运行：

```bash
# 使用 Docker Compose 启动
docker-compose up -d postgres
```

### 端口冲突

修改 `.env` 中的 `PORT` 配置。

### Prisma Client 未生成

```bash
npm run db:generate
```

## 下一步

- 查看 [README.md](./README.md) 了解完整功能
- 查看 [API 文档](./docs/API.md) 了解所有 GraphQL 操作
- 查看 [支付集成指南](./docs/PAYMENT_INTEGRATION.md) 了解支付流程

## 需要帮助？

- 查看项目根目录的 [GETTING_STARTED.md](../../GETTING_STARTED.md)
- 查看 [CONTRIBUTING.md](../../CONTRIBUTING.md) 了解开发规范

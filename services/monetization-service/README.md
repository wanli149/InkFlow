# Monetization Service - 付费订阅服务

墨流 InkFlow 系统的付费订阅微服务，负责处理订单管理、支付集成、会员订阅和权限校验。

## 功能特性

- ✅ 订单创建和管理
- ✅ 微信支付集成
- ✅ 支付宝集成
- ✅ 支付回调处理
- ✅ 订单状态管理
- ✅ 会员订阅管理
- ✅ 用户权限校验
- ✅ 交易记录追踪

## 技术栈

- **框架**: NestJS + GraphQL Federation
- **数据库**: PostgreSQL + Prisma ORM
- **支付网关**: 微信支付 + 支付宝

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并配置：

```bash
cp .env.example .env
```

关键配置项：
- `MONETIZATION_DATABASE_URL`: 数据库连接字符串
- `WECHAT_APP_ID`, `WECHAT_MCH_ID`, `WECHAT_API_KEY`: 微信支付配置
- `ALIPAY_APP_ID`, `ALIPAY_PRIVATE_KEY`: 支付宝配置

### 3. 初始化数据库

```bash
# 生成 Prisma Client
npm run db:generate

# 运行数据库迁移
npm run db:migrate

# 播种测试数据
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

服务将在 `http://localhost:4005/graphql` 启动。

## 数据模型

### Order（订单）

```prisma
model Order {
  id                String        @id @default(uuid())
  userId            String
  amount            Decimal
  status            OrderStatus   @default(PENDING)
  paymentMethod     PaymentMethod
  paymentUrl        String?
  externalOrderId   String?       @unique
  tierId            String?
  metadata          Json?
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt
  transactions      Transaction[]
}
```

### Transaction（交易记录）

```prisma
model Transaction {
  id                      String   @id @default(uuid())
  orderId                 String
  externalTransactionId   String?  @unique
  paymentGateway          String
  gatewayResponse         Json?
  amount                  Decimal
  processedAt             DateTime @default(now())
  order                   Order    @relation(...)
}
```

## 订单状态流转

```
PENDING (待支付)
  ├─> PAID (已支付)
  │     └─> REFUNDED (已退款)
  ├─> CANCELLED (已取消)
  └─> EXPIRED (已过期)
```

## 支付流程

### 1. 创建订单

```graphql
mutation {
  createOrder(input: {
    amount: 99.00
    paymentMethod: WECHAT_PAY
    tierId: "tier-1"
  }) {
    id
    paymentUrl
    externalOrderId
    status
  }
}
```

### 2. 用户支付

客户端使用 `paymentUrl` 或 `qrCodeUrl` 引导用户完成支付。

### 3. 支付回调

支付网关异步通知服务端支付结果：

```
POST /payment/callback/wechat
POST /payment/callback/alipay
```

### 4. 订单完成

服务端验证签名后更新订单状态并激活用户权益。

## 支付网关集成

### 微信支付

配置项：
- `WECHAT_APP_ID`: 微信公众号/小程序 AppID
- `WECHAT_MCH_ID`: 微信商户号
- `WECHAT_API_KEY`: API 密钥
- 证书文件：`apiclient_cert.pem` 和 `apiclient_key.pem`

### 支付宝

配置项：
- `ALIPAY_APP_ID`: 支付宝应用 ID
- `ALIPAY_PRIVATE_KEY`: 应用私钥
- `ALIPAY_PUBLIC_KEY`: 支付宝公钥

## 安全考虑

1. **签名验证**: 所有支付回调必须验证签名
2. **幂等性**: 支付回调处理支持幂等性，防止重复处理
3. **原子性**: 订单状态和用户权益更新使用数据库事务
4. **金额验证**: 服务端验证支付金额，防止篡改
5. **HTTPS**: 生产环境必须使用 HTTPS

## GraphQL Schema

详见 `schema.graphql` 文件（自动生成）。

## 开发指南

### 添加新的支付方式

1. 在 `PaymentMethod` 枚举中添加新类型
2. 在 `PaymentGatewayService` 中实现对应方法
3. 添加回调处理逻辑

### 订单状态扩展

在 `OrderStateService` 中修改状态转换规则。

## 测试

```bash
# 运行测试
npm test

# 测试覆盖率
npm run test:cov
```

## 相关文档

- [支付宝开放平台文档](https://opendocs.alipay.com/)
- [微信支付开发文档](https://pay.weixin.qq.com/wiki/doc/api/index.html)
- [Prisma 文档](https://www.prisma.io/docs/)
- [NestJS 文档](https://docs.nestjs.com/)

## 许可证

MIT

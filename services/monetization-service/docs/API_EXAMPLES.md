# Monetization Service API 使用示例

## GraphQL API 端点

```
http://localhost:4005/graphql
```

## 订单管理

### 1. 创建普通订单

```graphql
mutation CreateOrder {
  createOrder(input: {
    amount: 99.00
    paymentMethod: WECHAT_PAY
    metadata: {
      productName: "高级会员月卡"
      description: "享受全站内容访问权限"
    }
  }) {
    id
    userId
    amount
    status
    paymentMethod
    paymentUrl
    externalOrderId
    createdAt
  }
}
```

**响应示例：**

```json
{
  "data": {
    "createOrder": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "userId": "user-123",
      "amount": 99.00,
      "status": "PENDING",
      "paymentMethod": "WECHAT_PAY",
      "paymentUrl": "weixin://wxpay/bizpayurl?pr=WX1234567890",
      "externalOrderId": "WX1234567890abcdef",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

### 2. 创建订阅订单

```graphql
mutation CreateSubscription {
  createSubscription(input: {
    tierId: "tier-2"
    paymentMethod: ALIPAY
  }) {
    id
    amount
    paymentUrl
    status
    tierId
  }
}
```

### 3. 查询订单详情

```graphql
query GetOrder {
  order(id: "550e8400-e29b-41d4-a716-446655440000") {
    id
    userId
    amount
    status
    paymentMethod
    paymentUrl
    externalOrderId
    tierId
    metadata
    createdAt
    updatedAt
  }
}
```

### 4. 查询我的订单列表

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
    tierId
    createdAt
  }
}
```

### 5. 查询订单统计

```graphql
query MyOrderStats {
  myOrderStats {
    total
    paid
    pending
    totalAmount
  }
}
```

**响应示例：**

```json
{
  "data": {
    "myOrderStats": {
      "total": 15,
      "paid": 12,
      "pending": 3,
      "totalAmount": 1188.00
    }
  }
}
```

### 6. 取消订单

```graphql
mutation CancelOrder {
  cancelOrder(orderId: "550e8400-e29b-41d4-a716-446655440000") {
    id
    status
    updatedAt
  }
}
```

## 订阅管理

### 1. 查询用户订阅状态

```graphql
query GetSubscriptionStatus {
  subscriptionStatus(userId: "user-123") {
    userId
    isActive
    currentTier {
      id
      name
      level
      price
      features
    }
    expiresAt
  }
}
```

**响应示例：**

```json
{
  "data": {
    "subscriptionStatus": {
      "userId": "user-123",
      "isActive": true,
      "currentTier": {
        "id": "tier-2",
        "name": "高级会员",
        "level": 2,
        "price": 99.00,
        "features": ["全站内容访问", "无广告", "优先客服"]
      },
      "expiresAt": "2024-02-01T00:00:00.000Z"
    }
  }
}
```

### 2. 查询当前用户订阅状态（不传 userId）

```graphql
query MySubscription {
  subscriptionStatus {
    userId
    isActive
    currentTier {
      id
      name
    }
    expiresAt
  }
}
```

## 权限校验

### 1. 检查内容访问权限

```graphql
query CheckContentAccess {
  checkContentAccess(
    userId: "user-123"
    requiredAccessLevel: "TIER_2"
  ) {
    hasAccess
    reason
    requiredTier
  }
}
```

**响应示例（有权限）：**

```json
{
  "data": {
    "checkContentAccess": {
      "hasAccess": true,
      "reason": null,
      "requiredTier": null
    }
  }
}
```

**响应示例（无权限）：**

```json
{
  "data": {
    "checkContentAccess": {
      "hasAccess": false,
      "reason": "会员等级不足",
      "requiredTier": "TIER_2"
    }
  }
}
```

### 2. 获取用户最高访问等级

```graphql
query GetUserMaxAccessLevel {
  getUserMaxAccessLevel(userId: "user-123")
}
```

**响应示例：**

```json
{
  "data": {
    "getUserMaxAccessLevel": "TIER_2"
  }
}
```

## 支付回调（HTTP REST API）

### 微信支付回调

```bash
POST http://localhost:4005/payment/callback/wechat
Content-Type: application/json

{
  "return_code": "SUCCESS",
  "result_code": "SUCCESS",
  "out_trade_no": "WX1234567890abcdef",
  "transaction_id": "4200001234567890",
  "total_fee": 9900,
  "sign": "A1B2C3D4E5F6..."
}
```

**成功响应：**

```json
{
  "return_code": "SUCCESS",
  "return_msg": "OK"
}
```

### 支付宝回调

```bash
POST http://localhost:4005/payment/callback/alipay
Content-Type: application/x-www-form-urlencoded

out_trade_no=ALI1234567890abcdef&trade_no=2024010122001234567890&total_amount=99.00&trade_status=TRADE_SUCCESS&sign=A1B2C3D4E5F6...
```

**成功响应：**

```
success
```

## 枚举类型

### OrderStatus（订单状态）

```graphql
enum OrderStatus {
  PENDING   # 待支付
  PAID      # 已支付
  CANCELLED # 已取消
  REFUNDED  # 已退款
  EXPIRED   # 已过期
}
```

### PaymentMethod（支付方式）

```graphql
enum PaymentMethod {
  WECHAT_PAY # 微信支付
  ALIPAY     # 支付宝
}
```

### AccessLevel（访问等级）

```
PUBLIC  # 公开内容
PAID    # 付费内容（任何会员）
TIER_1  # 一级会员内容
TIER_2  # 二级会员内容
TIER_3  # 三级会员内容
```

## 错误处理

### 未登录错误

```json
{
  "errors": [
    {
      "message": "用户未登录",
      "extensions": {
        "code": "UNAUTHORIZED"
      }
    }
  ]
}
```

### 订单不存在

```json
{
  "errors": [
    {
      "message": "订单不存在: 550e8400-e29b-41d4-a716-446655440000",
      "extensions": {
        "code": "NOT_FOUND"
      }
    }
  ]
}
```

### 订单状态转换错误

```json
{
  "errors": [
    {
      "message": "订单状态不能从 PAID 转换为 CANCELLED",
      "extensions": {
        "code": "BAD_REQUEST"
      }
    }
  ]
}
```

## 使用场景示例

### 场景 1：用户购买会员

1. 前端调用 `createSubscription` 创建订阅订单
2. 获取 `paymentUrl` 引导用户支付
3. 用户完成支付后，支付网关回调服务端
4. 服务端验证签名并更新订单状态
5. 激活用户订阅权益
6. 前端轮询 `order` 查询订单状态，或通过 WebSocket 接收通知

### 场景 2：Content Service 检查权限

```graphql
# Content Service 在返回文章内容前调用
query CheckAccess {
  checkContentAccess(
    userId: $currentUserId
    requiredAccessLevel: $post.accessLevel
  ) {
    hasAccess
    reason
  }
}
```

如果 `hasAccess` 为 `false`，返回付费墙提示。

### 场景 3：定时检查订阅到期

```typescript
// 使用 Cron Job 每天执行
@Cron('0 0 * * *') // 每天凌晨
async checkExpiringSubscriptions() {
  await this.subscriptionReminderService.checkAndSendExpiryReminders();
}
```

## 测试工具

### GraphQL Playground

访问 `http://localhost:4005/graphql` 使用内置的 GraphQL Playground。

### cURL 测试支付回调

```bash
# 测试微信支付回调
curl -X POST http://localhost:4005/payment/callback/wechat \
  -H "Content-Type: application/json" \
  -d '{
    "return_code": "SUCCESS",
    "result_code": "SUCCESS",
    "out_trade_no": "WX1234567890",
    "transaction_id": "4200001234567890",
    "total_fee": 9900,
    "sign": "test_signature"
  }'
```

## 注意事项

1. **认证要求**：大部分 Mutation 和 Query 需要用户登录，通过 Gateway 注入的 Context 获取用户信息。

2. **金额单位**：所有金额使用元（CNY），保留两位小数。

3. **时间格式**：使用 ISO 8601 格式（`2024-01-01T00:00:00.000Z`）。

4. **幂等性**：支付回调处理支持幂等性，重复回调不会重复处理。

5. **事务保证**：订单状态和用户权益更新使用数据库事务，确保原子性。

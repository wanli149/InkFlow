# 简单 API 测试指南

## 前提条件

1. 所有服务正在运行
2. 有一个测试用户账号

## 测试步骤

### 1. 测试服务健康检查

```bash
# Auth Service
curl -X POST http://localhost:4001/graphql -H "Content-Type: application/json" -d "{\"query\":\"{ __typename }\"}"

# Monetization Service
curl -X POST http://localhost:4005/graphql -H "Content-Type: application/json" -d "{\"query\":\"{ __typename }\"}"

# Content Service
curl -X POST http://localhost:4002/graphql -H "Content-Type: application/json" -d "{\"query\":\"{ __typename }\"}"

# Config Service
curl -X POST http://localhost:4004/graphql -H "Content-Type: application/json" -d "{\"query\":\"{ __typename }\"}"
```

### 2. 用户登录（获取 Token）

```bash
curl -X POST http://localhost:4001/graphql \
  -H "Content-Type: application/json" \
  -d "{\"query\":\"mutation { login(email: \\\"test@example.com\\\", password: \\\"password123\\\") { accessToken user { id email } } }\"}"
```

保存返回的 `accessToken`，后续请求需要使用。

### 3. 测试签到

```bash
curl -X POST http://localhost:4001/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d "{\"query\":\"mutation { signIn { success pointsEarned consecutiveDays totalPoints message } }\"}"
```

### 4. 查询用户积分

```bash
curl -X POST http://localhost:4001/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d "{\"query\":\"query { myPoints { points totalPoints lastSignInAt consecutiveSignIns } }\"}"
```

### 5. 查询积分交易历史

```bash
curl -X POST http://localhost:4005/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d "{\"query\":\"query { userPointsTransactions(userId: \\\"USER_ID_HERE\\\", limit: 5) { transactions { id type amount balance reason createdAt } total } }\"}"
```

### 6. 查询邀请信息

```bash
curl -X POST http://localhost:4001/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d "{\"query\":\"query { myInviteInfo { inviteCode inviteUrl totalInvites registeredCount paidCount totalRewards } }\"}"
```

### 7. 查询积分套餐

```bash
curl -X POST http://localhost:4005/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d "{\"query\":\"query { pointsPackages { id name points price bonus isActive } }\"}"
```

## 使用 GraphQL Playground

更简单的方法是直接在浏览器中打开 GraphQL Playground：

- Auth Service: http://localhost:4001/graphql
- Monetization Service: http://localhost:4005/graphql
- Content Service: http://localhost:4002/graphql
- Config Service: http://localhost:4004/graphql

在 Playground 中：
1. 在左侧输入 GraphQL 查询
2. 在底部的 HTTP HEADERS 中添加：
   ```json
   {
     "Authorization": "Bearer YOUR_TOKEN_HERE"
   }
   ```
3. 点击播放按钮执行查询

## 预期结果

所有查询应该返回正确的数据，没有错误。如果有错误，检查：
1. Token 是否正确
2. 用户是否有权限
3. 服务是否正常运行
4. 数据库中是否有必要的数据

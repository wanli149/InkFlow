# 积分流转逻辑测试

## 测试目标
验证积分系统的完整流程：签到 → 记录交易 → 查询历史

## 测试环境
- Auth Service: http://localhost:4001/graphql
- Monetization Service: http://localhost:4005/graphql

## 测试步骤

### 1. 用户签到（Auth Service）

**GraphQL Mutation:**
```graphql
mutation SignIn {
  signIn {
    success
    pointsEarned
    consecutiveDays
    totalPoints
    message
  }
}
```

**预期结果:**
- `success`: true
- `pointsEarned`: 1-10（根据连续签到天数）
- `consecutiveDays`: 当前连续签到天数
- `totalPoints`: 用户总积分
- `message`: 签到成功消息

### 2. 查询用户积分（Auth Service）

**GraphQL Query:**
```graphql
query MyPoints {
  myPoints {
    points
    totalPoints
    lastSignInAt
    consecutiveSignIns
  }
}
```

**预期结果:**
- `points`: 当前可用积分
- `totalPoints`: 累计获得积分
- `lastSignInAt`: 最后签到时间
- `consecutiveSignIns`: 连续签到天数

### 3. 查询积分交易历史（Monetization Service）

**GraphQL Query:**
```graphql
query PointsHistory($userId: ID!) {
  userPointsTransactions(userId: $userId, limit: 10) {
    transactions {
      id
      userId
      type
      amount
      balance
      reason
      createdAt
    }
    total
  }
}
```

**预期结果:**
- 应该能看到刚才签到产生的积分交易记录
- `type`: "SIGN_IN"
- `amount`: 正数（增加的积分）
- `balance`: 交易后的余额
- `reason`: "每日签到奖励"

### 4. 邀请好友注册（Auth Service）

**GraphQL Mutation:**
```graphql
mutation UseInviteCode($code: String!) {
  useInviteCode(code: $code) {
    success
    message
    inviterReward
    inviteeReward
  }
}
```

**预期结果:**
- `success`: true
- `inviterReward`: 邀请人获得的积分
- `inviteeReward`: 被邀请人获得的积分

### 5. 查询邀请记录（Auth Service）

**GraphQL Query:**
```graphql
query MyInvites {
  myInviteInfo {
    inviteCode
    inviteUrl
    totalInvites
    registeredCount
    paidCount
    totalRewards
  }
}
```

### 6. 使用积分购买资源（Content Service）

**GraphQL Mutation:**
```graphql
mutation PurchaseResourceWithPoints($resourceId: ID!) {
  purchaseResourceWithPoints(resourceId: $resourceId) {
    success
    message
    accessRecord {
      id
      resourceId
      accessType
      pointsUsed
    }
  }
}
```

**预期结果:**
- `success`: true
- `pointsUsed`: 消耗的积分数量
- 用户积分应该相应减少

### 7. 再次查询积分历史

**预期结果:**
- 应该能看到两条记录：
  1. SIGN_IN - 签到获得积分
  2. RESOURCE_USE - 使用积分购买资源

## 测试脚本

可以使用以下工具进行测试：
1. GraphQL Playground: http://localhost:4001/graphql
2. Postman
3. curl 命令

## 注意事项

1. 需要先登录获取 JWT token
2. 在请求头中添加 Authorization: Bearer <token>
3. 签到每天只能一次
4. 积分交易记录应该实时同步

## 成功标准

- ✅ 签到成功并获得积分
- ✅ 积分正确记录到用户账户
- ✅ 积分交易历史正确记录
- ✅ 邀请奖励正确发放
- ✅ 积分消耗正确扣除
- ✅ 所有 API 响应时间 < 500ms
- ✅ 无错误日志

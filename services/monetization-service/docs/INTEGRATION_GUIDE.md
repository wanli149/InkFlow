# Monetization Service 集成指南

本文档说明如何将 Monetization Service 与其他微服务集成。

## 与 Gateway 集成

### 1. 添加 Subgraph 配置

在 Gateway 的 `supergraphConfig` 中添加 Monetization Service：

```typescript
// services/gateway/src/index.ts
const supergraphConfig = {
  subgraphs: [
    // ... 其他 subgraphs
    {
      name: 'monetization',
      url: process.env.MONETIZATION_SERVICE_URL || 'http://localhost:4005/graphql',
    },
  ],
};
```

### 2. 环境变量配置

```env
MONETIZATION_SERVICE_URL=http://localhost:4005/graphql
```

## 与 Content Service 集成

Content Service 需要调用 Monetization Service 检查用户对付费内容的访问权限。

### 1. 在 Post Resolver 中检查权限

```typescript
// services/content-service/src/post/post.resolver.ts
import { Context } from '@nestjs/graphql';

@Resolver(() => Post)
export class PostResolver {
  @Query(() => Post)
  async post(
    @Args('id') id: string,
    @Context() context: any,
  ): Promise<Post> {
    const post = await this.postService.findById(id);
    const userId = context.req?.user?.userId;

    // 如果是付费内容，检查权限
    if (post.accessLevel !== 'PUBLIC') {
      const hasAccess = await this.checkAccess(userId, post.accessLevel);
      
      if (!hasAccess) {
        // 返回部分内容或付费墙提示
        return {
          ...post,
          content: post.excerpt || '此内容需要订阅会员才能查看',
          isLocked: true,
        };
      }
    }

    return post;
  }

  private async checkAccess(userId: string | null, requiredLevel: string): Promise<boolean> {
    // 通过 GraphQL Federation 调用 Monetization Service
    // 实际实现需要使用 GraphQL Client
    // 这里是示例代码
    return true; // 占位
  }
}
```

### 2. 使用 GraphQL Client 调用

安装依赖：

```bash
npm install @apollo/client graphql
```

创建 GraphQL Client：

```typescript
// services/content-service/src/monetization/monetization-client.service.ts
import { Injectable } from '@nestjs/common';
import { ApolloClient, InMemoryCache, gql } from '@apollo/client';

@Injectable()
export class MonetizationClientService {
  private client: ApolloClient<any>;

  constructor() {
    this.client = new ApolloClient({
      uri: process.env.MONETIZATION_SERVICE_URL || 'http://localhost:4005/graphql',
      cache: new InMemoryCache(),
    });
  }

  async checkContentAccess(userId: string | null, requiredAccessLevel: string) {
    const { data } = await this.client.query({
      query: gql`
        query CheckContentAccess($userId: String, $requiredAccessLevel: String!) {
          checkContentAccess(userId: $userId, requiredAccessLevel: $requiredAccessLevel) {
            hasAccess
            reason
            requiredTier
          }
        }
      `,
      variables: { userId, requiredAccessLevel },
    });

    return data.checkContentAccess;
  }
}
```

## 与 Auth Service 集成

Monetization Service 需要引用 Auth Service 的 `MembershipTier` 实体。

### 1. Federation 引用配置

在 Monetization Service 中已经定义了引用：

```typescript
// services/monetization-service/src/subscription/entities/subscription-status.entity.ts
@ObjectType()
@Directive('@extends')
@Directive('@key(fields: "id")')
export class MembershipTier {
  @Field()
  @Directive('@external')
  id: string;
}
```

### 2. Auth Service 提供 Reference Resolver

```typescript
// services/auth-service/src/membership/membership.resolver.ts
@Resolver(() => MembershipTier)
export class MembershipResolver {
  // ... 其他 resolvers

  @ResolveReference()
  async resolveReference(reference: { __typename: string; id: string }) {
    return this.membershipService.findById(reference.id);
  }
}
```

## 与 Theme Client 集成

### 1. 创建订单

```typescript
// clients/theme-client/composables/usePayment.ts
export const usePayment = () => {
  const createSubscription = async (tierId: string, paymentMethod: string) => {
    const { data } = await useMutation(gql`
      mutation CreateSubscription($input: CreateSubscriptionInput!) {
        createSubscription(input: $input) {
          id
          paymentUrl
          externalOrderId
          amount
        }
      }
    `, {
      variables: {
        input: { tierId, paymentMethod }
      }
    });

    // 引导用户到支付页面
    if (data.createSubscription.paymentUrl) {
      window.location.href = data.createSubscription.paymentUrl;
    }

    return data.createSubscription;
  };

  return { createSubscription };
};
```

### 2. 查询订阅状态

```typescript
// clients/theme-client/composables/useSubscription.ts
export const useSubscription = () => {
  const { data, loading } = useQuery(gql`
    query GetSubscriptionStatus {
      subscriptionStatus {
        userId
        isActive
        currentTier {
          id
          name
          level
          price
        }
        expiresAt
      }
    }
  `);

  const isSubscribed = computed(() => data.value?.subscriptionStatus?.isActive);

  return { subscriptionStatus: data, isSubscribed, loading };
};
```

### 3. 付费墙组件

```vue
<!-- clients/theme-client/components/Paywall.vue -->
<template>
  <div v-if="!hasAccess" class="paywall">
    <div class="paywall-content">
      <h3>此内容需要订阅会员</h3>
      <p>{{ reason }}</p>
      <button @click="goToSubscribe">立即订阅</button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  requiredTier: string;
  reason: string;
}>();

const hasAccess = ref(false);

const goToSubscribe = () => {
  navigateTo('/subscription');
};
</script>
```

## 支付回调配置

### 1. 微信支付回调 URL

在微信支付商户平台配置：

```
https://your-domain.com/payment/callback/wechat
```

### 2. 支付宝回调 URL

在支付宝开放平台配置：

```
https://your-domain.com/payment/callback/alipay
```

### 3. Nginx 配置（如果使用）

```nginx
location /payment/callback {
    proxy_pass http://localhost:4005;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}
```

## 定时任务配置

### 1. 安装依赖

```bash
npm install @nestjs/schedule
```

### 2. 配置 Cron Job

```typescript
// services/monetization-service/src/app.module.ts
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    // ... 其他模块
  ],
})
export class AppModule {}
```

### 3. 创建定时任务

```typescript
// services/monetization-service/src/subscription/subscription-cron.service.ts
import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SubscriptionReminderService } from './subscription-reminder.service';

@Injectable()
export class SubscriptionCronService {
  constructor(
    private readonly reminderService: SubscriptionReminderService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async checkExpiringSubscriptions() {
    await this.reminderService.checkAndSendExpiryReminders();
  }
}
```

## 数据库迁移

### 1. 初始化数据库

```bash
cd services/monetization-service
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 2. 生产环境迁移

```bash
# 使用生产数据库 URL
DATABASE_URL="postgresql://..." npm run db:migrate
```

## 监控和日志

### 1. 订单状态监控

建议监控以下指标：
- 待支付订单数量
- 支付成功率
- 平均支付时间
- 订单金额统计

### 2. 支付回调监控

- 回调接收成功率
- 签名验证失败次数
- 处理失败的订单

### 3. 日志级别

```env
LOG_LEVEL=info  # 生产环境
LOG_LEVEL=debug # 开发环境
```

## 安全建议

1. **HTTPS**: 生产环境必须使用 HTTPS
2. **签名验证**: 严格验证支付回调签名
3. **金额验证**: 服务端验证订单金额
4. **幂等性**: 支付回调处理支持幂等性
5. **事务**: 使用数据库事务确保数据一致性
6. **限流**: 对支付回调接口进行限流保护

## 故障排查

### 订单创建失败

1. 检查数据库连接
2. 检查支付网关配置
3. 查看服务日志

### 支付回调未收到

1. 检查回调 URL 配置
2. 检查网络连通性
3. 查看支付网关日志

### 订阅状态不正确

1. 检查订单状态
2. 检查与 Auth Service 的集成
3. 查看数据库订阅记录

## 测试建议

### 单元测试

```bash
npm test
```

### 集成测试

使用支付网关的沙箱环境进行测试。

### E2E 测试

完整测试购买流程：
1. 创建订单
2. 模拟支付
3. 接收回调
4. 验证订阅状态

## 相关文档

- [API 使用示例](./API_EXAMPLES.md)
- [任务完成总结](./TASK_7_COMPLETION.md)
- [快速启动指南](../QUICKSTART.md)
- [README](../README.md)

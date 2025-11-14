# 数据库性能优化指南

本文档描述了墨流 InkFlow 系统的数据库性能优化策略，包括索引优化、连接池管理、查询优化和读写分离配置。

## 概述

数据库性能优化的核心策略：
1. **索引优化** - 为常用查询添加合适的索引
2. **DataLoader 模式** - 解决 GraphQL N+1 查询问题
3. **连接池管理** - 优化数据库连接使用
4. **读写分离** - 分散数据库负载
5. **查询优化** - 优化慢查询和复杂查询

## 1. 索引优化

### 已添加的索引

#### Content Service 索引

```sql
-- 单列索引
posts_author_id_idx          -- 按作者查询
posts_category_id_idx        -- 按分类查询
posts_status_idx             -- 按状态过滤
posts_created_at_idx         -- 按时间排序
posts_access_level_idx       -- 按访问级别过滤

-- 复合索引
posts_status_created_at_idx  -- 已发布文章按时间排序
posts_category_status_idx    -- 分类下的已发布文章
posts_author_status_idx      -- 作者的已发布文章

-- 全文搜索索引
posts_title_search_idx       -- 标题全文搜索
posts_content_search_idx     -- 内容全文搜索
```

#### Auth Service 索引

```sql
-- 用户索引
users_email_idx              -- 邮箱登录
users_username_idx           -- 用户名查询
users_role_idx               -- 角色过滤

-- 订阅索引
user_subscriptions_user_active_idx  -- 用户活跃订阅查询
```

#### Monetization Service 索引

```sql
-- 订单索引
orders_user_status_idx       -- 用户订单状态查询
orders_status_created_at_idx -- 订单列表查询
```

### 索引使用建议

#### 何时添加索引

✅ **应该添加索引的情况**：
- WHERE 子句中频繁使用的列
- JOIN 操作中的关联列
- ORDER BY 排序的列
- GROUP BY 分组的列
- 外键列

❌ **不应该添加索引的情况**：
- 表数据量很小（< 1000 行）
- 列的值重复率很高（如布尔值）
- 频繁更新的列
- 很少在查询中使用的列

#### 索引维护

```sql
-- 查看索引使用情况
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan as index_scans,
  idx_tup_read as tuples_read,
  idx_tup_fetch as tuples_fetched
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;

-- 查找未使用的索引
SELECT 
  schemaname,
  tablename,
  indexname
FROM pg_stat_user_indexes
WHERE idx_scan = 0
  AND indexname NOT LIKE '%_pkey';

-- 重建索引
REINDEX INDEX CONCURRENTLY posts_created_at_idx;
```

## 2. DataLoader 实现

### 什么是 DataLoader

DataLoader 是一个批处理和缓存工具，用于解决 GraphQL 的 N+1 查询问题。

#### 问题示例

```graphql
query {
  posts {
    id
    title
    author {  # 每个 post 都会触发一次数据库查询
      id
      name
    }
  }
}
```

如果有 100 篇文章，会产生 101 次数据库查询（1 次查询文章 + 100 次查询作者）。

#### DataLoader 解决方案

```typescript
// services/content-service/src/post/post.resolver.ts
import { PostDataLoader } from './dataloader/post.dataloader';

@Resolver(() => Post)
export class PostResolver {
  constructor(
    private readonly postService: PostService,
    private readonly postDataLoader: PostDataLoader,
  ) {}

  @ResolveField(() => User)
  async author(@Parent() post: Post, @Context() context: any) {
    // 使用 DataLoader 批量加载作者
    return context.loaders.userLoader.load(post.authorId);
  }
}
```

### DataLoader 配置

#### 在 GraphQL Context 中注入 DataLoader

```typescript
// services/content-service/src/app.module.ts
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { PostDataLoader } from './post/dataloader/post.dataloader';

@Module({
  imports: [
    GraphQLModule.forRoot({
      driver: ApolloFederationDriver,
      autoSchemaFile: { federation: 2 },
      context: ({ req }: { req: any }) => {
        // 为每个请求创建新的 DataLoader 实例
        return {
          req,
          loaders: {
            postLoader: new PostDataLoader(prismaService),
            userLoader: new UserDataLoader(prismaService),
          },
        };
      },
    }),
  ],
})
export class AppModule {}
```

### DataLoader 最佳实践

1. **每个请求创建新实例** - 避免缓存跨请求数据
2. **批量大小限制** - 默认 100，可根据需要调整
3. **错误处理** - 单个失败不影响整批
4. **缓存策略** - 请求内缓存，避免重复查询

## 3. 连接池配置

### Prisma 连接池配置

```typescript
// services/content-service/src/prisma/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      datasources: {
        db: {
          url: process.env['DATABASE_URL'],
        },
      },
      log: process.env['NODE_ENV'] === 'development' 
        ? ['query', 'error', 'warn'] 
        : ['error'],
    });
  }

  async onModuleInit() {
    await this.$connect();
    console.log('✅ Database connected');
  }

  async onModuleDestroy() {
    await this.$disconnect();
    console.log('👋 Database disconnected');
  }
}
```

### 连接池参数配置

在 `DATABASE_URL` 中配置连接池参数：

```bash
# .env
DATABASE_URL="postgresql://user:password@localhost:5432/inkflow?schema=public&connection_limit=20&pool_timeout=20"
```

#### 连接池参数说明

| 参数 | 说明 | 推荐值 |
|-----|------|--------|
| `connection_limit` | 最大连接数 | 生产: 20-50, 开发: 5-10 |
| `pool_timeout` | 获取连接超时（秒） | 20 |
| `connect_timeout` | 连接超时（秒） | 10 |

#### 计算连接池大小

```
连接池大小 = ((核心数 * 2) + 有效磁盘数)

例如：
- 4 核 CPU + 1 个 SSD = (4 * 2) + 1 = 9 个连接
- 8 核 CPU + 2 个 SSD = (8 * 2) + 2 = 18 个连接
```

### 监控连接池

```typescript
// 监控连接池状态
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 获取连接池指标
prisma.$on('query', (e) => {
  console.log('Query: ' + e.query);
  console.log('Duration: ' + e.duration + 'ms');
});

// 定期检查连接数
setInterval(async () => {
  const result = await prisma.$queryRaw`
    SELECT count(*) as connection_count 
    FROM pg_stat_activity 
    WHERE datname = current_database();
  `;
  console.log('Active connections:', result);
}, 60000); // 每分钟检查一次
```

## 4. 读写分离配置

### 主从架构

```
┌─────────────┐
│   Gateway   │
└──────┬──────┘
       │
       ├─────────────┬─────────────┐
       │             │             │
┌──────▼──────┐ ┌───▼────┐ ┌─────▼─────┐
│   Service   │ │Service │ │  Service  │
└──────┬──────┘ └───┬────┘ └─────┬─────┘
       │            │            │
       ├────────────┴────────────┘
       │
┌──────▼──────────────────────────┐
│  PostgreSQL Master (Write)      │
└──────┬──────────────────────────┘
       │ Replication
       ├──────────┬──────────┐
┌──────▼──────┐ ┌─▼────────┐ │
│ Replica 1   │ │Replica 2 │ │
│   (Read)    │ │  (Read)  │ │
└─────────────┘ └──────────┘ │
```

### Prisma 读写分离配置

```typescript
// services/content-service/src/prisma/prisma.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService {
  // 主库 - 用于写操作
  private masterClient: PrismaClient;
  
  // 从库 - 用于读操作
  private replicaClient: PrismaClient;

  constructor() {
    this.masterClient = new PrismaClient({
      datasources: {
        db: {
          url: process.env['DATABASE_MASTER_URL'],
        },
      },
    });

    this.replicaClient = new PrismaClient({
      datasources: {
        db: {
          url: process.env['DATABASE_REPLICA_URL'],
        },
      },
    });
  }

  // 获取写客户端
  get write(): PrismaClient {
    return this.masterClient;
  }

  // 获取读客户端
  get read(): PrismaClient {
    return this.replicaClient;
  }

  // 默认使用读库
  get client(): PrismaClient {
    return this.replicaClient;
  }
}
```

### 使用读写分离

```typescript
// services/content-service/src/post/post.service.ts
@Injectable()
export class PostService {
  constructor(private readonly prisma: PrismaService) {}

  // 读操作 - 使用从库
  async findAll(filter: PostFilter): Promise<Post[]> {
    return this.prisma.read.post.findMany({
      where: filter,
      include: {
        category: true,
        tags: true,
      },
    });
  }

  // 写操作 - 使用主库
  async create(input: CreatePostInput): Promise<Post> {
    return this.prisma.write.post.create({
      data: input,
    });
  }

  // 更新操作 - 使用主库
  async update(id: string, input: UpdatePostInput): Promise<Post> {
    return this.prisma.write.post.update({
      where: { id },
      data: input,
    });
  }
}
```

### 环境变量配置

```bash
# .env
# 主库（写）
DATABASE_MASTER_URL="postgresql://user:password@master.db.example.com:5432/inkflow?connection_limit=20"

# 从库（读）- 可以配置多个，使用负载均衡
DATABASE_REPLICA_URL="postgresql://user:password@replica.db.example.com:5432/inkflow?connection_limit=50"
```

## 5. 查询优化

### 使用 EXPLAIN 分析查询

```sql
-- 分析查询计划
EXPLAIN ANALYZE
SELECT p.*, c.name as category_name
FROM posts p
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.status = 'PUBLISHED'
  AND p.created_at > NOW() - INTERVAL '30 days'
ORDER BY p.created_at DESC
LIMIT 10;
```

### 常见查询优化技巧

#### 1. 避免 SELECT *

❌ **不好的做法**：
```typescript
const posts = await prisma.post.findMany();
```

✅ **好的做法**：
```typescript
const posts = await prisma.post.findMany({
  select: {
    id: true,
    title: true,
    excerpt: true,
    createdAt: true,
  },
});
```

#### 2. 使用分页

❌ **不好的做法**：
```typescript
const posts = await prisma.post.findMany({
  where: { status: 'PUBLISHED' },
});
```

✅ **好的做法**：
```typescript
const posts = await prisma.post.findMany({
  where: { status: 'PUBLISHED' },
  take: 20,
  skip: (page - 1) * 20,
});
```

#### 3. 优化关联查询

❌ **不好的做法**（N+1 问题）：
```typescript
const posts = await prisma.post.findMany();
for (const post of posts) {
  post.author = await prisma.user.findUnique({
    where: { id: post.authorId },
  });
}
```

✅ **好的做法**：
```typescript
const posts = await prisma.post.findMany({
  include: {
    author: true,
  },
});
```

#### 4. 使用游标分页

对于大数据集，使用游标分页比偏移分页更高效：

```typescript
// 游标分页
const posts = await prisma.post.findMany({
  take: 20,
  cursor: lastPostId ? { id: lastPostId } : undefined,
  orderBy: { createdAt: 'desc' },
});
```

### 慢查询监控

```typescript
// 记录慢查询
prisma.$use(async (params, next) => {
  const before = Date.now();
  const result = await next(params);
  const after = Date.now();
  const duration = after - before;

  // 记录超过 1 秒的查询
  if (duration > 1000) {
    console.warn(`Slow query detected: ${params.model}.${params.action} took ${duration}ms`);
    console.warn('Args:', JSON.stringify(params.args));
  }

  return result;
});
```

## 6. 数据库维护

### 定期维护任务

```sql
-- 1. 更新统计信息
ANALYZE;

-- 2. 清理死元组
VACUUM ANALYZE;

-- 3. 重建索引
REINDEX DATABASE inkflow;

-- 4. 检查表膨胀
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename) - pg_relation_size(schemaname||'.'||tablename)) AS external_size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### 自动化维护脚本

```bash
#!/bin/bash
# scripts/db-maintenance.sh

echo "Starting database maintenance..."

# 更新统计信息
psql $DATABASE_URL -c "ANALYZE;"

# 清理死元组
psql $DATABASE_URL -c "VACUUM ANALYZE;"

# 重建索引（非阻塞）
psql $DATABASE_URL -c "REINDEX DATABASE CONCURRENTLY inkflow;"

echo "Database maintenance completed!"
```

## 7. 性能监控

### 关键指标

1. **查询响应时间** - 目标 < 100ms
2. **连接池使用率** - 目标 < 80%
3. **缓存命中率** - 目标 > 90%
4. **慢查询数量** - 目标 < 1%
5. **数据库 CPU 使用率** - 目标 < 70%

### 监控查询

```sql
-- 查看活跃连接
SELECT * FROM pg_stat_activity WHERE state = 'active';

-- 查看慢查询
SELECT 
  query,
  calls,
  total_time,
  mean_time,
  max_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;

-- 查看表大小
SELECT 
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## 7. 数据一致性保障

### 缓存字段同步服务

**实现位置**: `packages/shared-utils/src/database/cache-sync.service.ts`

#### 自动同步机制

```typescript
// 使用 Prisma 中间件自动更新缓存字段
prisma.$use(createCacheSyncMiddleware());

// 文章创建/删除时自动更新分类计数
// 评论创建/删除时自动更新文章评论数
// 点赞创建/删除时自动更新文章点赞数
```

#### 定期同步任务

```typescript
const syncService = new ContentCacheSyncService(prisma, {
  syncInterval: 3600000, // 1 小时
  syncOnStart: true,
  autoSync: true,
});

syncService.start();
```

#### 同步内容

- **分类文章数**: `Category.postCount`
- **标签文章数**: `Tag.postCount`
- **文章评论数**: `Post.commentCount`
- **文章点赞数**: `Post.likeCount`

#### 一致性验证

```typescript
const result = await syncService.validate();
if (!result.valid) {
  console.error('Cache inconsistency detected:', result.errors);
}
```

### 数据完整性

- **外键约束**: 确保引用完整性
- **级联删除**: 自动清理关联数据
- **事务支持**: 保证操作原子性
- **软删除**: 保留历史数据

## 总结

通过实施以上优化策略，墨流 InkFlow 系统可以实现：

- ⚡ 查询响应时间 < 100ms
- 📊 数据库连接池使用率 < 80%
- 🚀 解决 GraphQL N+1 查询问题
- 💾 支持读写分离，提升并发能力
- 🔍 完善的索引策略，加速常用查询
- ✅ 自动缓存字段同步，保证数据一致性
- 🔄 定期验证和修复数据不一致

定期监控和优化数据库性能，确保系统始终保持最佳状态。

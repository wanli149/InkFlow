# DataLoader 实现文档

## 概述

本文档说明了在 Content Service 中实现 DataLoader 模式以解决 GraphQL N+1 查询问题的方案。

## 问题背景

### N+1 查询问题

在查询多篇文章时，如果每篇文章都需要获取作者信息，会产生 N+1 查询问题：

```graphql
query {
  posts {
    id
    title
    author {  # 每篇文章都会触发一次作者查询
      id
      username
    }
  }
}
```

**问题**：
- 查询 10 篇文章 = 1 次文章查询 + 10 次作者查询 = 11 次查询
- 查询 100 篇文章 = 1 次文章查询 + 100 次作者查询 = 101 次查询

**影响**：
- 数据库负载增加 10-100 倍
- API 响应时间增加 100-500ms
- 在高并发场景下可能导致数据库连接耗尽

## 解决方案：DataLoader

### 工作原理

DataLoader 将多个单独的查询合并为一次批量查询：

```
请求 1: 获取作者 ID=1
请求 2: 获取作者 ID=2
请求 3: 获取作者 ID=3
...
请求 10: 获取作者 ID=10

↓ DataLoader 批量处理 ↓

批量查询: 获取作者 IDs=[1,2,3,...,10]
```

### 性能提升

- **查询次数减少**: 从 N+1 次减少到 2 次（1 次文章 + 1 次批量作者）
- **响应时间减少**: 减少 30-50%
- **数据库负载减少**: 减少 50-90%

## 实现细节

### 1. AuthorLoader 服务

**文件**: `src/post/loaders/author.loader.ts`

```typescript
@Injectable({ scope: Scope.REQUEST })
export class AuthorLoader {
  private loader: DataLoader<string, any>;

  constructor() {
    this.loader = new DataLoader<string, any>(
      async (authorIds: readonly string[]) => {
        return this.batchLoadAuthors(authorIds as string[]);
      },
      {
        cache: true,
        maxBatchSize: 100,
      }
    );
  }

  async load(authorId: string): Promise<any> {
    return this.loader.load(authorId);
  }

  private async batchLoadAuthors(authorIds: string[]): Promise<any[]> {
    // 批量查询 Auth Service
    const response = await axios.post(authServiceUrl, {
      query: `
        query GetUsersByIds($ids: [ID!]!) {
          usersByIds(ids: $ids) {
            id username email role
          }
        }
      `,
      variables: { ids: authorIds },
    });

    // 按照输入顺序返回结果
    const users = response.data.data.usersByIds;
    const userMap = new Map(users.map(u => [u.id, u]));
    return authorIds.map(id => userMap.get(id) || null);
  }
}
```

**关键点**：
- `Scope.REQUEST`: 每个请求创建新实例，避免缓存污染
- `cache: true`: 在同一请求中缓存结果
- `maxBatchSize: 100`: 限制批量大小，避免单次查询过大
- **顺序保证**: 返回结果必须与输入 ID 顺序一致

### 2. Auth Service 批量查询接口

**文件**: `services/auth-service/src/user/user.service.ts`

```typescript
async findByIds(ids: string[]): Promise<(User | null)[]> {
  const users = await this.prisma.user.findMany({
    where: { id: { in: ids } },
  });

  const userMap = new Map(
    users.map(user => [user.id, this.mapToEntity(user)])
  );

  // 按照输入顺序返回
  return ids.map(id => userMap.get(id) || null);
}
```

**文件**: `services/auth-service/src/user/user.resolver.ts`

```typescript
@Query(() => [User])
async usersByIds(
  @Args('ids', { type: () => [ID] }) ids: string[]
): Promise<(User | null)[]> {
  return this.userService.findByIds(ids);
}
```

### 3. Post Resolver 使用 DataLoader

**文件**: `src/post/post.resolver.ts`

```typescript
@Resolver(() => Post)
export class PostResolver {
  constructor(
    private postService: PostService,
    private authorLoader: AuthorLoader,  // 注入 DataLoader
  ) {}

  @ResolveField()
  async author(@Parent() post: Post) {
    // 使用 DataLoader 加载作者
    const author = await this.authorLoader.load(post.authorId);
    
    return {
      __typename: 'User',
      ...author,
    };
  }
}
```

### 4. 模块注册

**文件**: `src/post/post.module.ts`

```typescript
@Module({
  providers: [
    PostService,
    PostResolver,
    AuthorLoader,  // 注册 DataLoader
  ],
})
export class PostModule {}
```

## 使用示例

### 查询示例

```graphql
query {
  posts(limit: 10) {
    id
    title
    author {
      id
      username
      email
    }
  }
}
```

### 执行流程

1. **查询文章**: Content Service 查询 10 篇文章
2. **收集作者 ID**: GraphQL 解析器收集所有 authorId
3. **批量加载**: DataLoader 将 10 个 authorId 合并为一次批量查询
4. **调用 Auth Service**: 一次性查询所有作者信息
5. **分发结果**: DataLoader 将结果分发给各个文章

### 性能对比

**优化前**:
```
查询文章: 1 次 (50ms)
查询作者 1: 1 次 (10ms)
查询作者 2: 1 次 (10ms)
...
查询作者 10: 1 次 (10ms)
总计: 11 次查询, 150ms
```

**优化后**:
```
查询文章: 1 次 (50ms)
批量查询作者: 1 次 (15ms)
总计: 2 次查询, 65ms
```

**提升**: 查询次数减少 82%, 响应时间减少 57%

## 配置说明

### 环境变量

```env
# Auth Service URL
AUTH_SERVICE_URL=http://localhost:4001/graphql
```

### DataLoader 配置选项

```typescript
new DataLoader(batchLoadFn, {
  cache: true,           // 启用缓存
  maxBatchSize: 100,     // 最大批量大小
  batchScheduleFn: null, // 自定义批处理调度
  cacheKeyFn: null,      // 自定义缓存键
  cacheMap: null,        // 自定义缓存实现
});
```

## 最佳实践

### 1. 使用 REQUEST Scope

```typescript
@Injectable({ scope: Scope.REQUEST })
export class AuthorLoader {
  // 每个请求创建新实例
}
```

**原因**: 避免不同请求之间的缓存污染

### 2. 保证返回顺序

```typescript
private async batchLoadAuthors(authorIds: string[]): Promise<any[]> {
  const users = await fetchUsers(authorIds);
  const userMap = new Map(users.map(u => [u.id, u]));
  
  // 必须按照输入顺序返回
  return authorIds.map(id => userMap.get(id) || null);
}
```

**原因**: DataLoader 要求返回顺序与输入一致

### 3. 处理错误情况

```typescript
try {
  const users = await fetchUsers(authorIds);
  return mapUsers(users, authorIds);
} catch (error) {
  console.error('Error in batchLoadAuthors:', error);
  // 返回 null 数组，而不是抛出错误
  return authorIds.map(() => null);
}
```

**原因**: 避免单个失败影响整个批次

### 4. 限制批量大小

```typescript
new DataLoader(batchLoadFn, {
  maxBatchSize: 100,  // 限制批量大小
});
```

**原因**: 避免单次查询过大导致超时或内存问题

## 监控和调试

### 1. 添加日志

```typescript
private async batchLoadAuthors(authorIds: string[]): Promise<any[]> {
  console.log(`[DataLoader] Batch loading ${authorIds.length} authors`);
  const startTime = Date.now();
  
  const users = await fetchUsers(authorIds);
  
  const duration = Date.now() - startTime;
  console.log(`[DataLoader] Loaded ${users.length} authors in ${duration}ms`);
  
  return mapUsers(users, authorIds);
}
```

### 2. 性能指标

监控以下指标：
- 批量大小分布
- 批量查询耗时
- 缓存命中率
- 错误率

### 3. 调试技巧

```typescript
// 禁用缓存进行调试
new DataLoader(batchLoadFn, {
  cache: false,
});

// 查看 DataLoader 状态
console.log('Cache size:', this.loader.cacheMap.size);
```

## 扩展应用

### 其他可以使用 DataLoader 的场景

1. **Category Loader**: 批量加载文章分类
2. **Tag Loader**: 批量加载文章标签
3. **Comment Loader**: 批量加载文章评论
4. **Membership Loader**: 批量加载用户会员信息

### 实现模板

```typescript
@Injectable({ scope: Scope.REQUEST })
export class CategoryLoader {
  private loader: DataLoader<string, Category>;

  constructor(private categoryService: CategoryService) {
    this.loader = new DataLoader<string, Category>(
      async (categoryIds: readonly string[]) => {
        return this.categoryService.findByIds(categoryIds as string[]);
      }
    );
  }

  async load(categoryId: string): Promise<Category> {
    return this.loader.load(categoryId);
  }
}
```

## 测试

### 单元测试

```typescript
describe('AuthorLoader', () => {
  it('should batch load authors', async () => {
    const loader = new AuthorLoader();
    
    // 模拟并发请求
    const [author1, author2, author3] = await Promise.all([
      loader.load('id1'),
      loader.load('id2'),
      loader.load('id3'),
    ]);
    
    // 验证只调用了一次批量查询
    expect(mockBatchLoad).toHaveBeenCalledTimes(1);
    expect(mockBatchLoad).toHaveBeenCalledWith(['id1', 'id2', 'id3']);
  });
});
```

### 集成测试

```typescript
describe('Post Query with DataLoader', () => {
  it('should efficiently load authors', async () => {
    const query = `
      query {
        posts(limit: 10) {
          id
          author { id username }
        }
      }
    `;
    
    const result = await executeQuery(query);
    
    // 验证查询次数
    expect(dbQueryCount).toBe(2); // 1 posts + 1 batch authors
  });
});
```

## 故障排查

### 问题 1: 作者信息为 null

**原因**: Auth Service 返回的用户顺序与请求不一致

**解决**: 确保 `findByIds` 方法按照输入顺序返回结果

### 问题 2: 缓存污染

**原因**: DataLoader 使用了 SINGLETON scope

**解决**: 改为 REQUEST scope

### 问题 3: 批量查询超时

**原因**: 批量大小过大

**解决**: 设置合理的 `maxBatchSize`

## 参考资料

- [DataLoader GitHub](https://github.com/graphql/dataloader)
- [GraphQL N+1 Problem](https://www.apollographql.com/docs/apollo-server/data/resolvers/#solving-the-n1-problem)
- [NestJS Scopes](https://docs.nestjs.com/fundamentals/injection-scopes)

## 已实现的 DataLoaders

### 1. AuthorLoader ✅
- **位置**: `src/post/loaders/author.loader.ts`
- **功能**: 批量加载文章作者信息
- **测试**: `src/post/loaders/author.loader.spec.ts`

### 2. CategoryLoader ✅
- **位置**: `src/category/loaders/category.loader.ts`
- **功能**: 批量加载文章分类信息
- **使用**: 在 Post Resolver 的 category 字段解析器中使用

### 3. TagLoader ✅
- **位置**: `src/tag/loaders/tag.loader.ts`
- **功能**: 批量加载文章标签信息
- **使用**: 在 Post Resolver 的 tags 字段解析器中使用

### 待实现的 DataLoaders

- **MembershipLoader**: 批量加载用户会员信息（Auth Service）
- **CommentLoader**: 批量加载文章评论（如需要）

## 更新日志

- **2025-11-08 14:00**: 初始实现，添加 AuthorLoader
- **2025-11-08 15:00**: 添加单元测试
- **2025-11-08 16:00**: 实现 CategoryLoader 和 TagLoader

---

**维护者**: Backend Team  
**最后更新**: 2025年11月8日

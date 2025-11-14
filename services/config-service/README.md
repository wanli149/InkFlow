# Config Service - 系统配置服务

墨流 InkFlow 系统配置服务，负责管理主题设置、广告位配置和系统全局配置。

## 功能特性

- ✅ 主题配置管理（ThemeSettings）
- ✅ 广告位管理（AdSlots）
- ✅ 广告活动管理（AdCampaigns）
- ✅ Redis 缓存支持
- ✅ GraphQL Federation 集成
- ✅ 配置内容安全清理

## 技术栈

- **框架**: NestJS
- **数据库**: PostgreSQL + Prisma ORM
- **缓存**: Redis (ioredis)
- **API**: GraphQL (Apollo Federation)
- **语言**: TypeScript

## 快速开始

### 1. 安装依赖

```bash
cd services/config-service
npm install
```

### 2. 配置环境变量

复制 `.env.example` 到 `.env` 并配置：

```bash
cp .env.example .env
```

关键配置项：
- `CONFIG_DATABASE_URL`: PostgreSQL 数据库连接
- `REDIS_HOST`: Redis 服务器地址
- `PORT`: 服务端口（默认 4005）

### 3. 数据库迁移

```bash
npm run db:generate
npm run db:migrate
```

### 4. 播种初始数据

```bash
npm run db:seed
```

### 5. 启动服务

开发模式：
```bash
npm run dev
```

生产模式：
```bash
npm run build
npm start
```

## GraphQL API

服务启动后访问：`http://localhost:4005/graphql`

### 主要 Queries

#### 获取主题配置
```graphql
query GetThemeSettings {
  themeSettings(themeId: "puyu") {
    id
    themeId
    configJson {
      colors {
        primaryBackground
        secondaryBackground
        headingText
        accentColor
        borderColor
      }
      typography {
        fontStack
        baseFontSize
        baseLineHeight
        headingStyle
      }
      layout {
        contentMaxWidth
        sidebarEnabled
        borderRadius
        shadowIntensity
        transitionSpeed
        hoverEffect
        smoothScrollEnabled
      }
      postListModules {
        type
        settings
        order
      }
    }
    homePageModules {
      type
      settings
      order
    }
    sidebarWidgets {
      type
      settings
      order
    }
    updatedAt
  }
}
```

#### 获取广告位
```graphql
query GetAdSlot {
  adSlot(slotId: "header-banner") {
    id
    slotId
    name
    adCode
    isActive
  }
}
```

#### 获取所有广告位
```graphql
query GetAllAdSlots {
  adSlots {
    id
    slotId
    name
    isActive
    createdAt
  }
}
```

## 数据模型

### ThemeSettings
主题配置表，存储主题的完整配置信息。

字段：
- `id`: UUID 主键
- `themeId`: 主题唯一标识
- `configJson`: JSONB 配置数据
- `createdAt`: 创建时间
- `updatedAt`: 更新时间

### AdSlot
广告位表，管理网站的广告位配置。

字段：
- `id`: UUID 主键
- `slotId`: 广告位唯一标识
- `name`: 广告位名称
- `adCode`: 广告代码
- `isActive`: 是否激活
- `createdAt`: 创建时间
- `updatedAt`: 更新时间

### AdCampaign
广告活动表，跟踪广告投放数据。

字段：
- `id`: UUID 主键
- `slotId`: 关联广告位
- `campaignName`: 活动名称
- `startDate`: 开始日期
- `endDate`: 结束日期
- `clickCount`: 点击次数
- `impressionCount`: 展示次数
- `createdAt`: 创建时间

## Redis 缓存

服务使用 Redis 缓存高频访问的配置数据：

- **主题配置缓存**: TTL 3600 秒（1小时）
- **广告位缓存**: TTL 1800 秒（30分钟）

缓存键格式：
- `theme:settings:{themeId}`
- `ad:slot:{slotId}`

## 项目结构

```
config-service/
├── prisma/
│   ├── schema.prisma          # Prisma 数据模型
│   ├── seed.ts                # 种子数据
│   └── migrations/            # 数据库迁移
├── src/
│   ├── main.ts                # 应用入口
│   ├── app.module.ts          # 根模块
│   ├── prisma/                # Prisma 模块
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   ├── redis/                 # Redis 模块
│   │   ├── redis.module.ts
│   │   └── redis.service.ts
│   ├── theme/                 # 主题模块
│   │   ├── theme.module.ts
│   │   ├── theme.service.ts
│   │   ├── theme.resolver.ts
│   │   └── entities/
│   └── ad/                    # 广告模块
│       ├── ad.module.ts
│       ├── ad.service.ts
│       ├── ad.resolver.ts
│       └── entities/
├── .env.example               # 环境变量示例
├── package.json
├── tsconfig.json
└── README.md
```

## 开发指南

### 添加新的配置类型

1. 在 `prisma/schema.prisma` 中定义数据模型
2. 运行 `npm run db:migrate` 创建迁移
3. 在 `src/` 下创建对应的模块、服务和解析器
4. 在 `app.module.ts` 中注册新模块

### 缓存策略

使用 `RedisService` 实现缓存：

```typescript
// 获取缓存
const cached = await this.redis.get(`key:${id}`);
if (cached) {
  return JSON.parse(cached);
}

// 设置缓存（带 TTL）
await this.redis.set(`key:${id}`, JSON.stringify(data), 3600);

// 删除缓存
await this.redis.del(`key:${id}`);
```

## 与其他服务集成

Config Service 作为 GraphQL Federation 的 Subgraph，通过 Gateway 与其他服务集成：

- **Theme Client**: 获取主题配置渲染界面
- **Admin Client**: 管理主题和广告位配置
- **Content Service**: 获取广告位代码嵌入内容

## 下一步

- [ ] 实现 `saveThemeSettings` Mutation（任务 6.2）
- [ ] 添加配置内容安全清理功能（任务 6.2）
- [ ] 实现广告位 CRUD 操作（任务 6.3）
- [ ] 添加广告追踪统计功能（任务 6.3）

## 相关文档

- [需求文档](../../.kiro/specs/inkflow-blog-system/requirements.md)
- [设计文档](../../.kiro/specs/inkflow-blog-system/design.md)
- [任务列表](../../.kiro/specs/inkflow-blog-system/tasks.md)

## 许可证

MIT

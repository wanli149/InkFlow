# 项目结构说明

本文档详细说明了墨流 InkFlow 项目的目录结构和文件组织。

## 根目录结构

```
inkflow-blog-system/
├── .kiro/                      # Kiro 配置和规范文件
│   └── specs/                  # 项目规范文档
│       └── inkflow-blog-system/
│           ├── requirements.md # 需求文档
│           ├── design.md       # 设计文档
│           └── tasks.md        # 任务列表
│
├── clients/                    # 前端客户端应用
│   ├── admin-client/          # 管理后台 (Nuxt.js 3)
│   └── theme-client/          # 璞玉主题前端 (Nuxt.js 3)
│
├── services/                   # 后端微服务
│   ├── gateway/               # GraphQL Gateway (Apollo Gateway)
│   ├── auth-service/          # 用户认证服务 (NestJS)
│   ├── content-service/       # 内容管理服务 (NestJS)
│   ├── media-service/         # 媒体存储服务 (NestJS)
│   ├── config-service/        # 系统配置服务 (NestJS)
│   ├── monetization-service/  # 付费订阅服务 (NestJS)
│   └── search-service/        # 搜索服务 (NestJS)
│
├── packages/                   # 共享包
│   ├── shared-types/          # 共享 TypeScript 类型定义
│   └── shared-utils/          # 共享工具函数
│
├── docker/                     # Docker 配置文件
│   ├── postgres/              # PostgreSQL 配置
│   │   └── init-multiple-databases.sh
│   └── redis/                 # Redis 配置
│       └── redis.conf
│
├── .dockerignore              # Docker 忽略文件
├── .editorconfig              # 编辑器配置
├── .env.example               # 环境变量模板
├── .eslintrc.js              # ESLint 配置
├── .gitignore                # Git 忽略文件
├── .prettierrc               # Prettier 配置
├── .prettierignore           # Prettier 忽略文件
├── CHANGELOG.md              # 更新日志
├── CONTRIBUTING.md           # 贡献指南
├── docker-compose.yml        # Docker Compose 配置
├── GETTING_STARTED.md        # 快速开始指南
├── LICENSE                   # MIT 许可证
├── package.json              # 根项目配置
├── PROJECT_STRUCTURE.md      # 本文档
├── README.md                 # 项目说明
└── tsconfig.json             # TypeScript 配置
```

## 客户端结构

### Admin Client (管理后台)

```
clients/admin-client/
├── assets/                    # 静态资源
│   └── scss/                 # SCSS 样式文件
│       └── main.scss         # 主样式文件
├── pages/                    # 页面组件
│   └── index.vue            # 首页
├── .gitignore               # Git 忽略文件
├── app.vue                  # 根组件
├── nuxt.config.ts           # Nuxt 配置
├── package.json             # 依赖配置
├── tailwind.config.js       # Tailwind CSS 配置
└── tsconfig.json            # TypeScript 配置
```

**待添加目录：**
- `components/` - Vue 组件
- `composables/` - 组合式函数
- `layouts/` - 布局组件
- `middleware/` - 中间件
- `plugins/` - 插件
- `stores/` - Pinia 状态管理
- `types/` - TypeScript 类型定义
- `utils/` - 工具函数

### Theme Client (璞玉主题)

```
clients/theme-client/
├── assets/                   # 静态资源
│   └── scss/                # SCSS 样式文件
│       └── main.scss        # 璞玉主题样式
├── pages/                   # 页面组件
│   └── index.vue           # 首页
├── .gitignore              # Git 忽略文件
├── app.vue                 # 根组件
├── nuxt.config.ts          # Nuxt 配置
├── package.json            # 依赖配置
├── tailwind.config.js      # Tailwind CSS 配置（含璞玉主题变量）
└── tsconfig.json           # TypeScript 配置
```

**待添加目录：**
- `components/` - Vue 组件
- `composables/` - 组合式函数（含 useThemeConfig）
- `layouts/` - 布局组件
- `middleware/` - 中间件
- `plugins/` - 插件
- `stores/` - Pinia 状态管理
- `types/` - TypeScript 类型定义
- `utils/` - 工具函数

## 微服务结构

每个微服务遵循相同的基础结构：

```
services/<service-name>/
├── src/                      # 源代码
│   ├── main.ts              # 服务入口
│   ├── app.module.ts        # 根模块
│   ├── graphql/             # GraphQL Schema 和 Resolvers
│   ├── modules/             # 功能模块
│   ├── entities/            # 数据实体
│   ├── services/            # 业务逻辑
│   ├── repositories/        # 数据访问层
│   └── utils/               # 工具函数
├── prisma/                  # Prisma ORM 配置（如适用）
│   ├── schema.prisma        # 数据模型
│   ├── migrations/          # 数据库迁移
│   └── seed.ts             # 种子数据
├── test/                    # 测试文件
├── package.json            # 依赖配置
└── tsconfig.json           # TypeScript 配置
```

### Gateway (GraphQL 网关)

```
services/gateway/
├── src/
│   ├── index.ts            # 网关入口
│   ├── config/             # 配置文件
│   ├── middleware/         # 中间件（认证、限流等）
│   └── utils/              # 工具函数
├── package.json
└── tsconfig.json
```

### Auth Service (认证服务)

```
services/auth-service/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── graphql/
│   │   ├── schema.graphql  # GraphQL Schema
│   │   └── resolvers/      # Resolvers
│   ├── modules/
│   │   ├── user/           # 用户模块
│   │   ├── auth/           # 认证模块
│   │   └── membership/     # 会员模块
│   └── services/
├── prisma/
│   └── schema.prisma       # 用户、会员数据模型
├── package.json
└── tsconfig.json
```

### Content Service (内容服务)

```
services/content-service/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── graphql/
│   ├── modules/
│   │   ├── post/           # 文章模块
│   │   ├── category/       # 分类模块
│   │   └── tag/            # 标签模块
│   └── services/
├── prisma/
│   └── schema.prisma       # 内容数据模型
├── package.json
└── tsconfig.json
```

### Media Service (媒体服务)

```
services/media-service/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── graphql/
│   ├── modules/
│   │   ├── upload/         # 上传模块
│   │   └── storage/        # 存储模块
│   └── services/
│       └── s3.service.ts   # S3/MinIO 客户端
├── prisma/
│   └── schema.prisma       # 媒体元数据模型
├── package.json
└── tsconfig.json
```

### Config Service (配置服务)

```
services/config-service/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── graphql/
│   ├── modules/
│   │   ├── theme/          # 主题配置模块
│   │   ├── ad/             # 广告位模块
│   │   └── system/         # 系统配置模块
│   └── services/
│       └── redis.service.ts # Redis 缓存客户端
├── prisma/
│   └── schema.prisma       # 配置数据模型
├── package.json
└── tsconfig.json
```

### Monetization Service (付费服务)

```
services/monetization-service/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── graphql/
│   ├── modules/
│   │   ├── order/          # 订单模块
│   │   ├── payment/        # 支付模块
│   │   └── subscription/   # 订阅模块
│   └── services/
│       ├── wechat-pay.service.ts  # 微信支付
│       └── alipay.service.ts      # 支付宝
├── prisma/
│   └── schema.prisma       # 订单、交易数据模型
├── package.json
└── tsconfig.json
```

### Search Service (搜索服务)

```
services/search-service/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── graphql/
│   ├── modules/
│   │   └── search/         # 搜索模块
│   └── services/
│       └── elasticsearch.service.ts # ES 客户端
├── package.json
└── tsconfig.json
```

## 共享包结构

### Shared Types (共享类型)

```
packages/shared-types/
├── src/
│   ├── index.ts            # 导出所有类型
│   ├── common.ts           # 通用类型
│   ├── graphql.ts          # GraphQL 相关类型
│   ├── user.ts             # 用户相关类型
│   ├── content.ts          # 内容相关类型
│   ├── theme.ts            # 主题相关类型
│   ├── monetization.ts     # 付费相关类型
│   └── system.ts           # 系统相关类型
├── package.json
└── tsconfig.json
```

### Shared Utils (共享工具)

```
packages/shared-utils/
├── src/
│   ├── index.ts            # 导出所有工具
│   ├── auth.ts             # 认证工具（JWT、密码加密）
│   ├── validation.ts       # 验证工具
│   ├── security.ts         # 安全工具（签名、加密）
│   └── common.ts           # 通用工具
├── package.json
└── tsconfig.json
```

## Docker 配置

### docker-compose.yml

定义了以下服务：
- **postgres**: PostgreSQL 数据库（多数据库配置）
- **redis**: Redis 缓存
- **elasticsearch**: ElasticSearch 搜索引擎
- **minio**: MinIO 对象存储
- **adminer**: 数据库管理工具

### docker/postgres/

- `init-multiple-databases.sh`: 初始化多个数据库的脚本

### docker/redis/

- `redis.conf`: Redis 配置文件

## 配置文件说明

### 根目录配置

- **package.json**: Monorepo 根配置，定义 workspaces 和全局脚本
- **tsconfig.json**: TypeScript 根配置，所有子项目继承此配置
- **.eslintrc.js**: ESLint 配置，代码质量检查规则
- **.prettierrc**: Prettier 配置，代码格式化规则
- **.editorconfig**: 编辑器配置，统一代码风格
- **.env.example**: 环境变量模板
- **.gitignore**: Git 忽略文件配置
- **.dockerignore**: Docker 构建忽略文件配置

### 服务配置

每个服务都有：
- **package.json**: 服务依赖和脚本
- **tsconfig.json**: TypeScript 配置（继承根配置）
- **prisma/schema.prisma**: 数据模型定义（如适用）

### 客户端配置

每个客户端都有：
- **package.json**: 客户端依赖和脚本
- **nuxt.config.ts**: Nuxt.js 配置
- **tsconfig.json**: TypeScript 配置
- **tailwind.config.js**: Tailwind CSS 配置
- **.gitignore**: 客户端特定的忽略文件

## 命名约定

### 文件命名

- **组件**: PascalCase (例如: `UserProfile.vue`)
- **工具函数**: camelCase (例如: `formatDate.ts`)
- **类型定义**: camelCase (例如: `user.ts`)
- **配置文件**: kebab-case (例如: `nuxt.config.ts`)

### 目录命名

- 使用 kebab-case (例如: `auth-service`, `admin-client`)
- 复数形式用于集合 (例如: `components/`, `services/`)

### 变量命名

- **常量**: UPPER_SNAKE_CASE (例如: `MAX_FILE_SIZE`)
- **变量**: camelCase (例如: `userName`)
- **类**: PascalCase (例如: `UserService`)
- **接口**: PascalCase (例如: `IUserRepository`)

## 开发工作流

1. **功能开发**: 在对应的服务或客户端目录下开发
2. **共享代码**: 放在 `packages/` 目录下
3. **配置修改**: 在根目录或对应服务目录修改
4. **文档更新**: 在根目录更新相关文档

## 下一步

查看 [GETTING_STARTED.md](./GETTING_STARTED.md) 了解如何启动项目。
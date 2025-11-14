# 墨流 InkFlow 全栈博客系统

基于 GraphQL Federation 架构的现代化博客系统，采用微服务驱动的双客户端模型。

## 系统架构

### 微服务架构
- **GraphQL Gateway**: Apollo Gateway 统一 API 入口
- **Auth Service**: 用户认证、授权、RBAC、会员管理
- **Content Service**: 内容管理、文章、分类、标签
- **Media Service**: 文件上传、存储、访问控制
- **Config Service**: 系统配置、主题设置、广告位管理
- **Monetization Service**: 付费内容、会员订阅、支付集成
- **Search Service**: 全文搜索、内容索引 (可选)

### 双客户端模型
- **Admin Client**: 系统管理后台 (Nuxt.js 3)
- **Theme Client**: 璞玉主题前端 (Nuxt.js 3)

## 技术栈

### 后端服务
- **Framework**: NestJS + TypeScript
- **GraphQL**: Apollo Federation
- **Database**: PostgreSQL + Prisma ORM
- **Cache**: Redis
- **Search**: ElasticSearch
- **Storage**: S3/MinIO
- **Authentication**: JWT

### 前端客户端
- **Framework**: Nuxt.js 3 + Vue 3
- **Styling**: Tailwind CSS + SCSS
- **State Management**: Pinia
- **GraphQL Client**: Apollo Client
- **Rich Text Editor**: Tiptap (ProseMirror)

### 开发工具
- **Language**: TypeScript (严格模式)
- **Code Quality**: ESLint + Prettier
- **Testing**: Jest
- **Containerization**: Docker + Docker Compose

## 快速开始

### 环境要求
- Node.js >= 18.0.0
- npm >= 9.0.0
- Docker & Docker Compose

### 1. 克隆项目
\`\`\`bash
git clone <repository-url>
cd inkflow-blog-system
\`\`\`

### 2. 安装依赖
\`\`\`bash
npm install
\`\`\`

### 3. 环境配置
\`\`\`bash
cp .env.example .env
# 编辑 .env 文件，配置数据库和服务参数
\`\`\`

### 4. 配置 Docker 镜像源（国内用户）

**重要**: 国内用户需要先配置 Docker 镜像加速器，否则可能无法拉取镜像。

详见 [Docker 国内镜像配置指南](./DOCKER_SETUP_CN.md)

快速配置：
1. 打开 Docker Desktop → Settings → Docker Engine
2. 添加镜像源配置：
\`\`\`json
{
  "registry-mirrors": [
    "https://docker.mirrors.ustc.edu.cn",
    "https://hub-mirror.c.163.com"
  ]
}
\`\`\`
3. 点击 Apply & Restart

### 5. 启动数据库服务
\`\`\`bash
npm run docker:up
\`\`\`

### 6. 数据库迁移
\`\`\`bash
npm run db:migrate
npm run db:seed
\`\`\`

### 7. 启动开发服务
\`\`\`bash
npm run dev
\`\`\`

## 服务端口

| 服务 | 端口 | 描述 |
|------|------|------|
| GraphQL Gateway | 4000 | 统一 GraphQL API 入口 |
| Auth Service | 4001 | 用户认证服务 |
| Content Service | 4002 | 内容管理服务 |
| Media Service | 4003 | 媒体存储服务 |
| Config Service | 4004 | 系统配置服务 |
| Monetization Service | 4005 | 付费订阅服务 |
| Search Service | 4006 | 搜索服务 |
| Admin Client | 3001 | 管理后台 |
| Theme Client | 3000 | 璞玉主题前端 |

## 数据库服务

| 服务 | 端口 | 访问信息 |
|------|------|----------|
| PostgreSQL | 5432 | inkflow_user:inkflow_password |
| Redis | 6379 | 无密码 |
| ElasticSearch | 9200 | 无认证 |
| MinIO | 9000/9001 | inkflow_minio:inkflow_minio_password |
| Adminer | 8080 | 数据库管理工具 |

## 开发命令

### 全局命令
\`\`\`bash
# 开发模式启动所有服务
npm run dev

# 构建所有服务
npm run build

# 代码检查和格式化
npm run lint
npm run lint:fix
npm run format

# 类型检查
npm run type-check

# 测试
npm run test
\`\`\`

### Docker 命令
\`\`\`bash
# 启动数据库服务
npm run docker:up

# 停止数据库服务
npm run docker:down

# 查看服务日志
npm run docker:logs
\`\`\`

### 数据库命令
\`\`\`bash
# 运行数据库迁移
npm run db:migrate

# 运行种子数据
npm run db:seed
\`\`\`

## 项目结构

\`\`\`
inkflow-blog-system/
├── clients/                    # 前端客户端
│   ├── admin-client/          # 管理后台
│   └── theme-client/          # 璞玉主题前端
├── services/                   # 后端微服务
│   ├── gateway/               # GraphQL Gateway
│   ├── auth-service/          # 认证服务
│   ├── content-service/       # 内容服务
│   ├── media-service/         # 媒体服务
│   ├── config-service/        # 配置服务
│   ├── monetization-service/  # 付费服务
│   └── search-service/        # 搜索服务
├── packages/                   # 共享包
│   ├── shared-types/          # 共享类型定义
│   └── shared-utils/          # 共享工具函数
├── docker/                     # Docker 配置
│   ├── postgres/              # PostgreSQL 配置
│   └── redis/                 # Redis 配置
├── docker-compose.yml         # Docker Compose 配置
├── package.json               # 根项目配置
├── tsconfig.json              # TypeScript 配置
├── .eslintrc.js              # ESLint 配置
├── .prettierrc               # Prettier 配置
└── README.md                 # 项目文档
\`\`\`

## 核心特性

### 🎨 数据驱动的主题系统
- 完全由 JSON 配置驱动的主题外观
- 支持颜色、排版、布局的实时配置
- 模块化首页和聚合页布局
- 拖拽式组件编辑器

### 💰 积分和资源系统
- 积分购买和消费体系
- 签到奖励机制
- 邀请奖励系统
- 资源付费访问（网盘链接）
- 微信支付、支付宝集成
- 打赏功能

### 📝 现代化内容编辑
- Tiptap 富文本编辑器
- 媒体文件上传和管理
- 外部资源链接管理
- 内容版本控制

### 🔍 智能搜索系统
- ElasticSearch 全文搜索
- 内容自动索引
- 搜索结果排序和过滤
- 搜索统计分析

### 🛡️ 企业级安全
- JWT 认证和授权
- RBAC 权限控制
- 输入验证和清理
- 支付安全防护

### ⚡ 高性能优化
- GraphQL Federation 架构
- Redis 分布式缓存
- DataLoader 查询优化（解决 N+1 问题）
- 自动缓存字段同步
- 连接池管理
- CDN 静态资源加速

### 📊 监控和告警
- 结构化日志系统
- 健康检查服务
- 多渠道告警（Slack、钉钉、企业微信）
- 性能指标监控
- 自动化运维

## 开发规范

### Git 提交规范
使用以下 Scope 标识影响的服务：
- \`auth-svc\`: Auth Service
- \`content-svc\`: Content Service
- \`config-svc\`: Config Service
- \`monetization-svc\`: Monetization Service
- \`gateway\`: GraphQL Gateway
- \`admin-client\`: Admin Client
- \`theme-puyu\`: Theme Client
- \`docs\`: 文档更新
- \`chore\`: 构建和工具

示例：
\`\`\`
feat(auth-svc): add JWT refresh token mechanism
fix(theme-puyu): resolve theme config CSS variables mapping
docs: update API documentation
\`\`\`

### 代码规范
- TypeScript 严格模式
- GraphQL Schema 使用 camelCase
- Vue 3 Composition API + \`<script setup>\`
- Tailwind CSS + SCSS 样式方案
- 单元测试覆盖核心逻辑

## 部署

### 开发环境
使用 Docker Compose 一键启动所有服务：
\`\`\`bash
npm run dev
\`\`\`

### 生产环境
1. 构建所有服务：\`npm run build\`
2. 配置生产环境变量
3. 使用 Docker 或 Kubernetes 部署
4. 配置 HTTPS、CDN 和负载均衡

## 最新改进

### 系统优化 ✅
- ✅ 环境变量验证（启动时自动检查配置）
- ✅ 数据一致性保障（自动缓存字段同步）
- ✅ GraphQL 分页和批量操作支持
- ✅ 统一的结构化日志系统
- ✅ 健康检查和告警服务
- ✅ API 字段优化和改进

### 性能提升
- DataLoader 查询优化：查询减少 87%，响应时间减少 73%
- 自动缓存同步：保证数据一致性
- 连接池优化：提升并发能力

---

## 许可证

MIT License

## 贡献指南

1. Fork 项目
2. 创建功能分支：\`git checkout -b feature/amazing-feature\`
3. 提交更改：\`git commit -m 'feat(scope): add amazing feature'\`
4. 推送分支：\`git push origin feature/amazing-feature\`
5. 创建 Pull Request

## 文档

### 快速开始
- [快速开始指南](GETTING_STARTED.md) - 5 分钟快速启动系统
- [环境变量配置](docs/ENVIRONMENT_VARIABLES.md) - 详细的环境变量说明

### 核心文档
- [系统架构](docs/ARCHITECTURE.md) - 系统设计和技术架构
- [API 文档](docs/API_DOCUMENTATION.md) - GraphQL API 接口文档
- [安全实现](docs/SECURITY_IMPLEMENTATION.md) - 安全措施和最佳实践
- [数据库优化](docs/DATABASE_PERFORMANCE_OPTIMIZATION.md) - 性能优化策略
- [生产部署](docs/PRODUCTION_DEPLOYMENT_GUIDE.md) - 生产环境部署指南

## 支持

如有问题或建议，请创建 Issue 或联系开发团队。
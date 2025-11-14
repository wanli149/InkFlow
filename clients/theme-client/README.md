# InkFlow 璞玉主题客户端

璞玉主题是 InkFlow 博客系统的前端客户端，提供优雅的内容展示和阅读体验。

## 特性

- 🎨 **数据驱动的主题系统** - 完全由 JSON 配置驱动的主题外观
- 📱 **响应式设计** - 完美适配桌面和移动设备
- 💰 **付费内容支持** - 内置付费墙和会员订阅系统
- ✍️ **富文本编辑** - 集成 Tiptap 编辑器
- 🔍 **智能搜索** - 全文搜索和内容发现
- ⚡ **高性能** - SSR 渲染和智能缓存

## 技术栈

- **框架**: Nuxt.js 3
- **状态管理**: Pinia
- **样式**: Tailwind CSS + SCSS
- **GraphQL**: Apollo Client
- **编辑器**: Tiptap
- **工具**: VueUse, HeadlessUI

## 项目结构

```
clients/theme-client/
├── assets/           # 静态资源
│   └── scss/        # SCSS 样式文件
├── components/      # Vue 组件
│   ├── modules/    # 首页模块组件
│   └── widgets/    # 侧边栏 Widget 组件
├── composables/     # Composition API 函数
├── graphql/         # GraphQL 查询和 Mutation
├── layouts/         # 布局组件
├── middleware/      # 路由中间件
├── pages/           # 页面组件
├── plugins/         # Nuxt 插件
├── stores/          # Pinia Store
├── types/           # TypeScript 类型定义
├── app.vue          # 根组件
└── nuxt.config.ts   # Nuxt 配置
```

## 开发指南

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 主题配置

璞玉主题通过 `ThemeSettings` JSON 配置驱动，包含以下配置项：

### 颜色配置

- `primaryBackground`: 主背景色 (默认: #F8F7F2)
- `secondaryBackground`: 次背景色 (默认: #FFFFFF)
- `headingText`: 标题文字颜色 (默认: #1F1F1F)
- `accentColor`: 强调色 (默认: #3A5F5B)
- `borderColor`: 边框颜色 (默认: #EAEAEA)

### 排版配置

- `fontStack`: 字体栈 (默认: Georgia, "Times New Roman", serif)
- `customFontCss`: 自定义字体 CSS
- `baseFontSize`: 基础字号 (默认: 17px)
- `baseLineHeight`: 基础行高 (默认: 1.8)
- `headingStyle`: 标题样式 (CLASSIC | MODERN)

### 布局与动效配置

- `contentMaxWidth`: 内容最大宽度 (默认: 720px)
- `sidebarEnabled`: 是否启用侧边栏 (默认: true)
- `borderRadius`: 圆角大小 (默认: 6px)
- `shadowIntensity`: 阴影强度 (NONE | SUBTLE | MEDIUM)
- `transitionSpeed`: 过渡速度 (默认: 300ms)
- `hoverEffect`: 悬停效果 (NONE | LIFT_SHADOW | SCALE)
- `smoothScrollEnabled`: 平滑滚动 (默认: true)

## Composables

### useThemeConfig

主题配置 Composable，负责将 ThemeSettings JSON 配置映射到 CSS Variables。

```typescript
const { config, applyCSSVariables, getHoverEffectClass, getHeadingStyleClass } = useThemeConfig();
```

### useTheme

主题加载 Composable，负责从 GraphQL API 加载主题配置。

```typescript
const { loadTheme, refreshTheme, loading, error, settings } = useTheme();
```

### useAuth

认证 Composable，管理用户登录状态和订阅信息。

```typescript
const { initAuth, login, logout, canAccessContent, isAuthenticated, user } = useAuth();
```

## 环境变量

创建 `.env` 文件：

```env
GRAPHQL_ENDPOINT=http://localhost:4000/graphql
GRAPHQL_WS_ENDPOINT=ws://localhost:4000/graphql
```

## 开发规范

- 使用 TypeScript 严格模式
- 使用 Composition API 和 `<script setup>` 语法
- 组件使用 PascalCase 命名
- Composable 使用 `use` 前缀
- GraphQL 查询使用 camelCase 命名
- 遵循 ESLint 和 Prettier 规范

## 任务进度

- [x] 10.1 创建 Theme Client 项目基础结构
- [ ] 10.2 实现数据驱动的主题系统
- [ ] 10.3 实现模块化首页和聚合页布局
- [ ] 10.4 实现内容展示和阅读体验
- [ ] 10.5 实现付费墙和订阅系统
- [ ] 10.6 集成 Tiptap 富文本编辑器
- [ ] 10.7 实现侧边栏 Widgets 系统

## 许可证

MIT

# InkFlow Admin Client - 墨流管理后台

墨流博客系统的管理后台客户端，基于 Nuxt.js 3 构建。

## 功能特性

- ✅ 管理员认证和权限校验
- ✅ 响应式侧边栏导航
- ✅ 仪表盘统计概览
- ✅ 用户管理界面
- ✅ 主题配置管理
- ✅ 广告位管理
- ✅ 基于角色的访问控制 (RBAC)

## 技术栈

- **框架**: Nuxt.js 3
- **UI 库**: Tailwind CSS + Headless UI
- **图标**: Heroicons
- **状态管理**: Pinia
- **GraphQL 客户端**: Apollo Client
- **拖拽功能**: vue-draggable-plus

## 快速开始

### 安装依赖

```bash
npm install
```

### 配置环境变量

复制 `.env.example` 为 `.env` 并配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
GRAPHQL_ENDPOINT=http://localhost:4000/graphql
GRAPHQL_WS_ENDPOINT=ws://localhost:4000/graphql
JWT_SECRET=your-secret-key
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3001

### 构建生产版本

```bash
npm run build
npm run preview
```

## 项目结构

```
clients/admin-client/
├── assets/              # 静态资源
│   └── scss/           # 全局样式
├── components/          # Vue 组件
│   ├── AdminHeader.vue # 顶部导航栏
│   ├── AdminSidebar.vue # 侧边栏容器
│   ├── SidebarContent.vue # 侧边栏内容
│   ├── StatCard.vue    # 统计卡片
│   └── QuickActionButton.vue # 快速操作按钮
├── composables/         # 组合式函数
│   └── useAuth.ts      # 认证逻辑
├── layouts/             # 布局组件
│   └── default.vue     # 默认布局
├── middleware/          # 路由中间件
│   ├── auth.ts         # 认证中间件
│   └── admin.ts        # 管理员权限中间件
├── pages/               # 页面路由
│   ├── index.vue       # 仪表盘
│   ├── login.vue       # 登录页
│   ├── unauthorized.vue # 未授权页面
│   ├── users/          # 用户管理
│   ├── content/        # 内容管理
│   ├── theme/          # 主题配置
│   ├── ads/            # 广告管理
│   └── settings/       # 系统设置
├── plugins/             # Nuxt 插件
│   └── apollo.ts       # Apollo 配置
├── app.vue             # 根组件
└── nuxt.config.ts      # Nuxt 配置
```

## 认证流程

1. 用户在登录页输入邮箱和密码
2. 调用 GraphQL `login` mutation
3. 验证用户角色（必须是 ADMIN 或 SUPER_ADMIN）
4. 保存 JWT token 到 localStorage
5. 设置 Apollo Client 的认证 header
6. 重定向到仪表盘

## 权限控制

### 中间件

- `auth.ts`: 验证用户是否已登录
- `admin.ts`: 验证用户是否有管理员权限

### 使用方式

在页面中添加 `definePageMeta`:

```vue
<script setup lang="ts">
definePageMeta({
  middleware: ['auth', 'admin'],
});
</script>
```

### 角色权限

- `SUPER_ADMIN`: 超级管理员，拥有所有权限
- `ADMIN`: 普通管理员，拥有大部分管理权限
- 其他角色无法访问管理后台

## 开发指南

### 添加新页面

1. 在 `pages/` 目录下创建 Vue 文件
2. 添加 `definePageMeta` 配置中间件
3. 在 `SidebarContent.vue` 中添加导航链接

### 添加新功能模块

1. 创建对应的页面目录（如 `pages/users/`）
2. 创建相关组件（如 `components/users/`）
3. 编写 GraphQL 查询和 mutation
4. 更新导航菜单

### GraphQL 查询示例

```vue
<script setup lang="ts">
const { result, loading, error } = useQuery(gql`
  query GetUsers {
    users {
      id
      username
      email
      role
    }
  }
`);
</script>
```

### GraphQL Mutation 示例

```vue
<script setup lang="ts">
const { mutate, loading } = useMutation(gql`
  mutation UpdateUser($id: ID!, $input: UpdateUserInput!) {
    updateUser(id: $id, input: $input) {
      id
      username
    }
  }
`);

const handleUpdate = async () => {
  await mutate({
    id: userId,
    input: { username: 'newname' }
  });
};
</script>
```

## 样式规范

- 使用 Tailwind CSS 工具类
- 遵循响应式设计原则
- 使用 Headless UI 组件确保可访问性
- 自定义样式放在 `assets/scss/` 目录

## 测试

```bash
# 类型检查
npm run type-check

# 运行测试（待实现）
npm run test
```

## 部署

### Docker 部署

```bash
docker build -t inkflow-admin-client .
docker run -p 3001:3001 inkflow-admin-client
```

### 静态部署

```bash
npm run generate
# 将 .output/public 目录部署到静态服务器
```

## 常见问题

### 登录后立即退出

检查 JWT_SECRET 是否与 Gateway 一致。

### GraphQL 请求失败

确保 GRAPHQL_ENDPOINT 配置正确，Gateway 服务正在运行。

### 权限验证失败

确保用户角色为 ADMIN 或 SUPER_ADMIN。

## 相关文档

- [Nuxt.js 文档](https://nuxt.com)
- [Tailwind CSS 文档](https://tailwindcss.com)
- [Apollo Client 文档](https://www.apollographql.com/docs/react/)
- [Headless UI 文档](https://headlessui.com)

## License

MIT

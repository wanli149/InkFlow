# 贡献指南

感谢您对墨流 InkFlow 项目的关注！我们欢迎所有形式的贡献。

## 如何贡献

### 报告问题

如果您发现了 bug 或有功能建议：

1. 在 Issues 中搜索，确保问题尚未被报告
2. 创建新的 Issue，提供详细信息：
   - 问题描述
   - 复现步骤
   - 预期行为
   - 实际行为
   - 环境信息（操作系统、Node.js 版本等）

### 提交代码

1. **Fork 项目**
   ```bash
   # 在 GitHub 上 Fork 项目
   git clone https://github.com/your-username/inkflow-blog-system.git
   cd inkflow-blog-system
   ```

2. **创建功能分支**
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **进行开发**
   - 遵循项目的代码规范
   - 编写清晰的提交信息
   - 添加必要的测试
   - 更新相关文档

4. **提交更改**
   ```bash
   git add .
   git commit -m 'feat(scope): add amazing feature'
   ```

5. **推送到 GitHub**
   ```bash
   git push origin feature/amazing-feature
   ```

6. **创建 Pull Request**
   - 在 GitHub 上创建 PR
   - 填写 PR 模板
   - 等待代码审查

## 代码规范

### Git 提交规范

我们使用 Conventional Commits 规范：

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Type 类型：**
- `feat`: 新功能
- `fix`: Bug 修复
- `docs`: 文档更新
- `style`: 代码格式（不影响代码运行）
- `refactor`: 重构
- `perf`: 性能优化
- `test`: 测试相关
- `chore`: 构建过程或辅助工具的变动

**Scope 范围：**
- `auth-svc`: Auth Service
- `content-svc`: Content Service
- `media-svc`: Media Service
- `config-svc`: Config Service
- `monetization-svc`: Monetization Service
- `search-svc`: Search Service
- `gateway`: GraphQL Gateway
- `admin-client`: Admin Client
- `theme-puyu`: Theme Client
- `shared`: 共享包
- `docs`: 文档
- `chore`: 构建和工具

**示例：**
```
feat(auth-svc): add JWT refresh token mechanism
fix(theme-puyu): resolve theme config CSS variables mapping
docs: update API documentation
chore: upgrade dependencies
```

### TypeScript 规范

- 使用严格模式
- 明确的类型注解
- 避免使用 `any`
- 使用接口定义数据结构
- 函数必须有返回类型注解

### Vue 规范

- 使用 Composition API
- 使用 `<script setup>` 语法
- 组件名使用 PascalCase
- Props 和 Emits 必须有类型定义
- 使用 TypeScript

### 代码风格

项目使用 ESLint 和 Prettier 进行代码格式化：

```bash
# 检查代码风格
npm run lint

# 自动修复
npm run lint:fix

# 格式化代码
npm run format
```

## 测试规范

### 单元测试

- 为所有核心功能编写单元测试
- 测试文件命名：`*.test.ts` 或 `*.spec.ts`
- 测试覆盖率目标：80%+

```bash
# 运行测试
npm run test

# 运行特定服务的测试
cd services/auth-service
npm run test
```

### 集成测试

- 为关键业务流程编写集成测试
- 测试跨服务的交互
- 测试数据库操作

## 文档规范

### 代码注释

- 复杂逻辑必须添加注释
- 公共 API 必须有 JSDoc 注释
- 注释使用中文或英文（保持一致）

```typescript
/**
 * 生成 JWT 访问令牌
 * @param user - 用户对象
 * @param secret - JWT 密钥
 * @param expiresIn - 过期时间
 * @returns JWT 令牌字符串
 */
function generateAccessToken(user: User, secret: string, expiresIn: string): string {
  // 实现逻辑
}
```

### README 更新

如果您的更改影响了：
- 安装步骤
- 配置方式
- API 接口
- 使用方法

请同步更新相关文档。

## 开发流程

### 1. 环境搭建

参考 [GETTING_STARTED.md](./GETTING_STARTED.md)

### 2. 选择任务

- 查看 Issues 中标记为 `good first issue` 的任务
- 或者查看 [tasks.md](./.kiro/specs/inkflow-blog-system/tasks.md)

### 3. 开发

- 创建功能分支
- 编写代码
- 编写测试
- 运行测试和代码检查

### 4. 提交

- 提交代码
- 推送到 GitHub
- 创建 Pull Request

### 5. 代码审查

- 等待维护者审查
- 根据反馈修改代码
- 合并到主分支

## Pull Request 检查清单

在提交 PR 之前，请确保：

- [ ] 代码遵循项目规范
- [ ] 所有测试通过
- [ ] 添加了必要的测试
- [ ] 更新了相关文档
- [ ] 提交信息符合规范
- [ ] 没有合并冲突
- [ ] 代码已经过自测

## 行为准则

### 我们的承诺

为了营造开放和友好的环境，我们承诺：

- 尊重不同的观点和经验
- 优雅地接受建设性批评
- 关注对社区最有利的事情
- 对其他社区成员表示同理心

### 不可接受的行为

- 使用性化的语言或图像
- 人身攻击或侮辱性评论
- 公开或私下骚扰
- 未经许可发布他人的私人信息
- 其他不道德或不专业的行为

## 获取帮助

如果您有任何问题：

1. 查看项目文档
2. 搜索已有的 Issues
3. 在 Discussions 中提问
4. 联系维护者

## 许可证

通过贡献代码，您同意您的贡献将在 MIT 许可证下发布。

---

再次感谢您的贡献！🎉
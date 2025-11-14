# 墨流 InkFlow 测试文档

## 概述

本目录包含墨流 InkFlow 系统的所有测试代码，包括单元测试、集成测试和端到端（E2E）测试。

## 测试结构

```
tests/
├── integration/          # 集成测试
│   ├── federation.test.ts       # GraphQL Federation 跨服务测试
│   ├── payment-flow.test.ts     # 支付流程集成测试
│   └── vitest.config.ts         # 集成测试配置
├── e2e/                 # 端到端测试
│   ├── theme-config.test.ts     # 主题配置 E2E 测试
│   ├── paywall-flow.test.ts     # 付费墙流程 E2E 测试
│   └── playwright.config.ts     # Playwright 配置
└── README.md            # 本文档
```

## 测试类型

### 1. 单元测试

单元测试位于各个服务和客户端的源代码目录中：

- **后端服务**: `services/*/src/**/__tests__/*.test.ts`
- **前端客户端**: `clients/*/tests/**/*.test.ts`

#### 后端服务单元测试

使用 Jest 和 @nestjs/testing 进行测试：

```bash
# 运行所有后端服务测试
npm run test --workspace=services/auth-service
npm run test --workspace=services/content-service
npm run test --workspace=services/config-service
npm run test --workspace=services/monetization-service
```

**测试覆盖范围**：
- Service 层业务逻辑
- Resolver 权限校验
- 数据模型验证
- 支付流程处理

#### 前端组件单元测试

使用 Vitest 和 @vue/test-utils 进行测试：

```bash
# 运行前端测试
npm run test --workspace=clients/theme-client
npm run test --workspace=clients/admin-client
```

**测试覆盖范围**：
- Vue 组件渲染
- Composable 逻辑
- Pinia Store 状态管理
- 主题配置应用

### 2. 集成测试

集成测试验证多个服务之间的交互：

```bash
# 运行集成测试
npm run test:integration
```

**测试场景**：
- GraphQL Federation 跨服务查询
- 权限传递与校验
- 付费内容访问控制
- 支付流程完整性
- 主题配置同步

### 3. E2E 测试

端到端测试使用 Playwright 模拟真实用户操作：

```bash
# 运行 E2E 测试
npm run test:e2e

# 运行特定浏览器的测试
npm run test:e2e -- --project=chromium
npm run test:e2e -- --project=firefox
npm run test:e2e -- --project=webkit
```

**测试场景**：
- 主题配置更改流程
- 付费墙显示与交互
- 订阅购买流程
- 支付成功后的状态更新
- 视觉回归测试

## 环境配置

### 环境变量

创建 `.env.test` 文件配置测试环境：

```env
# Gateway URL
GATEWAY_URL=http://localhost:4000/graphql

# 客户端 URL
THEME_URL=http://localhost:3000
ADMIN_URL=http://localhost:3001

# 测试用户凭证
TEST_USER_EMAIL=test@example.com
TEST_USER_PASSWORD=password123
TEST_TOKEN=your-test-jwt-token

# 已订阅用户凭证
SUBSCRIBED_USER_TOKEN=your-subscribed-user-token

# 管理员凭证
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123
ADMIN_TOKEN=your-admin-jwt-token

# CI 环境标识
CI=false
```

### 测试数据库

集成测试和 E2E 测试需要独立的测试数据库：

```bash
# 创建测试数据库
npm run db:migrate -- --env test

# 填充测试数据
npm run db:seed -- --env test
```

## 运行测试

### 运行所有测试

```bash
# 运行所有测试（单元 + 集成 + E2E）
npm test
```

### 运行特定类型的测试

```bash
# 仅运行单元测试
npm run test --workspaces

# 仅运行集成测试
npm run test:integration

# 仅运行 E2E 测试
npm run test:e2e
```

### 生成测试覆盖率报告

```bash
# 生成覆盖率报告
npm run test:coverage

# 查看覆盖率报告
open coverage/index.html
```

## 测试最佳实践

### 1. 单元测试

- **隔离性**: 使用 mock 隔离外部依赖
- **专注性**: 每个测试只验证一个功能点
- **可读性**: 使用描述性的测试名称
- **快速性**: 单元测试应该快速执行

示例：

```typescript
describe('AuthService', () => {
  describe('login', () => {
    it('应该在密码正确时返回 JWT token', async () => {
      // Arrange
      const loginInput = { email: 'test@example.com', password: 'password123' };
      
      // Act
      const result = await service.login(loginInput);
      
      // Assert
      expect(result).toHaveProperty('token');
      expect(result.token).toBeDefined();
    });
  });
});
```

### 2. 集成测试

- **真实性**: 使用真实的服务交互
- **完整性**: 测试完整的业务流程
- **清理**: 测试后清理测试数据
- **独立性**: 测试之间不应相互依赖

### 3. E2E 测试

- **用户视角**: 从用户角度编写测试
- **稳定性**: 使用可靠的选择器
- **等待策略**: 正确处理异步操作
- **截图**: 失败时自动截图

## 持续集成

测试在 CI/CD 流程中自动运行：

```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm test
      - run: npm run test:integration
      - run: npm run test:e2e
```

## 故障排查

### 常见问题

1. **测试超时**
   - 增加测试超时时间
   - 检查异步操作是否正确等待

2. **数据库连接失败**
   - 确认测试数据库已启动
   - 检查数据库连接配置

3. **E2E 测试不稳定**
   - 使用更可靠的等待策略
   - 增加重试次数
   - 检查网络延迟

4. **Mock 不生效**
   - 确认 mock 在测试前设置
   - 检查 mock 路径是否正确

## 贡献指南

添加新测试时：

1. 遵循现有的测试结构和命名规范
2. 确保测试覆盖核心功能
3. 编写清晰的测试描述
4. 更新相关文档

## 参考资源

- [Jest 文档](https://jestjs.io/)
- [Vitest 文档](https://vitest.dev/)
- [Playwright 文档](https://playwright.dev/)
- [Vue Test Utils 文档](https://test-utils.vuejs.org/)
- [NestJS Testing 文档](https://docs.nestjs.com/fundamentals/testing)

# 付费墙测试场景手册

## 测试准备

### 测试账号
需要准备以下测试账号：
1. **游客** - 未登录
2. **普通用户** - 已登录但未订阅
3. **基础会员** - TIER_1
4. **高级会员** - TIER_2  
5. **VIP会员** - TIER_3

### 测试文章
数据库中应该有以下测试文章：
- `public-post-id` - 公开文章 (PUBLIC)
- `paid-post-id` - 付费文章 (PAID)
- 需要创建 TIER_1, TIER_2, TIER_3 的测试文章

---

## 测试场景

### 场景 1：游客访问公开文章
**步骤：**
1. 清除浏览器 localStorage（确保未登录）
2. 访问 `http://localhost:3001/posts/public-post-id`

**预期结果：**
- ✅ 文章内容完整显示
- ✅ 没有付费墙
- ✅ 可以正常阅读

---

### 场景 2：游客访问付费文章
**步骤：**
1. 确保未登录状态
2. 访问 `http://localhost:3001/posts/paid-post-id`

**预期结果：**
- ✅ 显示付费墙组件
- ✅ 显示 🔒 图标
- ✅ 提示："此内容需要付费订阅才能查看"
- ✅ 显示两个按钮：
  - "登录查看"
  - "注册账号"
- ✅ 显示订阅优势列表

**交互测试：**
1. 点击"登录查看"按钮
   - ✅ 跳转到 `/login?redirect=/posts/paid-post-id`
   - ✅ URL 包含正确的重定向参数

2. 点击"注册账号"按钮
   - ✅ 跳转到 `/register`

---

### 场景 3：已登录但未订阅访问付费文章
**步骤：**
1. 登录一个未订阅的账号
2. 访问 `http://localhost:3001/posts/paid-post-id`

**预期结果：**
- ✅ 显示付费墙组件
- ✅ 显示 🔒 图标
- ✅ 提示："此内容需要付费订阅才能查看"
- ✅ 显示两个按钮：
  - "立即订阅"
  - "查看价格"

**交互测试：**
1. 点击"立即订阅"按钮
   - ✅ 跳转到 `/subscribe`
   - ✅ 显示会员计划列表

2. 点击"查看价格"按钮
   - ✅ 跳转到 `/subscribe`（已修复，不再404）

---

### 场景 4：基础会员访问高级内容
**步骤：**
1. 登录一个 TIER_1 会员账号
2. 访问一个 TIER_2 或 TIER_3 的文章

**预期结果：**
- ✅ 显示付费墙组件
- ✅ 显示 🔒 图标
- ✅ 提示："您当前的会员等级不足，需要升级到 高级会员"
- ✅ 显示"升级会员"按钮

**交互测试：**
1. 点击"升级会员"按钮
   - ✅ 跳转到 `/upgrade`
   - ✅ 自动重定向到 `/subscribe`
   - ✅ 显示会员计划，当前等级被标记

---

### 场景 5：会员访问对应等级内容
**步骤：**
1. 登录一个 TIER_2 会员账号
2. 访问 TIER_1 或 TIER_2 的文章

**预期结果：**
- ✅ 文章内容完整显示
- ✅ 没有付费墙
- ✅ 可以正常阅读

---

### 场景 6：登录重定向流程
**步骤：**
1. 游客访问付费文章 `/posts/paid-post-id`
2. 点击"登录查看"
3. 在登录页面输入凭据并登录

**预期结果：**
- ✅ 登录成功后自动跳转回 `/posts/paid-post-id`
- ✅ 如果有订阅，显示完整内容
- ✅ 如果没有订阅，显示订阅付费墙

---

### 场景 7：订阅流程
**步骤：**
1. 已登录用户访问 `/subscribe`
2. 选择一个会员计划
3. 点击"立即订阅"

**预期结果：**
- ✅ 显示三个会员等级卡片
- ✅ TIER_2 标记为"推荐"
- ✅ 每个卡片显示价格和功能列表
- ✅ 点击订阅后调用 GraphQL mutation
- ✅ 返回支付链接（模拟环境可能失败）

---

### 场景 8：文章列表中的权限标识
**步骤：**
1. 访问首页 `http://localhost:3001`
2. 查看文章列表

**预期结果：**
- ✅ 付费文章显示徽章（"付费"、"会员"等）
- ✅ 公开文章没有徽章
- ⚠️ 当前缺少锁图标预览（可选改进）

---

## 浏览器控制台检查

### 检查认证状态
打开浏览器控制台，执行：
```javascript
// 检查 localStorage
console.log('Token:', localStorage.getItem('auth_token'));
console.log('Refresh Token:', localStorage.getItem('refresh_token'));

// 检查 Pinia store（需要 Vue DevTools）
// 查看 auth store 的状态
```

### 检查 GraphQL 请求
1. 打开 Network 标签
2. 筛选 XHR/Fetch 请求
3. 查看发送到 `/graphql` 的请求
4. 验证：
   - 查询文章时是否包含 `accessLevel`
   - 查询订阅状态的请求
   - 创建订单的 mutation

---

## 常见问题排查

### 问题 1：付费墙不显示
**可能原因：**
- `accessLevel` 为 `PUBLIC`
- `canAccessContent()` 返回 true
- PostContent 组件未正确传递 props

**检查方法：**
```javascript
// 在浏览器控制台
console.log('Access Level:', document.querySelector('.post-content')?.__vueParentComponent?.props?.accessLevel);
```

### 问题 2：登录后没有重定向
**可能原因：**
- URL 中缺少 `redirect` 参数
- 登录逻辑未处理 redirect

**检查方法：**
查看登录页面的 URL 是否包含 `?redirect=...`

### 问题 3：订阅状态未更新
**可能原因：**
- 登录后未调用 `loadSubscriptionStatus()`
- GraphQL 查询失败
- 后端未返回订阅数据

**检查方法：**
```javascript
// 查看 Network 标签中的 subscriptionStatus 查询
// 检查返回的数据结构
```

---

## 自动化测试建议

### E2E 测试用例
```typescript
// tests/e2e/paywall-flow.test.ts
describe('Paywall Flow', () => {
  it('should show paywall for guest users', async () => {
    await page.goto('/posts/paid-post-id');
    await expect(page.locator('.paywall')).toBeVisible();
    await expect(page.locator('text=登录查看')).toBeVisible();
  });

  it('should redirect to login with correct redirect param', async () => {
    await page.goto('/posts/paid-post-id');
    await page.click('text=登录查看');
    await expect(page).toHaveURL(/\/login\?redirect=/);
  });

  it('should show subscription paywall for logged-in users', async () => {
    // 先登录
    await loginAsUser('test@example.com', 'password');
    await page.goto('/posts/paid-post-id');
    await expect(page.locator('text=立即订阅')).toBeVisible();
  });
});
```

---

## 测试检查清单

### 基础功能
- [ ] 游客访问公开文章 - 正常显示
- [ ] 游客访问付费文章 - 显示付费墙
- [ ] 登录按钮包含正确的重定向参数
- [ ] 注册按钮正常跳转

### 认证流程
- [ ] 登录成功后重定向到原页面
- [ ] 登录后自动加载订阅状态
- [ ] 登出后清除认证信息

### 订阅流程
- [ ] 未登录访问订阅页面重定向到登录
- [ ] 已登录显示会员计划列表
- [ ] 选择计划创建订单
- [ ] 当前会员等级正确标记

### 权限检查
- [ ] PUBLIC 内容所有人可访问
- [ ] PAID 内容需要任何订阅
- [ ] TIER_1 内容需要对应等级
- [ ] TIER_2 内容需要对应等级
- [ ] TIER_3 内容需要对应等级
- [ ] 等级不足显示升级提示

### 用户体验
- [ ] 付费墙样式美观
- [ ] 按钮文案清晰
- [ ] 加载状态显示
- [ ] 错误提示友好

---

## 修复记录

### ✅ 已修复
1. **Paywall 组件登录重定向** - 添加了 `goToLogin()` 方法，包含当前页面的重定向参数
2. **查看价格按钮404** - 改为跳转到 `/subscribe` 而不是不存在的 `/pricing`

### 🔄 待改进
1. 文章列表添加权限预览图标
2. 添加试读功能（显示部分内容）
3. 订阅到期提醒
4. 更友好的错误处理

---

## 总结

当前的付费墙系统已经具备完整的功能：
- ✅ 多场景权限检查
- ✅ 智能的用户引导
- ✅ 完整的订阅流程
- ✅ 会员等级体系

主要改进点：
- ✅ 修复了登录重定向
- ✅ 修复了价格页面404
- 🔄 可以进一步优化用户体验

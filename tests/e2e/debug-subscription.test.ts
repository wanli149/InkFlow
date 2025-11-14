import { test, expect } from '@playwright/test';

test('调试订阅状态', async ({ page }) => {
  const THEME_URL = 'http://localhost:3000';
  const TEST_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ0ZXN0LXVzZXItaWQiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJ1c2VybmFtZSI6InRlc3R1c2VyIiwicm9sZSI6IlVTRVIiLCJpYXQiOjE3NjI3NTc0ODQsImV4cCI6MTc2MzM2MjI4NH0.0RgqUbvM4jhuC7-JBbIQNtw_Vo5ZAvX_NgFKJyLSrN4';

  // 监听控制台
  page.on('console', msg => {
    console.log(`[${msg.type()}]:`, msg.text());
  });

  // 监听 GraphQL 请求和响应
  page.on('request', request => {
    if (request.url().includes('/graphql')) {
      const data = request.postDataJSON();
      if (data?.operationName === 'GetSubscriptionStatus' || data?.operationName === 'Me') {
        console.log('GraphQL 请求:', data.operationName);
      }
    }
  });

  page.on('response', async response => {
    if (response.url().includes('/graphql')) {
      try {
        const json = await response.json();
        const opName = response.request().postDataJSON()?.operationName;
        if (opName === 'GetSubscriptionStatus' || opName === 'Me') {
          console.log(`GraphQL 响应 [${opName}]:`, JSON.stringify(json, null, 2));
        }
      } catch (e) {}
    }
  });

  // 设置 token
  await page.goto(THEME_URL);
  await page.evaluate((token) => {
    localStorage.setItem('auth_token', token);
    console.log('Token 已设置');
  }, TEST_TOKEN);

  // 重新加载
  console.log('重新加载页面...');
  await page.reload();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(5000); // 等待所有查询完成

  // 检查用户状态
  const isLoggedIn = await page.locator('button:has-text("testuser")').isVisible().catch(() => false);
  console.log('用户是否登录:', isLoggedIn);

  // 访问付费文章
  console.log('访问付费文章...');
  await page.goto(`${THEME_URL}/posts/paid-post-id`);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // 检查付费墙
  const paywallVisible = await page.locator('.paywall').isVisible().catch(() => false);
  console.log('付费墙是否显示:', paywallVisible);

  // 检查页面内容
  const pageContent = await page.content();
  console.log('页面是否包含"登录查看":', pageContent.includes('登录查看'));
  console.log('页面是否包含"testuser":', pageContent.includes('testuser'));

  // 截图
  await page.screenshot({ path: 'tests/e2e/test-results/debug-subscription.png', fullPage: true });
});

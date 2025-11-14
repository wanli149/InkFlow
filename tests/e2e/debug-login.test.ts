import { test, expect } from '@playwright/test';

test('调试登录功能', async ({ page }) => {
  const THEME_URL = 'http://localhost:3000';
  const TEST_USER_EMAIL = 'test@example.com';
  const TEST_USER_PASSWORD = 'password123';

  // 监听控制台消息
  page.on('console', msg => {
    console.log(`浏览器控制台 [${msg.type()}]:`, msg.text());
  });

  // 监听所有网络请求
  page.on('request', request => {
    if (request.url().includes('/graphql')) {
      console.log('GraphQL 请求:', request.method(), request.postDataJSON());
    }
  });

  // 监听所有网络响应
  page.on('response', async response => {
    if (response.url().includes('/graphql')) {
      try {
        const json = await response.json();
        console.log('GraphQL 响应:', JSON.stringify(json, null, 2));
      } catch (e) {
        console.log('无法解析 GraphQL 响应');
      }
    }
  });

  // 访问登录页
  await page.goto(`${THEME_URL}/login`);
  await page.waitForLoadState('networkidle');

  console.log('当前 URL:', page.url());

  // 填写表单
  await page.fill('#email', TEST_USER_EMAIL);
  await page.fill('#password', TEST_USER_PASSWORD);

  console.log('表单已填写，准备点击登录按钮');

  // 点击登录
  await page.click('button[type="submit"]');

  // 等待一段时间观察
  await page.waitForTimeout(5000);

  console.log('登录后 URL:', page.url());

  // 检查 localStorage
  const token = await page.evaluate(() => localStorage.getItem('auth_token'));
  console.log('localStorage auth_token:', token ? '存在' : '不存在');

  // 检查是否有错误消息
  const errorMsg = await page.locator('.error-message').textContent().catch(() => '无');
  console.log('错误消息:', errorMsg);

  // 截图
  await page.screenshot({ path: 'tests/e2e/test-results/debug-login.png', fullPage: true });
});

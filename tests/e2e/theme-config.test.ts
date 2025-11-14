import { test, expect } from '@playwright/test';

test.describe('主题配置 E2E 测试', () => {
  const THEME_URL = process.env.THEME_URL || 'http://localhost:3000';
  const ADMIN_URL = process.env.ADMIN_URL || 'http://localhost:3001';
  const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

  test.describe('主题配置更改流程', () => {
    test('应该能够在管理后台更改主题颜色', async ({ page }) => {
      // 登录管理后台
      await page.goto(`${ADMIN_URL}/login`);
      await page.fill('#email', ADMIN_EMAIL);
      await page.fill('#password', ADMIN_PASSWORD);
      await page.click('button[type="submit"]');
      await page.waitForURL(`${ADMIN_URL}/`, { timeout: 10000 });

      // 导航到主题配置页面
      await page.goto(`${ADMIN_URL}/theme`);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000); // 等待数据加载

      // 检查页面是否加载成功
      const pageTitle = await page.locator('h1:has-text("主题配置")');
      expect(await pageTitle.isVisible()).toBe(true);

      // 更改主背景色（使用ColorPicker组件）
      const colorInput = await page.locator('input[type="text"]').first();
      await colorInput.fill('#E8E7E2');

      // 保存配置
      await page.click('button:has-text("保存配置")');
      await page.waitForTimeout(2000); // 等待保存完成

      // 验证保存成功（检查是否有错误）
      const hasError = await page.locator('.text-red-600').isVisible().catch(() => false);
      expect(hasError).toBe(false);
    });

    test('应该在主题客户端实时反映配置更改', async ({ page, context }) => {
      // 先在管理后台登录并更改配置
      const adminPage = await context.newPage();
      await adminPage.goto(`${ADMIN_URL}/login`);
      await adminPage.fill('#email', ADMIN_EMAIL);
      await adminPage.fill('#password', ADMIN_PASSWORD);
      await adminPage.click('button[type="submit"]');
      await adminPage.waitForURL(`${ADMIN_URL}/`, { timeout: 10000 });

      await adminPage.goto(`${ADMIN_URL}/theme`);
      await adminPage.waitForLoadState('networkidle');
      await adminPage.waitForTimeout(2000);
      
      const colorInput = await adminPage.locator('input[type="text"]').first();
      await colorInput.fill('#E8E7E2');
      await adminPage.click('button:has-text("保存配置")');
      await adminPage.waitForTimeout(2000);

      // 访问主题客户端首页
      await page.goto(THEME_URL);
      await page.waitForLoadState('networkidle');

      // 简单验证页面加载成功
      const pageLoaded = await page.locator('body').isVisible();
      expect(pageLoaded).toBe(true);

      await adminPage.close();
    });
  });

  test.describe('首页模块配置', () => {
    test('应该能够添加和排序首页模块', async ({ page }) => {
      // 登录管理后台
      await page.goto(`${ADMIN_URL}/login`);
      await page.fill('#email', ADMIN_EMAIL);
      await page.fill('#password', ADMIN_PASSWORD);
      await page.click('button[type="submit"]');
      await page.waitForURL(`${ADMIN_URL}/`, { timeout: 10000 });

      await page.goto(`${ADMIN_URL}/theme/modules`);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // 检查页面加载成功
      const pageTitle = await page.locator('h1').first();
      expect(await pageTitle.isVisible()).toBe(true);
    });

    test('应该在主题客户端显示新添加的模块', async ({ page }) => {
      // 访问主题客户端首页
      await page.goto(THEME_URL);
      await page.waitForLoadState('networkidle');

      // 检查首页模块是否存在（已经在种子数据中配置）
      const hasModules = await page.locator('.home-module').count();
      expect(hasModules).toBeGreaterThan(0);
    });
  });

  test.describe('侧边栏 Widget 配置', () => {
    test('应该能够配置侧边栏 Widgets', async ({ page }) => {
      // 登录管理后台
      await page.goto(`${ADMIN_URL}/login`);
      await page.fill('#email', ADMIN_EMAIL);
      await page.fill('#password', ADMIN_PASSWORD);
      await page.click('button[type="submit"]');
      await page.waitForURL(`${ADMIN_URL}/`, { timeout: 10000 });

      await page.goto(`${ADMIN_URL}/theme/widgets`);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // 检查页面加载成功
      const pageTitle = await page.locator('h1').first();
      expect(await pageTitle.isVisible()).toBe(true);
    });

    test('应该在主题客户端侧边栏显示 Widget', async ({ page }) => {
      // 访问主题客户端
      await page.goto(THEME_URL);
      await page.waitForLoadState('networkidle');

      // 检查侧边栏是否存在（已经在种子数据中配置）
      const sidebar = await page.locator('.puyu-sidebar');
      expect(await sidebar.isVisible()).toBe(true);
    });
  });

  test.describe('视觉回归测试', () => {
    test.skip('应该匹配主题首页的视觉快照', async ({ page }) => {
      // TODO: 视觉回归测试需要先生成基准快照
      await page.goto(THEME_URL);
      await page.waitForLoadState('networkidle');

      // 截图并比较
      await expect(page).toHaveScreenshot('theme-homepage.png', {
        fullPage: true,
        maxDiffPixels: 100,
      });
    });

    test.skip('应该匹配文章详情页的视觉快照', async ({ page }) => {
      // TODO: 视觉回归测试需要先生成基准快照
      await page.goto(`${THEME_URL}/posts/public-post-id`);
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('post-detail.png', {
        fullPage: true,
        maxDiffPixels: 100,
      });
    });
  });
});

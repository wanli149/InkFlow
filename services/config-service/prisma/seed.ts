import { PrismaClient } from '../node_modules/.prisma/config-client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始配置服务种子数据...');

  // 1. 创建网站基本设置
  await prisma.siteSettings.upsert({
    where: { key: 'basic_settings' },
    update: {},
    create: {
      key: 'basic_settings',
      settings: {
        siteName: '墨流博客',
        siteDescription: '一个现代化的内容发布平台',
        siteUrl: 'http://localhost:3000',
        siteKeywords: '博客,技术,编程,GraphQL,TypeScript',
        siteLogo: '/images/logo.png',
        siteFavicon: '/favicon.ico',
        siteOgImage: '/images/og-image.jpg',
        adminEmail: 'admin@inkflow.com',
        postsPerPage: 10,
        enableComments: true,
        enableRegistration: true,
        maintenanceMode: false,
      },
    },
  });

  await prisma.siteSettings.upsert({
    where: { key: 'social_media' },
    update: {},
    create: {
      key: 'social_media',
      settings: {
        twitter: 'https://twitter.com/inkflow',
        github: 'https://github.com/inkflow',
        linkedin: 'https://linkedin.com/company/inkflow',
        facebook: 'https://facebook.com/inkflow',
        instagram: 'https://instagram.com/inkflow',
        youtube: 'https://youtube.com/@inkflow',
      },
    },
  });

  await prisma.siteSettings.upsert({
    where: { key: 'seo_settings' },
    update: {},
    create: {
      key: 'seo_settings',
      settings: {
        enableSitemap: true,
        enableRobotsTxt: true,
        googleAnalyticsId: '',
        baiduAnalyticsId: '',
        googleSearchConsole: '',
        baiduSearchConsole: '',
      },
    },
  });

  // 导航设置
  await prisma.siteSettings.upsert({
    where: { key: 'navigation_settings' },
    update: {},
    create: {
      key: 'navigation_settings',
      settings: {
        header: {
          items: [
            {
              id: 'nav-home',
              type: 'link',
              label: '首页',
              url: '/',
              icon: null,
              target: '_self',
              order: 1,
              visible: true,
            },
            {
              id: 'nav-posts',
              type: 'link',
              label: '文章',
              url: '/posts',
              icon: null,
              target: '_self',
              order: 2,
              visible: true,
            },
            {
              id: 'nav-archive',
              type: 'link',
              label: '归档',
              url: '/archive',
              icon: null,
              target: '_self',
              order: 3,
              visible: true,
            },
            {
              id: 'nav-pages',
              type: 'pages',
              label: '页面',
              url: null,
              icon: null,
              target: '_self',
              order: 4,
              visible: true,
            },
          ],
          style: {
            preset: 'default',
            layout: 'horizontal',
            height: 'normal',
            maxWidth: 'container',
            background: {
              type: 'solid',
              color: '#ffffff',
              opacity: 1,
              blurIntensity: 10,
            },
            border: {
              enabled: true,
              position: 'bottom',
              color: '#e5e7eb',
              width: 1,
            },
            shadow: {
              enabled: false,
              size: 'sm',
            },
            sticky: {
              enabled: true,
              hideOnScrollDown: false,
              showOnScrollUp: true,
              shrinkOnScroll: false,
              offset: 0,
            },
            animation: {
              enabled: true,
              itemHover: 'underline',
              dropdownTransition: 'fade',
              duration: 200,
            },
            typography: {
              fontSize: 'base',
              fontWeight: 'medium',
              textTransform: 'none',
              letterSpacing: 'normal',
            },
            colors: {
              text: '#1f2937',
              textHover: '#3b82f6',
              textActive: '#2563eb',
              accent: '#3b82f6',
            },
          },
        },
        announcement: {
          enabled: false,
          content: '',
          link: '',
          dismissible: true,
          showIcon: true,
          icon: 'i-heroicons-megaphone',
          style: {
            background: '#3b82f6',
            textColor: '#ffffff',
            borderColor: '#2563eb',
            position: 'top',
            animation: 'slide',
          },
        },
        footer: {
          layout: 'multi-column',
          columns: [
            {
              id: 'footer-about',
              title: '关于',
              type: 'links',
              order: 1,
              visible: true,
              width: 'auto',
              links: [
                {
                  id: 'link-about',
                  label: '关于我们',
                  url: '/about',
                  icon: null,
                  target: '_self',
                  order: 1,
                  visible: true,
                },
                {
                  id: 'link-contact',
                  label: '联系我们',
                  url: '/contact',
                  icon: null,
                  target: '_self',
                  order: 2,
                  visible: true,
                },
              ],
            },
            {
              id: 'footer-legal',
              title: '法律',
              type: 'links',
              order: 2,
              visible: true,
              width: 'auto',
              links: [
                {
                  id: 'link-privacy',
                  label: '隐私政策',
                  url: '/privacy',
                  icon: null,
                  target: '_self',
                  order: 1,
                  visible: true,
                },
                {
                  id: 'link-terms',
                  label: '服务条款',
                  url: '/terms',
                  icon: null,
                  target: '_self',
                  order: 2,
                  visible: true,
                },
              ],
            },
            {
              id: 'footer-friends',
              title: '友情链接',
              type: 'friend-links',
              order: 3,
              visible: true,
              width: 'auto',
              links: [],
            },
          ],
          style: {
            background: '#f9fafb',
            textColor: '#6b7280',
            borderTop: true,
            padding: 'lg',
          },
          showSocialMedia: true,
          showFriendLinks: true,
          showCopyright: true,
          showBeian: true,
        },
        mobile: {
          menuStyle: 'slide',
          showSearch: true,
          showSocialMedia: true,
          hamburgerStyle: 'default',
        },
      },
    },
  });

  console.log('✅ 网站基本设置创建完成');

  // 2. 创建首页模块配置
  await prisma.siteSettings.upsert({
    where: { key: 'home_modules_settings' },
    update: {},
    create: {
      key: 'home_modules_settings',
      settings: {
        modules: [
          {
            id: 'hero',
            type: 'hero',
            enabled: true,
            order: 1,
            config: {
              title: '欢迎来到墨流',
              subtitle: '探索优质内容，分享知识与见解',
              backgroundImage: '/images/hero-bg.jpg',
              showSearchBar: true,
            },
          },
          {
            id: 'featured-posts',
            type: 'featured-posts',
            enabled: true,
            order: 2,
            config: {
              title: '精选文章',
              limit: 6,
              layout: 'grid',
            },
          },
          {
            id: 'latest-posts',
            type: 'latest-posts',
            enabled: true,
            order: 3,
            config: {
              title: '最新文章',
              limit: 10,
              showExcerpt: true,
            },
          },
        ],
      },
    },
  });

  // 3. 创建 Widget 配置
  await prisma.siteSettings.upsert({
    where: { key: 'widget_settings' },
    update: {},
    create: {
      key: 'widget_settings',
      settings: {
        sidebar: {
          enabled: true,
          position: 'right',
          widgets: [
          {
            id: 'search',
            type: 'search',
            enabled: true,
            order: 1,
            config: {
              placeholder: '搜索文章...',
            },
          },
          {
            id: 'author-card',
            type: 'author-card',
            enabled: true,
            order: 2,
            config: {
              showAvatar: true,
              showBio: true,
              showStats: true,
              showSocial: true,
              showFollowButton: true,
            },
          },
          {
            id: 'hot-posts',
            type: 'hot-posts',
            enabled: true,
            order: 3,
            config: {
              title: '热门文章',
              limit: 5,
              timeRange: 'week',
            },
          },
          {
            id: 'categories',
            type: 'categories',
            enabled: true,
            order: 4,
            config: {
              title: '分类目录',
              showCount: true,
              layout: 'list',
            },
          },
          {
            id: 'tag-cloud',
            type: 'tag-cloud',
            enabled: true,
            order: 5,
            config: {
              title: '标签云',
              maxTags: 30,
              minTags: 1,
              colorScheme: 'gradient',
              sortBy: 'popular',
            },
          },
          {
            id: 'ad-sidebar',
            type: 'ad',
            enabled: false,
            order: 6,
            config: {
              slotId: 'sidebar-ad',
            },
          },
        ],
        },
      },
    },
  });

  // 4. 创建社交管理配置
  await prisma.siteSettings.upsert({
    where: { key: 'social_settings' },
    update: {},
    create: {
      key: 'social_settings',
      settings: {
        accounts: {
          twitter: {
            url: 'https://twitter.com/inkflow',
            enabled: true,
            autoPost: false,
          },
          facebook: {
            url: 'https://facebook.com/inkflow',
            enabled: true,
            autoPost: false,
          },
          github: {
            url: 'https://github.com/inkflow',
            enabled: true,
          },
          instagram: {
            url: 'https://instagram.com/inkflow',
            enabled: true,
          },
          linkedin: {
            url: 'https://linkedin.com/company/inkflow',
            enabled: true,
          },
          youtube: {
            url: 'https://youtube.com/@inkflow',
            enabled: true,
          },
          wechat: {
            qrCode: '/images/wechat-qr.jpg',
            enabled: false,
          },
        },
        push: {
          wechatOfficialAccount: {
            enabled: false,
            appId: '',
            appSecret: '',
          },
          wechatMiniProgram: {
            enabled: false,
            appId: '',
            appSecret: '',
          },
        },
        autoPublish: {
          enabled: false,
          platforms: [],
          template: '{{title}} - {{excerpt}} {{url}}',
        },
      },
    },
  });

  // 5. 创建璞玉主题设置（仅保留样式配置）
  await prisma.themeSettings.upsert({
    where: { themeId: 'puyu' },
    update: {},
    create: {
      themeId: 'puyu',
      configJson: {
        // 颜色主题
        colors: {
          primaryBackground: '#F8F7F2',
          secondaryBackground: '#FFFFFF',
          headingText: '#1F1F1F',
          accentColor: '#3A5F5B',
          borderColor: '#EAEAEA',
        },
        // 排版设置
        typography: {
          fontStack: 'system-serif',
          customFontCss: null,
          baseFontSize: 17,
          baseLineHeight: 1.8,
          headingStyle: 'classic',
        },
        // 布局设置
        layout: {
          contentMaxWidth: 720,
          sidebarEnabled: true,
          borderRadius: 6,
          shadowIntensity: 'subtle',
          transitionSpeed: 300,
          hoverEffect: 'lift-shadow',
          smoothScrollEnabled: true,
        },
      },
    },
  });

  console.log('✅ 配置设置创建完成');

  // 6. 创建友情链接
  const friendLinks = [
    {
      name: 'Vue.js',
      url: 'https://vuejs.org',
      description: '渐进式 JavaScript 框架',
      logo: 'https://vuejs.org/images/logo.png',
      order: 1,
    },
    {
      name: 'NestJS',
      url: 'https://nestjs.com',
      description: '用于构建高效、可扩展的 Node.js 服务器端应用程序的框架',
      logo: 'https://nestjs.com/img/logo-small.svg',
      order: 2,
    },
    {
      name: 'GraphQL',
      url: 'https://graphql.org',
      description: 'API 查询语言',
      logo: 'https://graphql.org/img/logo.svg',
      order: 3,
    },
    {
      name: 'Prisma',
      url: 'https://www.prisma.io',
      description: '下一代 Node.js 和 TypeScript ORM',
      logo: 'https://www.prisma.io/images/favicon-32x32.png',
      order: 4,
    },
    {
      name: 'TypeScript',
      url: 'https://www.typescriptlang.org',
      description: 'JavaScript 的超集',
      logo: 'https://www.typescriptlang.org/favicon-32x32.png',
      order: 5,
    },
  ];

  for (const link of friendLinks) {
    await prisma.friendLink.upsert({
      where: { id: `friend-link-${link.order}` },
      update: {},
      create: {
        id: `friend-link-${link.order}`,
        ...link,
      },
    });
  }

  console.log('✅ 友情链接创建完成');

  // 4. 创建广告位
  await prisma.adSlot.upsert({
    where: { slotId: 'header-banner' },
    update: {},
    create: {
      slotId: 'header-banner',
      name: '顶部横幅广告',
      adCode: '<div class="ad-placeholder">顶部横幅广告位 (728x90)</div>',
      isActive: false,
    },
  });

  await prisma.adSlot.upsert({
    where: { slotId: 'sidebar-ad' },
    update: {},
    create: {
      slotId: 'sidebar-ad',
      name: '侧边栏广告',
      adCode: '<div class="ad-placeholder">侧边栏广告位 (300x250)</div>',
      isActive: false,
    },
  });

  await prisma.adSlot.upsert({
    where: { slotId: 'content-middle' },
    update: {},
    create: {
      slotId: 'content-middle',
      name: '内容中部广告',
      adCode: '<div class="ad-placeholder">内容中部广告位 (728x90)</div>',
      isActive: false,
    },
  });

  await prisma.adSlot.upsert({
    where: { slotId: 'footer-banner' },
    update: {},
    create: {
      slotId: 'footer-banner',
      name: '底部横幅广告',
      adCode: '<div class="ad-placeholder">底部横幅广告位 (728x90)</div>',
      isActive: false,
    },
  });

  console.log('✅ 广告位创建完成');

  console.log('\n📊 配置服务种子数据摘要:');
  console.log(`- 网站设置: 7 项 (基本设置、社交媒体、SEO、导航、首页模块、Widget、社交管理)`);
  console.log(`- 主题配置: 1 个 (璞玉主题 - 纯样式)`);
  console.log(`- 友情链接: ${friendLinks.length} 个`);
  console.log(`- 广告位: 4 个`);
}

main()
  .catch((e) => {
    console.error('❌ 种子数据失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

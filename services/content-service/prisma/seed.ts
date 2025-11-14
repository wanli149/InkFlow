import { PrismaClient } from '../node_modules/.prisma/content-client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始种子数据...');

  // 创建分类
  const techCategory = await prisma.category.upsert({
    where: { slug: 'technology' },
    update: {},
    create: {
      name: '技术',
      slug: 'technology',
      description: '技术相关文章',
      order: 1,
    },
  });

  const lifestyleCategory = await prisma.category.upsert({
    where: { slug: 'lifestyle' },
    update: {},
    create: {
      name: '生活',
      slug: 'lifestyle',
      description: '生活方式相关文章',
      order: 2,
    },
  });

  const programmingCategory = await prisma.category.upsert({
    where: { slug: 'programming' },
    update: {},
    create: {
      name: '编程',
      slug: 'programming',
      description: '编程技术文章',
      order: 1,
      parentId: techCategory.id,
    },
  });

  console.log('✅ 分类创建完成');

  // 创建标签
  const jsTag = await prisma.tag.upsert({
    where: { slug: 'javascript' },
    update: {},
    create: {
      name: 'JavaScript',
      slug: 'javascript',
    },
  });

  const tsTag = await prisma.tag.upsert({
    where: { slug: 'typescript' },
    update: {},
    create: {
      name: 'TypeScript',
      slug: 'typescript',
    },
  });

  const nodeTag = await prisma.tag.upsert({
    where: { slug: 'nodejs' },
    update: {},
    create: {
      name: 'Node.js',
      slug: 'nodejs',
    },
  });

  const graphqlTag = await prisma.tag.upsert({
    where: { slug: 'graphql' },
    update: {},
    create: {
      name: 'GraphQL',
      slug: 'graphql',
    },
  });

  console.log('✅ 标签创建完成');

  // 创建示例文章
  // 注意：这里使用固定的 authorId，实际应该从 Auth Service 获取
  const adminAuthorId = '00000000-0000-0000-0000-000000000001'; // 占位符

  const post1 = await prisma.post.upsert({
    where: { slug: 'getting-started-with-graphql' },
    update: {},
    create: {
      title: 'GraphQL 入门指南',
      slug: 'getting-started-with-graphql',
      content: `
        <h2>什么是 GraphQL？</h2>
        <p>GraphQL 是一种用于 API 的查询语言，由 Facebook 开发。它提供了一种更高效、强大和灵活的替代 REST 的方案。</p>
        
        <h2>核心概念</h2>
        <ul>
          <li>Schema 定义</li>
          <li>Query 查询</li>
          <li>Mutation 变更</li>
          <li>Subscription 订阅</li>
        </ul>
        
        <h2>优势</h2>
        <p>GraphQL 允许客户端精确指定需要的数据，避免了过度获取或获取不足的问题。</p>
      `,
      excerpt: 'GraphQL 是一种用于 API 的查询语言，本文将介绍 GraphQL 的核心概念和优势。',
      status: 'PUBLISHED',
      authorId: adminAuthorId,
      categoryId: programmingCategory.id,
      metaTitle: 'GraphQL 入门指南 - 墨流 InkFlow',
      metaDescription: '学习 GraphQL 的基础知识，了解如何使用 GraphQL 构建现代化的 API。',
      publishedAt: new Date('2024-01-15'),
      resourceLinks: {
        create: [
          {
            title: 'GraphQL 官方文档',
            platform: 'EXTERNAL',
            url: 'https://graphql.org/',
            description: 'GraphQL 官方网站和文档',
            isFree: true,
            requireAd: false,
            requireAdForRepeat: false,
            dailyViewLimit: 5,
          },
        ],
      },
    },
  });

  // 关联标签
  await prisma.postTag.createMany({
    data: [
      { postId: post1.id, tagId: graphqlTag.id },
      { postId: post1.id, tagId: tsTag.id },
    ],
    skipDuplicates: true,
  });

  const post2 = await prisma.post.upsert({
    where: { slug: 'typescript-best-practices' },
    update: {},
    create: {
      title: 'TypeScript 最佳实践',
      slug: 'typescript-best-practices',
      content: `
        <h2>为什么使用 TypeScript？</h2>
        <p>TypeScript 为 JavaScript 添加了静态类型系统，帮助开发者在编译时发现错误。</p>
        
        <h2>最佳实践</h2>
        <ol>
          <li>启用严格模式</li>
          <li>使用接口定义数据结构</li>
          <li>避免使用 any 类型</li>
          <li>利用类型推断</li>
          <li>使用枚举管理常量</li>
        </ol>
        
        <h2>高级特性</h2>
        <p>TypeScript 提供了泛型、装饰器、命名空间等高级特性，让代码更加健壮和可维护。</p>
      `,
      excerpt: '本文介绍 TypeScript 开发中的最佳实践，帮助你写出更好的 TypeScript 代码。',
      status: 'PUBLISHED',
      authorId: adminAuthorId,
      categoryId: programmingCategory.id,
      metaTitle: 'TypeScript 最佳实践 - 墨流 InkFlow',
      metaDescription: '学习 TypeScript 的最佳实践，提升代码质量和开发效率。',
      publishedAt: new Date('2024-01-20'),
      resourceLinks: {
        create: [
          {
            title: 'TypeScript 官方手册',
            platform: 'EXTERNAL',
            url: 'https://www.typescriptlang.org/docs/',
            description: 'TypeScript 官方文档',
            isFree: true,
            requireAd: false,
            requireAdForRepeat: false,
            dailyViewLimit: 5,
          },
          {
            title: 'TypeScript 配置示例',
            platform: 'DOWNLOAD',
            url: '/downloads/tsconfig-example.json',
            description: '下载 TypeScript 配置文件示例',
            isFree: false,
            requireAd: false,
            requireAdForRepeat: true,
            directPrice: 9.9,
            pointsPrice: 10,
            dailyViewLimit: 5,
          },
        ],
      },
    },
  });

  await prisma.postTag.createMany({
    data: [
      { postId: post2.id, tagId: tsTag.id },
      { postId: post2.id, tagId: jsTag.id },
    ],
    skipDuplicates: true,
  });

  const post3 = await prisma.post.upsert({
    where: { slug: 'nodejs-microservices-architecture' },
    update: {},
    create: {
      title: 'Node.js 微服务架构实践',
      slug: 'nodejs-microservices-architecture',
      content: `
        <h2>微服务架构概述</h2>
        <p>微服务架构是一种将应用程序构建为一组小型服务的方法，每个服务运行在自己的进程中。</p>
        
        <h2>Node.js 在微服务中的优势</h2>
        <ul>
          <li>轻量级和高性能</li>
          <li>丰富的生态系统</li>
          <li>异步非阻塞 I/O</li>
          <li>容易水平扩展</li>
        </ul>
        
        <h2>实践案例</h2>
        <p>本文将通过一个实际案例，展示如何使用 NestJS 和 GraphQL Federation 构建微服务系统。</p>
      `,
      excerpt: '深入探讨如何使用 Node.js 构建微服务架构，包含实践案例和最佳实践。',
      status: 'PUBLISHED',
      authorId: adminAuthorId,
      categoryId: programmingCategory.id,
      metaTitle: 'Node.js 微服务架构实践 - 墨流 InkFlow',
      metaDescription: '学习如何使用 Node.js 构建可扩展的微服务架构。',
      publishedAt: new Date('2024-01-25'),
    },
  });

  await prisma.postTag.createMany({
    data: [
      { postId: post3.id, tagId: nodeTag.id },
      { postId: post3.id, tagId: tsTag.id },
      { postId: post3.id, tagId: graphqlTag.id },
    ],
    skipDuplicates: true,
  });

  console.log('✅ 文章创建完成');

  // 创建示例评论
  const testUserId1 = '00000000-0000-0000-0000-000000000002';
  const testUserId2 = '00000000-0000-0000-0000-000000000003';

  await prisma.comment.createMany({
    data: [
      {
        postId: post1.id,
        authorId: testUserId1,
        authorName: '张三',
        authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhang',
        content: '这篇文章写得很好，对 GraphQL 的介绍很清晰！',
        status: 'APPROVED',
        createdAt: new Date('2024-01-16'),
      },
      {
        postId: post1.id,
        authorId: testUserId2,
        authorName: '李四',
        authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=li',
        content: '感谢分享，正好在学习 GraphQL，这篇文章帮助很大。',
        status: 'APPROVED',
        createdAt: new Date('2024-01-17'),
      },
      {
        postId: post2.id,
        authorId: testUserId1,
        authorName: '张三',
        authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhang',
        content: 'TypeScript 的最佳实践总结得很全面，收藏了！',
        status: 'APPROVED',
        createdAt: new Date('2024-01-21'),
      },
      {
        postId: post2.id,
        authorId: testUserId2,
        authorName: '李四',
        authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=li',
        content: '严格模式确实很重要，能避免很多潜在的问题。',
        status: 'APPROVED',
        createdAt: new Date('2024-01-22'),
      },
      {
        postId: post3.id,
        authorId: testUserId1,
        authorName: '张三',
        authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhang',
        content: '微服务架构的实践案例很有参考价值，期待更多内容！',
        status: 'APPROVED',
        createdAt: new Date('2024-01-26'),
      },
    ],
    skipDuplicates: true,
  });

  // 更新文章的评论数
  await prisma.post.update({
    where: { id: post1.id },
    data: { commentCount: 2 },
  });

  await prisma.post.update({
    where: { id: post2.id },
    data: { commentCount: 2 },
  });

  await prisma.post.update({
    where: { id: post3.id },
    data: { commentCount: 1 },
  });

  console.log('✅ 评论创建完成');

  // 创建静态页面（不显示在导航菜单中，只在页脚显示）
  await prisma.page.upsert({
    where: { slug: 'privacy' },
    update: {},
    create: {
      title: '隐私政策',
      slug: 'privacy',
      content: `
        <h2>隐私政策</h2>
        <p>最后更新日期：2024年1月1日</p>
        
        <h3>1. 信息收集</h3>
        <p>我们收集您在使用本网站时提供的信息，包括但不限于：</p>
        <ul>
          <li>账户信息（用户名、邮箱）</li>
          <li>个人资料信息</li>
          <li>使用数据和日志</li>
        </ul>
        
        <h3>2. 信息使用</h3>
        <p>我们使用收集的信息来：</p>
        <ul>
          <li>提供和改进我们的服务</li>
          <li>与您沟通</li>
          <li>保护网站安全</li>
        </ul>
        
        <h3>3. 信息保护</h3>
        <p>我们采取合理的安全措施来保护您的个人信息。</p>
        
        <h3>4. Cookie 使用</h3>
        <p>我们使用 Cookie 来改善用户体验和分析网站使用情况。</p>
        
        <h3>5. 联系我们</h3>
        <p>如有任何问题，请通过邮箱联系我们：privacy@inkflow.com</p>
      `,
      excerpt: '了解我们如何收集、使用和保护您的个人信息。',
      template: 'default',
      status: 'PUBLISHED',
      authorId: adminAuthorId,
      showInMenu: false,
      enableComments: false,
      enableSidebar: false,
      metaTitle: '隐私政策 - 墨流 InkFlow',
      metaDescription: '墨流 InkFlow 的隐私政策，了解我们如何保护您的个人信息。',
    },
  });

  await prisma.page.upsert({
    where: { slug: 'terms' },
    update: {},
    create: {
      title: '服务条款',
      slug: 'terms',
      content: `
        <h2>服务条款</h2>
        <p>最后更新日期：2024年1月1日</p>
        
        <h3>1. 服务说明</h3>
        <p>墨流 InkFlow 提供在线内容发布和阅读服务。</p>
        
        <h3>2. 用户责任</h3>
        <p>用户在使用本服务时应：</p>
        <ul>
          <li>遵守相关法律法规</li>
          <li>不发布违法或不当内容</li>
          <li>尊重他人的知识产权</li>
          <li>保护账户安全</li>
        </ul>
        
        <h3>3. 知识产权</h3>
        <p>网站上的所有内容均受知识产权法保护。未经授权，不得复制、传播或使用。</p>
        
        <h3>4. 免责声明</h3>
        <p>我们不对用户发布的内容负责，但保留删除不当内容的权利。</p>
        
        <h3>5. 服务变更</h3>
        <p>我们保留随时修改或终止服务的权利。</p>
        
        <h3>6. 争议解决</h3>
        <p>因使用本服务产生的争议，应通过友好协商解决。</p>
      `,
      excerpt: '使用墨流 InkFlow 服务前，请仔细阅读本服务条款。',
      template: 'default',
      status: 'PUBLISHED',
      authorId: adminAuthorId,
      showInMenu: false,
      enableComments: false,
      enableSidebar: false,
      metaTitle: '服务条款 - 墨流 InkFlow',
      metaDescription: '墨流 InkFlow 的服务条款，了解您的权利和义务。',
    },
  });

  await prisma.page.upsert({
    where: { slug: 'contact' },
    update: {},
    create: {
      title: '联系我们',
      slug: 'contact',
      content: `
        <h2>联系我们</h2>
        <p>感谢您对墨流 InkFlow 的关注！如有任何问题或建议，欢迎通过以下方式联系我们。</p>
        
        <h3>📧 电子邮件</h3>
        <p>一般咨询：<a href="mailto:contact@inkflow.com">contact@inkflow.com</a></p>
        <p>技术支持：<a href="mailto:support@inkflow.com">support@inkflow.com</a></p>
        <p>商务合作：<a href="mailto:business@inkflow.com">business@inkflow.com</a></p>
        
        <h3>💬 社交媒体</h3>
        <ul>
          <li>Twitter: @InkFlowBlog</li>
          <li>GitHub: github.com/inkflow</li>
          <li>微信公众号：墨流InkFlow</li>
        </ul>
        
        <h3>⏰ 工作时间</h3>
        <p>周一至周五：9:00 - 18:00（北京时间）</p>
        <p>我们会在 24 小时内回复您的邮件。</p>
        
        <h3>📍 地址</h3>
        <p>中国 · 北京市朝阳区</p>
      `,
      excerpt: '通过多种方式联系墨流 InkFlow 团队。',
      template: 'default',
      status: 'PUBLISHED',
      authorId: adminAuthorId,
      showInMenu: false,
      enableComments: false,
      enableSidebar: false,
      metaTitle: '联系我们 - 墨流 InkFlow',
      metaDescription: '联系墨流 InkFlow 团队，我们随时为您服务。',
    },
  });

  await prisma.page.upsert({
    where: { slug: 'about' },
    update: {},
    create: {
      title: '关于我们',
      slug: 'about',
      content: `
        <h2>关于墨流 InkFlow</h2>
        <p>墨流 InkFlow 是一个现代化的内容发布平台，致力于为创作者和读者提供优质的阅读和写作体验。</p>
        
        <h3>🎯 我们的使命</h3>
        <p>让优质内容触达更多人，让创作者获得应有的回报。</p>
        
        <h3>💡 核心价值观</h3>
        <ul>
          <li><strong>质量第一</strong>：我们重视内容质量，而非数量</li>
          <li><strong>尊重创作</strong>：保护创作者的权益和收益</li>
          <li><strong>开放包容</strong>：欢迎不同观点和声音</li>
          <li><strong>技术驱动</strong>：用技术提升阅读和写作体验</li>
        </ul>
        
        <h3>🚀 技术特色</h3>
        <ul>
          <li>基于 GraphQL Federation 的微服务架构</li>
          <li>支持 Markdown 和富文本编辑</li>
          <li>灵活的会员和付费内容系统</li>
          <li>强大的主题定制能力</li>
        </ul>
        
        <h3>👥 加入我们</h3>
        <p>我们正在寻找志同道合的伙伴，如果您对内容创作和技术充满热情，欢迎加入我们！</p>
        <p>招聘邮箱：<a href="mailto:jobs@inkflow.com">jobs@inkflow.com</a></p>
      `,
      excerpt: '了解墨流 InkFlow 的使命、价值观和技术特色。',
      template: 'default',
      status: 'PUBLISHED',
      authorId: adminAuthorId,
      showInMenu: false,
      enableComments: false,
      enableSidebar: true,
      metaTitle: '关于我们 - 墨流 InkFlow',
      metaDescription: '了解墨流 InkFlow 的使命、价值观和团队。',
    },
  });

  console.log('✅ 静态页面创建完成');

  console.log('\n📊 种子数据摘要:');
  console.log(`- 分类: 3 个`);
  console.log(`- 标签: 4 个`);
  console.log(`- 文章: 3 篇`);
  console.log(`  - 公开文章: 1 篇`);
  console.log(`  - 付费文章: 1 篇`);
  console.log(`  - 会员专属: 1 篇`);
  console.log(`- 评论: 5 条`);
  console.log(`- 静态页面: 4 个`);
}

main()
  .catch((e) => {
    console.error('❌ 种子数据失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

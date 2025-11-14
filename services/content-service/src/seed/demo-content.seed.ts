import { PrismaClient } from '../../node_modules/.prisma/content-client';

const prisma = new PrismaClient();

/**
 * 示例文章内容
 */
const demoPosts = [
  {
    title: '欢迎使用 InkFlow 博客系统',
    slug: 'welcome-to-inkflow',
    content: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: '欢迎来到 InkFlow！' }]
        },
        {
          type: 'paragraph',
          content: [
            { 
              type: 'text', 
              text: 'InkFlow 是一个基于 GraphQL Federation 架构的现代化博客系统，采用微服务驱动的双客户端模型，为内容创作者和读者提供极致的体验。' 
            }
          ]
        },
        {
          type: 'heading',
          attrs: { level: 3 },
          content: [{ type: 'text', text: '核心特性' }]
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: '数据驱动的主题配置系统' }]
                }
              ]
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: '付费内容与会员订阅体系' }]
                }
              ]
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: '现代化的富文本编辑体验' }]
                }
              ]
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: '智能搜索与内容发现' }]
                }
              ]
            }
          ]
        },
        {
          type: 'paragraph',
          content: [
            { 
              type: 'text', 
              text: '你可以在管理后台删除这篇示例文章，开始创作属于你自己的内容。' 
            }
          ]
        }
      ]
    }),
    excerpt: '欢迎使用 InkFlow 博客系统，开始你的创作之旅。',
    status: 'PUBLISHED',
    accessLevel: 'PUBLIC',
    isDemoContent: true,
  },
  {
    title: '如何使用富文本编辑器',
    slug: 'how-to-use-editor',
    content: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { 
              type: 'text', 
              text: 'InkFlow 使用基于 Tiptap 的现代化富文本编辑器，提供流畅的内容创作体验。' 
            }
          ]
        },
        {
          type: 'heading',
          attrs: { level: 3 },
          content: [{ type: 'text', text: '支持的功能' }]
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    { type: 'text', text: '标题、段落、列表等基础格式' }
                  ]
                }
              ]
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    { type: 'text', text: '粗体、斜体、下划线等文本样式' }
                  ]
                }
              ]
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    { type: 'text', text: '图片、链接、代码块' }
                  ]
                }
              ]
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    { type: 'text', text: 'Markdown 快捷键支持' }
                  ]
                }
              ]
            }
          ]
        },
        {
          type: 'paragraph',
          content: [
            { 
              type: 'text', 
              text: '开始创作你的第一篇文章吧！' 
            }
          ]
        }
      ]
    }),
    excerpt: '了解如何使用 InkFlow 的富文本编辑器创作精彩内容。',
    status: 'PUBLISHED',
    accessLevel: 'PUBLIC',
    isDemoContent: true,
  },
  {
    title: '付费内容功能介绍',
    slug: 'premium-content-introduction',
    content: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { 
              type: 'text', 
              text: 'InkFlow 支持多层级的付费内容体系，让你的创作获得应有的回报。' 
            }
          ]
        },
        {
          type: 'heading',
          attrs: { level: 3 },
          content: [{ type: 'text', text: '访问级别' }]
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    { type: 'text', text: 'PUBLIC - 所有人可见' }
                  ]
                }
              ]
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    { type: 'text', text: 'MEMBERS_ONLY - 仅会员可见' }
                  ]
                }
              ]
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    { type: 'text', text: 'PREMIUM - 高级会员可见' }
                  ]
                }
              ]
            }
          ]
        },
        {
          type: 'paragraph',
          content: [
            { 
              type: 'text', 
              text: '在管理后台可以配置会员等级和定价。' 
            }
          ]
        }
      ]
    }),
    excerpt: '了解 InkFlow 的付费内容和会员订阅功能。',
    status: 'PUBLISHED',
    accessLevel: 'PUBLIC',
    isDemoContent: true,
  }
];

/**
 * 初始化示例内容
 */
export async function seedDemoContent() {
  console.log('🌱 开始初始化示例内容...');

  try {
    // 检查是否已经有文章
    const existingPosts = await (prisma as any).post.count();
    
    if (existingPosts > 0) {
      console.log('✅ 数据库中已有文章，跳过示例内容初始化');
      return;
    }

    // 获取或创建管理员用户
    let adminUser = await (prisma as any).user.findFirst({
      where: { role: 'ADMIN' }
    });

    if (!adminUser) {
      console.log('⚠️  未找到管理员用户，跳过示例内容初始化');
      return;
    }

    // 创建示例分类
    const demoCategory = await (prisma as any).category.upsert({
      where: { slug: 'getting-started' },
      update: {},
      create: {
        name: '入门指南',
        slug: 'getting-started',
        description: '帮助你快速上手 InkFlow',
      }
    });

    // 创建示例文章
    for (const post of demoPosts) {
      await (prisma as any).post.create({
        data: {
          title: post.title,
          slug: post.slug,
          content: post.content,
          excerpt: post.excerpt,
          status: post.status as any,
          accessLevel: post.accessLevel as any,
          isDemoContent: post.isDemoContent,
          authorId: adminUser.id,
          categoryId: demoCategory.id,
        }
      });
      console.log(`✅ 创建示例文章: ${post.title}`);
    }

    console.log('🎉 示例内容初始化完成！');
  } catch (error) {
    console.error('❌ 示例内容初始化失败:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  seedDemoContent()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

/**
 * 友情链接种子数据脚本
 */

const { PrismaClient } = require('../services/config-service/node_modules/.prisma/config-client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.CONFIG_DATABASE_URL || 'postgresql://inkflow_user:inkflow_password@localhost:5432/config_db',
    },
  },
});

const friendLinks = [
  {
    name: 'Vue.js 官方文档',
    url: 'https://vuejs.org',
    description: 'Vue.js - 渐进式 JavaScript 框架',
    logo: 'https://vuejs.org/logo.svg',
    order: 1,
  },
  {
    name: 'NestJS 官方文档',
    url: 'https://nestjs.com',
    description: 'NestJS - 构建高效、可扩展的 Node.js 服务器端应用',
    logo: 'https://nestjs.com/img/logo-small.svg',
    order: 2,
  },
  {
    name: 'GraphQL 官方网站',
    url: 'https://graphql.org',
    description: 'GraphQL - API 查询语言',
    logo: 'https://graphql.org/img/logo.svg',
    order: 3,
  },
  {
    name: 'Prisma 官方文档',
    url: 'https://www.prisma.io',
    description: 'Prisma - 下一代 Node.js 和 TypeScript ORM',
    logo: 'https://www.prisma.io/images/favicon-32x32.png',
    order: 4,
  },
  {
    name: 'Tailwind CSS',
    url: 'https://tailwindcss.com',
    description: 'Tailwind CSS - 实用优先的 CSS 框架',
    logo: 'https://tailwindcss.com/favicons/favicon-32x32.png',
    order: 5,
  },
];

async function main() {
  console.log('开始添加友情链接种子数据...');

  for (const link of friendLinks) {
    const created = await prisma.friendLink.create({
      data: link,
    });
    console.log(`✅ 创建友情链接: ${created.name}`);
  }

  console.log('\n✅ 友情链接种子数据添加完成！');
}

main()
  .catch((e) => {
    console.error('❌ 错误:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

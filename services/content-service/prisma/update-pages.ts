import { PrismaClient } from '../node_modules/.prisma/content-client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 更新静态页面的 showInMenu 字段...');

  const pageSlugs = ['privacy', 'terms', 'contact', 'about'];

  for (const slug of pageSlugs) {
    await prisma.page.updateMany({
      where: { slug },
      data: { showInMenu: false },
    });
    console.log(`✅ 更新页面: ${slug}`);
  }

  console.log('🎉 所有静态页面已更新！');
}

main()
  .catch((e) => {
    console.error('❌ 更新失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

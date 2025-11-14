import { PrismaClient } from '../node_modules/.prisma/config-client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 检查主题配置...\n');

  const themeSettings = await prisma.themeSettings.findUnique({
    where: { themeId: 'puyu' },
  });

  if (!themeSettings) {
    console.log('❌ 未找到主题配置');
    return;
  }

  console.log('✅ 找到主题配置:');
  console.log('ID:', themeSettings.id);
  console.log('Theme ID:', themeSettings.themeId);
  console.log('\n📋 配置内容:');
  console.log(JSON.stringify(themeSettings.configJson, null, 2));
}

main()
  .catch((e) => {
    console.error('❌ 检查失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

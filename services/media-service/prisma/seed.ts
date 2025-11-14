import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Media Service database...');

  // 清理现有数据
  await prisma.uploadSession.deleteMany();
  await prisma.media.deleteMany();

  console.log('✅ Media Service database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

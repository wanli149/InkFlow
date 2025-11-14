import { PrismaClient } from '../node_modules/.prisma/auth-client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始 Auth Service 种子数据...');

  // 1. 创建管理员用户（如果不存在）
  const adminPasswordHash = await bcrypt.hash('admin123456', 10);
  
  try {
    const adminUser = await prisma.user.upsert({
      where: { email: 'admin@inkflow.com' },
      update: {},
      create: {
        email: 'admin@inkflow.com',
        username: 'inkflow_admin',
        passwordHash: adminPasswordHash,
        role: 'ADMIN',
      },
    });
    console.log('✅ 管理员用户创建完成');
  } catch (error: any) {
    if (error.code === 'P2002') {
      console.log('ℹ️  管理员用户已存在，跳过');
    } else {
      throw error;
    }
  }

  // 3. 创建测试用户（如果不存在）
  const testUserPasswordHash = await bcrypt.hash('test123456', 10);
  
  try {
    const testUser = await prisma.user.upsert({
      where: { email: 'test@inkflow.com' },
      update: {},
      create: {
        email: 'test@inkflow.com',
        username: 'inkflow_testuser',
        passwordHash: testUserPasswordHash,
        role: 'USER',
      },
    });
    console.log('✅ 测试用户创建完成');
  } catch (error: any) {
    if (error.code === 'P2002') {
      console.log('ℹ️  测试用户已存在，跳过');
    } else {
      throw error;
    }
  }

  console.log('\n📊 Auth Service 种子数据摘要:');
  console.log(`- 会员等级: 4 个`);
  console.log(`- 管理员用户: 1 个 (admin@inkflow.com / admin123456)`);
  console.log(`- 测试用户: 1 个 (test@inkflow.com / test123456)`);
  console.log('🎉 Auth Service 数据播种完成！');
}

main()
  .catch((e) => {
    console.error('❌ 种子数据失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

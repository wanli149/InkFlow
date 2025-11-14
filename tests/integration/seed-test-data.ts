import { PrismaClient as AuthPrismaClient } from '../../services/auth-service/node_modules/.prisma/auth-client';
import { PrismaClient as ContentPrismaClient } from '../../services/content-service/node_modules/.prisma/content-client';
import { PrismaClient as MonetizationPrismaClient } from '../../services/monetization-service/node_modules/.prisma/monetization-client';
import * as bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';

// 加载环境变量
dotenv.config({ path: '../../.env' });

const authPrisma = new AuthPrismaClient({
  datasources: {
    db: {
      url: process.env.AUTH_DATABASE_URL || 'postgresql://inkflow:inkflow123@localhost:5432/inkflow_auth',
    },
  },
});

const contentPrisma = new ContentPrismaClient({
  datasources: {
    db: {
      url: process.env.CONTENT_DATABASE_URL || 'postgresql://inkflow:inkflow123@localhost:5432/inkflow_content',
    },
  },
});

const monetizationPrisma = new MonetizationPrismaClient({
  datasources: {
    db: {
      url: process.env.MONETIZATION_DATABASE_URL || 'postgresql://inkflow:inkflow123@localhost:5432/inkflow_monetization',
    },
  },
});

export async function seedTestData() {
  console.log('🌱 开始创建测试数据...');

  try {
    // 1. 创建测试用户
    const passwordHash = await bcrypt.hash('password123', 10);
    
    // 先删除可能存在的用户
    await authPrisma.user.deleteMany({
      where: {
        OR: [
          { email: 'test@example.com' },
          { username: 'testuser' },
        ],
      },
    });
    
    const testUser = await authPrisma.user.create({
      data: {
        id: 'test-user-id',
        email: 'test@example.com',
        username: 'testuser',
        passwordHash,
        role: 'USER',
      },
    });
    console.log('✅ 创建测试用户:', testUser.email);

    // 2. 创建管理员用户
    await authPrisma.user.deleteMany({
      where: {
        OR: [
          { email: 'admin@example.com' },
          { username: 'admin' },
        ],
      },
    });
    
    const adminUser = await authPrisma.user.create({
      data: {
        id: 'admin-user-id',
        email: 'admin@example.com',
        username: 'admin',
        passwordHash,
        role: 'ADMIN',
      },
    });
    console.log('✅ 创建管理员用户:', adminUser.email);

    // 3. 创建测试文章
    const publicPost = await contentPrisma.post.upsert({
      where: { slug: 'public-test-post' },
      update: {},
      create: {
        id: 'public-post-id',
        title: '公开测试文章',
        slug: 'public-test-post',
        content: '<p>这是一篇公开的测试文章内容</p>',
        excerpt: '公开测试文章摘要',
        status: 'PUBLISHED',
        authorId: testUser.id,
        publishedAt: new Date(),
      },
    });
    console.log('✅ 创建公开文章:', publicPost.title);

    const paidPost = await contentPrisma.post.upsert({
      where: { slug: 'paid-test-post' },
      update: {},
      create: {
        id: 'paid-post-id',
        title: '付费测试文章',
        slug: 'paid-test-post',
        content: '<p>这是一篇测试文章内容</p>',
        excerpt: '测试文章摘要',
        status: 'PUBLISHED',
        authorId: testUser.id,
        publishedAt: new Date(),
      },
    });
    console.log('✅ 创建付费文章:', paidPost.title);

    // 4. 创建测试订单（打赏订单）
    const testOrder = await monetizationPrisma.order.upsert({
      where: { id: 'test-order-id' },
      update: {},
      create: {
        id: 'test-order-id',
        userId: testUser.id,
        amount: 29.99,
        status: 'PENDING',
        paymentMethod: 'WECHAT_PAY',
        externalOrderId: 'TEST-ORDER-001',
      },
    });
    console.log('✅ 创建测试订单:', testOrder.id);

    console.log('🎉 测试数据创建完成！');
  } catch (error) {
    console.error('❌ 创建测试数据失败:', error);
    throw error;
  }
}

export async function cleanTestData() {
  console.log('🧹 清理测试数据...');

  try {
    // 按照外键依赖顺序删除
    await monetizationPrisma.order.deleteMany({
      where: {
        userId: { in: ['test-user-id', 'admin-user-id'] },
      },
    });

    await contentPrisma.post.deleteMany({
      where: {
        authorId: { in: ['test-user-id', 'admin-user-id'] },
      },
    });

    await authPrisma.user.deleteMany({
      where: {
        id: { in: ['test-user-id', 'admin-user-id'] },
      },
    });

    console.log('✅ 测试数据清理完成');
  } catch (error) {
    console.error('❌ 清理测试数据失败:', error);
  } finally {
    await authPrisma.$disconnect();
    await contentPrisma.$disconnect();
    await monetizationPrisma.$disconnect();
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.includes('--clean')) {
    cleanTestData()
      .then(() => {
        console.log('✅ 完成');
        process.exit(0);
      })
      .catch((error) => {
        console.error('❌ 错误:', error);
        process.exit(1);
      });
  } else {
    // 先清理再创建
    cleanTestData()
      .then(() => seedTestData())
      .then(() => {
        console.log('✅ 完成');
        process.exit(0);
      })
      .catch((error) => {
        console.error('❌ 错误:', error);
        process.exit(1);
      });
  }
}

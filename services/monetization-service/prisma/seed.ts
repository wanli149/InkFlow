import { PrismaClient } from '../node_modules/.prisma/monetization-client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始为 Monetization Service 播种数据...');

  // 创建测试订单
  const testOrder = await prisma.order.upsert({
    where: { id: 'test-order-1' },
    update: {},
    create: {
      id: 'test-order-1',
      userId: 'test-user-1',
      amount: 99.00,
      status: 'PAID',
      paymentMethod: 'WECHAT_PAY',
      externalOrderId: 'wx_test_order_123',
      metadata: {
        description: '测试订单',
      },
    },
  });

  console.log('✅ 创建测试订单:', testOrder.id);

  // 创建测试交易记录
  const testTransaction = await prisma.transaction.create({
    data: {
      orderId: testOrder.id,
      externalTransactionId: 'wx_trans_123',
      paymentGateway: 'WECHAT_PAY',
      amount: 99.00,
      gatewayResponse: {
        return_code: 'SUCCESS',
        result_code: 'SUCCESS',
      },
    },
  });

  console.log('✅ 创建测试交易记录:', testTransaction.id);

  console.log('\n📊 Monetization Service 种子数据摘要:');
  console.log(`- 测试订单: 1 个`);
  console.log(`- 测试交易: 1 个`);
  console.log('🎉 Monetization Service 数据播种完成！');
}

main()
  .catch((e) => {
    console.error('❌ 播种数据时出错:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

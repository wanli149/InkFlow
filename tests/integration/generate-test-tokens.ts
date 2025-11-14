import * as jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_ACCESS_SECRET || 'test-jwt-access-secret';

// 生成测试用户 Token
const testUserToken = jwt.sign(
  {
    userId: 'test-user-id',
    email: 'test@example.com',
    username: 'testuser',
    role: 'USER',
  },
  JWT_SECRET,
  { expiresIn: '7d' }
);

// 生成管理员 Token
const adminToken = jwt.sign(
  {
    userId: 'admin-user-id',
    email: 'admin@example.com',
    username: 'admin',
    role: 'ADMIN',
  },
  JWT_SECRET,
  { expiresIn: '7d' }
);

// 生成已订阅用户 Token
const subscribedUserToken = jwt.sign(
  {
    userId: 'subscribed-user-id',
    email: 'subscribed@example.com',
    username: 'subscribeduser',
    role: 'USER',
    subscription: {
      isActive: true,
      tierId: 'tier-1',
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
  },
  JWT_SECRET,
  { expiresIn: '7d' }
);

console.log('生成的测试 Token:');
console.log('');
console.log('TEST_TOKEN=', testUserToken);
console.log('');
console.log('ADMIN_TOKEN=', adminToken);
console.log('');
console.log('SUBSCRIBED_USER_TOKEN=', subscribedUserToken);
console.log('');
console.log('请将这些 Token 复制到 .env.test 文件中');

#!/usr/bin/env ts-node

/**
 * 生成测试 JWT Tokens 的脚本
 * 用于开发和测试环境
 * 
 * 使用方法：
 * npm run generate-tokens
 */

import * as dotenv from 'dotenv';
import * as path from 'path';

// 加载环境变量
dotenv.config({ path: path.join(__dirname, '../.env') });

// 导入测试辅助函数
import { printTestTokens } from '../src/utils/test-helpers';

// 检查环境
if (process.env['NODE_ENV'] === 'production') {
  console.error('❌ 不能在生产环境生成测试 Token！');
  process.exit(1);
}

console.log('🔑 生成测试 JWT Tokens...\n');
console.log(`环境: ${process.env['NODE_ENV'] || 'development'}`);
console.log(`JWT Secret: ${process.env['JWT_ACCESS_SECRET']?.substring(0, 10)}...`);

// 生成并打印 Token
printTestTokens();

console.log('✅ Token 生成完成！');
console.log('\n使用方法：');
console.log('在 HTTP 请求头中添加：');
console.log('Authorization: Bearer <TOKEN>');
console.log('\n或在 GraphQL Playground 中：');
console.log('{\n  "Authorization": "Bearer <TOKEN>"\n}');
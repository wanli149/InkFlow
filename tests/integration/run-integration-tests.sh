#!/bin/bash

echo "🚀 准备运行集成测试..."

# 1. 创建测试数据
echo "📝 创建测试数据..."
npx ts-node tests/integration/seed-test-data.ts

if [ $? -ne 0 ]; then
  echo "❌ 创建测试数据失败"
  exit 1
fi

# 2. 运行集成测试
echo "🧪 运行集成测试..."
cd tests/integration
npx vitest run

# 3. 保存测试结果
TEST_RESULT=$?

# 4. 清理测试数据（可选）
# echo "🧹 清理测试数据..."
# npx ts-node tests/integration/seed-test-data.ts --clean

exit $TEST_RESULT

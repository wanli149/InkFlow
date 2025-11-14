#!/bin/bash

# 墨流 InkFlow 测试运行脚本

set -e

echo "🧪 墨流 InkFlow 测试套件"
echo "========================"
echo ""

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 加载测试环境变量
if [ -f .env.test ]; then
  export $(cat .env.test | grep -v '^#' | xargs)
  echo "✅ 测试环境变量已加载"
else
  echo "⚠️  警告: .env.test 文件不存在"
fi

# 解析参数
TEST_TYPE=${1:-all}
COVERAGE=${2:-false}

echo ""
echo "测试类型: $TEST_TYPE"
echo "代码覆盖率: $COVERAGE"
echo ""

# 函数：运行单元测试
run_unit_tests() {
  echo -e "${YELLOW}📦 运行单元测试...${NC}"
  echo ""
  
  # Auth Service
  echo "  🔐 Auth Service"
  cd services/auth-service
  npm test -- --passWithNoTests
  cd ../..
  
  # Content Service
  echo "  📝 Content Service"
  cd services/content-service
  npm test -- --passWithNoTests
  cd ../..
  
  # Config Service
  echo "  ⚙️  Config Service"
  cd services/config-service
  npm test -- --passWithNoTests
  cd ../..
  
  # Media Service
  echo "  🖼️  Media Service"
  cd services/media-service
  npm test -- --passWithNoTests
  cd ../..
  
  # Monetization Service
  echo "  💰 Monetization Service"
  cd services/monetization-service
  npm test -- --passWithNoTests
  cd ../..
  
  # Search Service
  # Gateway
  echo "  🌐 Gateway"
  cd services/gateway
  npm test -- --passWithNoTests
  cd ../..
  
  echo ""
  echo -e "${GREEN}✅ 单元测试完成${NC}"
}

# 函数：运行集成测试
run_integration_tests() {
  echo -e "${YELLOW}🔗 运行集成测试...${NC}"
  echo ""
  
  # 检查服务是否运行
  if ! curl -s http://localhost:4000/health > /dev/null; then
    echo -e "${RED}❌ Gateway 未运行，请先启动服务${NC}"
    echo "   运行: npm run dev:gateway"
    exit 1
  fi
  
  npm run test:integration
  
  echo ""
  echo -e "${GREEN}✅ 集成测试完成${NC}"
}

# 函数：运行 E2E 测试
run_e2e_tests() {
  echo -e "${YELLOW}🌍 运行 E2E 测试...${NC}"
  echo ""
  
  # 检查客户端是否运行
  if ! curl -s http://localhost:3000 > /dev/null; then
    echo -e "${RED}❌ Theme Client 未运行，请先启动服务${NC}"
    echo "   运行: npm run dev:theme"
    exit 1
  fi
  
  if ! curl -s http://localhost:3001 > /dev/null; then
    echo -e "${RED}❌ Admin Client 未运行，请先启动服务${NC}"
    echo "   运行: npm run dev:admin"
    exit 1
  fi
  
  npm run test:e2e
  
  echo ""
  echo -e "${GREEN}✅ E2E 测试完成${NC}"
}

# 函数：生成覆盖率报告
generate_coverage() {
  echo -e "${YELLOW}📊 生成代码覆盖率报告...${NC}"
  echo ""
  
  npm run test:coverage
  
  echo ""
  echo -e "${GREEN}✅ 覆盖率报告已生成${NC}"
  echo "   查看报告: open coverage/index.html"
}

# 主逻辑
case $TEST_TYPE in
  unit)
    run_unit_tests
    ;;
  integration)
    run_integration_tests
    ;;
  e2e)
    run_e2e_tests
    ;;
  all)
    run_unit_tests
    echo ""
    run_integration_tests
    echo ""
    run_e2e_tests
    ;;
  *)
    echo -e "${RED}❌ 未知的测试类型: $TEST_TYPE${NC}"
    echo ""
    echo "用法: ./scripts/run-tests.sh [unit|integration|e2e|all] [coverage]"
    echo ""
    echo "示例:"
    echo "  ./scripts/run-tests.sh unit          # 只运行单元测试"
    echo "  ./scripts/run-tests.sh integration   # 只运行集成测试"
    echo "  ./scripts/run-tests.sh e2e           # 只运行 E2E 测试"
    echo "  ./scripts/run-tests.sh all           # 运行所有测试"
    echo "  ./scripts/run-tests.sh all coverage  # 运行所有测试并生成覆盖率"
    exit 1
    ;;
esac

# 生成覆盖率报告
if [ "$COVERAGE" = "coverage" ]; then
  echo ""
  generate_coverage
fi

echo ""
echo -e "${GREEN}🎉 所有测试完成！${NC}"
echo ""

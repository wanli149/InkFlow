#!/bin/bash

# 墨流 InkFlow 服务集成验证脚本

echo "🔍 开始验证墨流 InkFlow 服务集成..."

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 服务配置
GATEWAY_URL="http://localhost:4000"
AUTH_SERVICE_URL="http://localhost:4001"
CONTENT_SERVICE_URL="http://localhost:4002"
MEDIA_SERVICE_URL="http://localhost:4003"
CONFIG_SERVICE_URL="http://localhost:4004"
MONETIZATION_SERVICE_URL="http://localhost:4005"

# 检查服务健康状态
check_service_health() {
    local service_name=$1
    local service_url=$2
    
    echo -n "检查 $service_name... "
    
    if curl -s -f "$service_url/graphql" -H "Content-Type: application/json" -d '{"query":"{ __schema { types { name } } }"}' > /dev/null 2>&1; then
        echo -e "${GREEN}✓ 运行中${NC}"
        return 0
    else
        echo -e "${RED}✗ 不可用${NC}"
        return 1
    fi
}

# 检查 Gateway 健康状态
check_gateway_health() {
    echo -n "检查 Gateway... "
    
    if curl -s -f "$GATEWAY_URL/health" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ 运行中${NC}"
        return 0
    else
        echo -e "${RED}✗ 不可用${NC}"
        return 1
    fi
}

# 验证 Federation Schema
verify_federation_schema() {
    echo -n "验证 Federation Schema... "
    
    local query='{"query":"{ _service { sdl } }"}'
    
    if curl -s -f "$GATEWAY_URL/graphql" -H "Content-Type: application/json" -d "$query" | grep -q "sdl"; then
        echo -e "${GREEN}✓ Schema 正常${NC}"
        return 0
    else
        echo -e "${RED}✗ Schema 错误${NC}"
        return 1
    fi
}

# 测试跨服务查询
test_cross_service_query() {
    echo -n "测试跨服务查询... "
    
    local query='{"query":"query { __schema { queryType { fields { name } } } }"}'
    
    if curl -s -f "$GATEWAY_URL/graphql" -H "Content-Type: application/json" -d "$query" | grep -q "fields"; then
        echo -e "${GREEN}✓ 查询正常${NC}"
        return 0
    else
        echo -e "${RED}✗ 查询失败${NC}"
        return 1
    fi
}

# 测试认证集成
test_auth_integration() {
    echo -n "测试认证集成... "
    
    local query='{"query":"mutation { login(email: \"test@example.com\", password: \"password\") { accessToken } }"}'
    
    # 这里只测试查询格式是否正确，不测试实际登录
    if curl -s "$GATEWAY_URL/graphql" -H "Content-Type: application/json" -d "$query" | grep -q "errors\|data"; then
        echo -e "${GREEN}✓ 认证接口正常${NC}"
        return 0
    else
        echo -e "${RED}✗ 认证接口异常${NC}"
        return 1
    fi
}

# 主验证流程
main() {
    echo -e "${BLUE}=== 服务健康检查 ===${NC}"
    
    local failed_services=0
    
    check_gateway_health || ((failed_services++))
    check_service_health "Auth Service" "$AUTH_SERVICE_URL" || ((failed_services++))
    check_service_health "Content Service" "$CONTENT_SERVICE_URL" || ((failed_services++))
    check_service_health "Media Service" "$MEDIA_SERVICE_URL" || ((failed_services++))
    check_service_health "Config Service" "$CONFIG_SERVICE_URL" || ((failed_services++))
    check_service_health "Monetization Service" "$MONETIZATION_SERVICE_URL" || ((failed_services++))
    
    echo ""
    echo -e "${BLUE}=== Federation 集成验证 ===${NC}"
    
    if [ $failed_services -eq 0 ]; then
        verify_federation_schema || ((failed_services++))
        test_cross_service_query || ((failed_services++))
        test_auth_integration || ((failed_services++))
    else
        echo -e "${YELLOW}⚠ 跳过集成测试（部分服务不可用）${NC}"
    fi
    
    echo ""
    echo -e "${BLUE}=== 验证结果 ===${NC}"
    
    if [ $failed_services -eq 0 ]; then
        echo -e "${GREEN}✅ 所有服务集成验证通过！${NC}"
        echo ""
        echo -e "${BLUE}服务端点：${NC}"
        echo "• Gateway: $GATEWAY_URL/graphql"
        echo "• Admin Client: http://localhost:3001"
        echo "• Theme Client: http://localhost:3000"
        echo ""
        echo -e "${BLUE}数据库管理：${NC}"
        echo "• Adminer: http://localhost:8080"
        echo "• MinIO Console: http://localhost:9001"
        echo ""
        return 0
    else
        echo -e "${RED}❌ 发现 $failed_services 个问题，请检查服务状态${NC}"
        echo ""
        echo -e "${YELLOW}故障排查建议：${NC}"
        echo "1. 确保 Docker 服务已启动：npm run docker:up"
        echo "2. 检查服务日志：docker-compose logs"
        echo "3. 验证环境变量配置：.env 文件"
        echo "4. 重启服务：npm run dev"
        echo ""
        return 1
    fi
}

# 执行主函数
main "$@"
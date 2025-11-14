#!/bin/bash

# 测试仪表盘统计 API
# 使用方法: ./scripts/test-dashboard-stats.sh

echo "🧪 测试仪表盘统计 API"
echo "================================"

GATEWAY_URL="http://localhost:4000/graphql"

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 测试用户统计
echo -e "\n${YELLOW}1. 测试用户统计 API${NC}"
USER_STATS_QUERY='{
  "query": "{ userStats { totalUsers paidMembers newUsersThisMonth activeSubscriptions } }"
}'

USER_STATS_RESPONSE=$(curl -s -X POST $GATEWAY_URL \
  -H "Content-Type: application/json" \
  -d "$USER_STATS_QUERY")

if echo "$USER_STATS_RESPONSE" | grep -q "totalUsers"; then
  echo -e "${GREEN}✓ 用户统计 API 正常${NC}"
  echo "$USER_STATS_RESPONSE" | jq '.data.userStats'
else
  echo -e "${RED}✗ 用户统计 API 失败${NC}"
  echo "$USER_STATS_RESPONSE" | jq '.'
fi

# 测试文章统计
echo -e "\n${YELLOW}2. 测试文章统计 API${NC}"
POST_STATS_QUERY='{
  "query": "{ postStats { totalPosts publishedPosts draftPosts newPostsThisMonth totalViews } }"
}'

POST_STATS_RESPONSE=$(curl -s -X POST $GATEWAY_URL \
  -H "Content-Type: application/json" \
  -d "$POST_STATS_QUERY")

if echo "$POST_STATS_RESPONSE" | grep -q "totalPosts"; then
  echo -e "${GREEN}✓ 文章统计 API 正常${NC}"
  echo "$POST_STATS_RESPONSE" | jq '.data.postStats'
else
  echo -e "${RED}✗ 文章统计 API 失败${NC}"
  echo "$POST_STATS_RESPONSE" | jq '.'
fi

# 测试组合查询
echo -e "\n${YELLOW}3. 测试组合统计查询${NC}"
COMBINED_QUERY='{
  "query": "{ userStats { totalUsers paidMembers } postStats { totalPosts publishedPosts } }"
}'

COMBINED_RESPONSE=$(curl -s -X POST $GATEWAY_URL \
  -H "Content-Type: application/json" \
  -d "$COMBINED_QUERY")

if echo "$COMBINED_RESPONSE" | grep -q "totalUsers" && echo "$COMBINED_RESPONSE" | grep -q "totalPosts"; then
  echo -e "${GREEN}✓ 组合查询正常${NC}"
  echo "$COMBINED_RESPONSE" | jq '.data'
else
  echo -e "${RED}✗ 组合查询失败${NC}"
  echo "$COMBINED_RESPONSE" | jq '.'
fi

# 测试缓存
echo -e "\n${YELLOW}4. 测试缓存性能${NC}"
echo "第一次查询（无缓存）:"
time curl -s -X POST $GATEWAY_URL \
  -H "Content-Type: application/json" \
  -d "$COMBINED_QUERY" > /dev/null

echo "第二次查询（有缓存）:"
time curl -s -X POST $GATEWAY_URL \
  -H "Content-Type: application/json" \
  -d "$COMBINED_QUERY" > /dev/null

echo -e "\n${GREEN}================================${NC}"
echo -e "${GREEN}测试完成！${NC}"

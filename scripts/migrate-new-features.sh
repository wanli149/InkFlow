#!/bin/bash
# 新功能数据库迁移脚本
# 用于迁移点赞、相关文章推荐、友情链接功能

echo "========================================"
echo "墨流 InkFlow - 新功能数据库迁移"
echo "========================================"
echo ""

# 检查 Docker 服务是否运行
echo "检查 Docker 服务..."
if ! docker ps > /dev/null 2>&1; then
    echo "❌ Docker 未运行，请先启动 Docker"
    exit 1
fi
echo "✅ Docker 正在运行"
echo ""

# 检查数据库容器
echo "检查数据库容器..."
if ! docker ps --filter "name=postgres" --format "{{.Names}}" | grep -q postgres; then
    echo "❌ PostgreSQL 容器未运行"
    echo "请运行: npm run docker:up"
    exit 1
fi
echo "✅ PostgreSQL 容器正在运行"
echo ""

# 迁移 Content Service
echo "========================================"
echo "1. 迁移 Content Service (点赞 + 相关文章)"
echo "========================================"
echo ""

cd services/content-service

echo "生成 Prisma Client..."
npx prisma generate
if [ $? -ne 0 ]; then
    echo "❌ Prisma Client 生成失败"
    cd ../..
    exit 1
fi
echo "✅ Prisma Client 生成成功"
echo ""

echo "应用数据库迁移..."
npx prisma migrate dev --name add_likes_and_related_posts
if [ $? -ne 0 ]; then
    echo "❌ 数据库迁移失败"
    cd ../..
    exit 1
fi
echo "✅ Content Service 迁移成功"
echo ""

cd ../..

# 迁移 Config Service
echo "========================================"
echo "2. 迁移 Config Service (友情链接)"
echo "========================================"
echo ""

cd services/config-service

echo "生成 Prisma Client..."
npx prisma generate
if [ $? -ne 0 ]; then
    echo "❌ Prisma Client 生成失败"
    cd ../..
    exit 1
fi
echo "✅ Prisma Client 生成成功"
echo ""

echo "应用数据库迁移..."
npx prisma migrate dev --name add_friend_links
if [ $? -ne 0 ]; then
    echo "❌ 数据库迁移失败"
    cd ../..
    exit 1
fi
echo "✅ Config Service 迁移成功"
echo ""

cd ../..

# 完成
echo "========================================"
echo "✅ 所有数据库迁移完成！"
echo "========================================"
echo ""
echo "新增功能:"
echo "  ⭐ 点赞功能"
echo "  🔗 相关文章推荐"
echo "  🔗 友情链接"
echo ""
echo "下一步:"
echo "  1. 重启服务: npm run dev"
echo "  2. 查看 GraphQL Playground: http://localhost:4000/graphql"
echo ""

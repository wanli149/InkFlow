# 数据库迁移指南

本项目使用 Prisma 进行数据库迁移管理。

## 📋 目录

- [快速开始](#快速开始)
- [开发环境](#开发环境)
- [生产环境](#生产环境)
- [常见操作](#常见操作)
- [最佳实践](#最佳实践)
- [故障排除](#故障排除)

## 🚀 快速开始

### 首次设置

```bash
# 1. 确保数据库正在运行
npm run docker:up

# 2. 运行所有服务的迁移
npm run migrate:all
```

## 💻 开发环境

### 创建新迁移

当你修改了 Prisma schema 后：

```powershell
# 为特定服务创建迁移
.\scripts\create-migration.ps1 -Service "content-service" -Name "add_user_bio"

# 示例：为 auth-service 添加新字段
.\scripts\create-migration.ps1 -Service "auth-service" -Name "add_two_factor_auth"
```

### 应用迁移

```bash
# 应用所有服务的迁移
npm run migrate:all

# 或者单独迁移某个服务
cd services/content-service
npx prisma migrate dev
```

### 重置数据库（开发环境）

⚠️ **警告：此操作会删除所有数据！**

```powershell
# 重置特定服务的数据库
.\scripts\reset-database.ps1 -Service "content-service"

# 强制重置（跳过确认）
.\scripts\reset-database.ps1 -Service "content-service" -Force
```

### 使用 db push（快速原型）

在开发早期阶段，可以使用 `db push` 快速同步 schema：

```bash
cd services/content-service
npx prisma db push
```

**注意：** `db push` 不会创建迁移文件，仅适合开发环境快速迭代。

## 🏭 生产环境

### 部署迁移

生产环境应该使用 `migrate deploy`，它：
- ✅ 只应用未执行的迁移
- ✅ 不会提示确认
- ✅ 不会重置数据库
- ✅ 适合 CI/CD 流程

```bash
# 本地部署
npm run migrate:all

# Docker 环境
npm run migrate:docker

# 或者在服务器上
cd services/content-service
npx prisma migrate deploy
```

### CI/CD 集成

在部署流程中添加迁移步骤：

```yaml
# GitHub Actions 示例
- name: Run Database Migrations
  run: |
    npm run migrate:all
  env:
    AUTH_DATABASE_URL: ${{ secrets.AUTH_DATABASE_URL }}
    CONTENT_DATABASE_URL: ${{ secrets.CONTENT_DATABASE_URL }}
    # ... 其他数据库 URL
```

## 🔧 常见操作

### 查看迁移状态

```bash
cd services/content-service
npx prisma migrate status
```

### 生成 Prisma Client

```bash
cd services/content-service
npx prisma generate
```

### 查看数据库结构

```bash
cd services/content-service
npx prisma studio
```

### 回滚迁移

Prisma 不支持自动回滚，需要手动操作：

1. 创建反向迁移
2. 或者恢复数据库备份

```bash
# 创建反向迁移
.\scripts\create-migration.ps1 -Service "content-service" -Name "revert_previous_change"
```

## ✅ 最佳实践

### 1. 迁移命名规范

使用描述性的名称：

```bash
# ✅ 好的命名
add_user_bio
add_post_tags_relation
remove_deprecated_fields

# ❌ 不好的命名
update
fix
changes
```

### 2. 迁移前检查

- 在开发环境测试迁移
- 检查生成的 SQL 文件
- 确保有数据库备份
- 在低峰期执行

### 3. 版本控制

- ✅ 提交迁移文件到 Git
- ✅ 提交 schema.prisma 更改
- ❌ 不要提交 .env 文件

### 4. 团队协作

```bash
# 拉取代码后
git pull

# 应用新的迁移
npm run migrate:all

# 重新生成 Prisma Client
cd services/content-service
npx prisma generate
```

### 5. 数据迁移

对于复杂的数据转换，在迁移中添加自定义 SQL：

```sql
-- 在 migration.sql 中
UPDATE posts SET access_level = 'PUBLIC' WHERE access_level IS NULL;
```

## 🐛 故障排除

### 迁移冲突

```bash
# 查看迁移历史
cd services/content-service
npx prisma migrate status

# 解决冲突
npx prisma migrate resolve --applied "20231114_migration_name"
```

### Schema 漂移

当数据库结构与迁移历史不一致：

```bash
# 检测漂移
npx prisma migrate diff

# 开发环境：重置并重新迁移
.\scripts\reset-database.ps1 -Service "content-service"

# 生产环境：创建修复迁移
.\scripts\create-migration.ps1 -Service "content-service" -Name "fix_schema_drift"
```

### 迁移失败

1. 检查错误信息
2. 查看数据库日志
3. 确认数据库连接
4. 检查权限

```bash
# 测试数据库连接
cd services/content-service
npx prisma db pull
```

### 锁定问题

如果迁移被中断：

```bash
# 清除迁移锁
cd services/content-service
npx prisma migrate resolve --rolled-back "migration_name"
```

## 📚 相关资源

- [Prisma 迁移文档](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [Prisma Schema 参考](https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference)
- [项目架构文档](./ARCHITECTURE.md)

## 🆘 需要帮助？

- 查看 Prisma 官方文档
- 检查项目 Issues
- 联系团队成员

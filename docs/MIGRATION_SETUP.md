# 数据库迁移系统设置完成 ✅

## 已添加的功能

### 1. 迁移脚本

**PowerShell 脚本（Windows）：**
- `scripts/migrate-all-services.ps1` - 迁移所有服务
- `scripts/create-migration.ps1` - 创建新迁移
- `scripts/reset-database.ps1` - 重置数据库（开发环境）

**Bash 脚本（Linux/Mac）：**
- `scripts/migrate-all-services.sh` - 迁移所有服务

### 2. NPM 命令

```bash
# 迁移所有服务
npm run migrate:all

# Docker 环境迁移
npm run migrate:docker

# 重置数据库（开发环境）
npm run db:reset
```

### 3. Docker 支持

- `docker-compose.migrate.yml` - 容器化迁移配置

### 4. CI/CD 集成

- `.github/workflows/database-migrations.yml.example` - GitHub Actions 示例

### 5. 文档

- `docs/DATABASE_MIGRATIONS.md` - 完整的迁移指南

## 🚀 快速开始

### 首次使用

```bash
# 1. 启动数据库
npm run docker:up

# 2. 运行迁移
npm run migrate:all
```

### 日常开发

```bash
# 修改 schema 后创建迁移
.\scripts\create-migration.ps1 -Service "content-service" -Name "add_new_field"

# 应用迁移
npm run migrate:all
```

## 📋 迁移工作流

### 开发环境

1. 修改 `prisma/schema.prisma`
2. 创建迁移：`.\scripts\create-migration.ps1`
3. 检查生成的 SQL
4. 应用迁移：`npm run migrate:all`
5. 提交迁移文件到 Git

### 生产环境

1. 拉取最新代码
2. 备份数据库
3. 运行迁移：`npm run migrate:all`
4. 验证应用功能

## 🔄 从 db push 迁移到 migrate

如果你之前使用 `prisma db push`，现在需要：

1. **创建基线迁移**

```bash
cd services/content-service
npx prisma migrate dev --name baseline
```

2. **标记为已应用**（如果数据库已是最新）

```bash
npx prisma migrate resolve --applied baseline
```

3. **以后使用标准迁移流程**

## ⚠️ 重要提示

### 开发环境 vs 生产环境

| 命令 | 开发环境 | 生产环境 |
|------|---------|---------|
| `prisma migrate dev` | ✅ 推荐 | ❌ 危险 |
| `prisma migrate deploy` | ✅ 可用 | ✅ 推荐 |
| `prisma db push` | ✅ 快速原型 | ❌ 不推荐 |
| `prisma migrate reset` | ✅ 可用 | ❌ 危险 |

### 最佳实践

1. ✅ 总是在开发环境测试迁移
2. ✅ 提交迁移文件到版本控制
3. ✅ 生产环境使用 `migrate deploy`
4. ✅ 定期备份数据库
5. ❌ 不要手动修改迁移文件
6. ❌ 不要在生产环境使用 `db push`

## 🐛 常见问题

### Q: 迁移失败怎么办？

```bash
# 1. 查看状态
cd services/content-service
npx prisma migrate status

# 2. 解决冲突
npx prisma migrate resolve --applied "migration_name"
```

### Q: Schema 和数据库不一致？

```bash
# 开发环境：重置
.\scripts\reset-database.ps1 -Service "content-service"

# 生产环境：创建修复迁移
.\scripts\create-migration.ps1 -Service "content-service" -Name "fix_drift"
```

### Q: 如何回滚迁移？

Prisma 不支持自动回滚，需要：
1. 创建反向迁移
2. 或恢复数据库备份

## 📚 更多信息

- 详细文档：[DATABASE_MIGRATIONS.md](./DATABASE_MIGRATIONS.md)
- Prisma 官方文档：https://www.prisma.io/docs/concepts/components/prisma-migrate
- 项目架构：[ARCHITECTURE.md](./ARCHITECTURE.md)

## ✅ 下一步

1. 阅读 [DATABASE_MIGRATIONS.md](./DATABASE_MIGRATIONS.md)
2. 为现有 schema 创建基线迁移
3. 配置 CI/CD 自动迁移
4. 设置数据库备份策略

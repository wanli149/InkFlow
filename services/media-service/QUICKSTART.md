# Media Service 快速启动指南

## 前置条件

- Node.js 18+
- PostgreSQL 数据库
- AWS S3 账户（或兼容的对象存储服务）

## 快速启动步骤

### 1. 安装依赖

```bash
cd services/media-service
npm install
```

### 2. 配置环境变量

复制环境变量示例文件：

```bash
cp .env.example .env
```

编辑 `.env` 文件，配置以下关键变量：

```env
# 数据库连接
MEDIA_DATABASE_URL="postgresql://inkflow:inkflow123@localhost:5432/inkflow_media?schema=public"

# S3 配置
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key
AWS_S3_BUCKET=inkflow-media

# 文件限制
MAX_FILE_SIZE=10485760
ALLOWED_MIME_TYPES=image/jpeg,image/png,image/gif,image/webp,video/mp4,application/pdf
```

### 3. 创建数据库

确保 PostgreSQL 数据库已创建：

```sql
CREATE DATABASE inkflow_media;
```

### 4. 生成 Prisma Client

```bash
npm run db:generate
```

### 5. 运行数据库迁移

```bash
npm run db:migrate
```

### 6. 启动服务

开发模式：

```bash
npm run dev
```

服务将在 `http://localhost:4004/graphql` 启动。

## 验证服务

访问 GraphQL Playground：`http://localhost:4004/graphql`

测试查询：

```graphql
query {
  myMedia {
    id
    filename
  }
}
```

## 常见问题

### Q: 数据库连接失败

**A:** 检查 `MEDIA_DATABASE_URL` 是否正确，确保 PostgreSQL 服务正在运行。

### Q: S3 上传失败

**A:** 检查 AWS 凭证是否正确，确保 S3 bucket 存在且有正确的权限。

### Q: 文件类型被拒绝

**A:** 检查 `ALLOWED_MIME_TYPES` 环境变量，确保包含你要上传的文件类型。

## 下一步

- 查看 [README.md](./README.md) 了解完整的 API 文档
- 查看 [docs/TASK_5_COMPLETION.md](./docs/TASK_5_COMPLETION.md) 了解实现细节
- 集成到 Gateway 的 Federation 配置

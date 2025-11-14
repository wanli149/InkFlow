# Media & Storage Service

媒体存储服务，负责文件上传、存储和访问控制。

## 功能特性

- ✅ 预签名 URL 上传 (S3/OSS)
- ✅ 文件类型和大小验证
- ✅ 私有文件访问控制
- ✅ 上传会话管理
- ✅ 媒体元数据存储

## 技术栈

- NestJS
- Prisma ORM
- PostgreSQL
- AWS S3 SDK
- GraphQL Federation

## 环境配置

复制 `.env.example` 到 `.env` 并配置以下环境变量：

```bash
# 数据库配置
MEDIA_DATABASE_URL="postgresql://inkflow:inkflow123@localhost:5432/inkflow_media?schema=public"

# S3 配置
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key
AWS_S3_BUCKET=inkflow-media

# 存储配置
MAX_FILE_SIZE=10485760
ALLOWED_MIME_TYPES=image/jpeg,image/png,image/gif,image/webp,video/mp4,application/pdf
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 生成 Prisma Client

```bash
npm run db:generate
```

### 3. 运行数据库迁移

```bash
npm run db:migrate
```

### 4. 启动服务

```bash
npm run dev
```

服务将在 `http://localhost:4004/graphql` 启动。

## GraphQL API

### Mutations

#### getUploadSignature

生成文件上传签名 URL。

```graphql
mutation GetUploadSignature($input: GetUploadSignatureInput!) {
  getUploadSignature(input: $input) {
    uploadUrl
    fileKey
    expiresIn
    uploadId
  }
}
```

**输入参数：**

```json
{
  "input": {
    "filename": "example.jpg",
    "contentType": "image/jpeg",
    "fileSize": 1024000
  }
}
```

#### confirmUpload

确认文件上传完成。

```graphql
mutation ConfirmUpload($input: ConfirmUploadInput!) {
  confirmUpload(input: $input) {
    id
    filename
    url
    mimeType
    fileSize
  }
}
```

**输入参数：**

```json
{
  "input": {
    "uploadId": "uuid",
    "fileKey": "uploads/user-id/timestamp-filename.jpg"
  }
}
```

### Queries

#### media

查询单个媒体文件。

```graphql
query GetMedia($id: String!) {
  media(id: $id) {
    id
    filename
    originalName
    url
    mimeType
    fileSize
    isPublic
    createdAt
  }
}
```

#### myMedia

查询当前用户上传的所有媒体文件。

```graphql
query MyMedia {
  myMedia {
    id
    filename
    url
    mimeType
    fileSize
    createdAt
  }
}
```

#### getSignedUrl

获取私有文件的签名访问 URL。

```graphql
query GetSignedUrl($mediaId: String!) {
  getSignedUrl(mediaId: $mediaId)
}
```

## 文件上传流程

1. **客户端请求上传签名**
   - 调用 `getUploadSignature` mutation
   - 提供文件名、MIME 类型和文件大小
   - 服务端验证文件类型和大小
   - 返回预签名 URL 和上传会话 ID

2. **客户端直接上传到 S3**
   - 使用预签名 URL 通过 HTTP PUT 上传文件
   - 不经过服务器，减少服务器负载

3. **客户端确认上传**
   - 调用 `confirmUpload` mutation
   - 提供上传会话 ID 和文件 key
   - 服务端创建媒体记录

4. **访问文件**
   - 公共文件：直接使用 `url` 字段
   - 私有文件：调用 `getSignedUrl` 获取临时访问 URL

## 安全特性

- ✅ 文件类型白名单验证
- ✅ 文件大小限制
- ✅ 私有文件访问权限控制
- ✅ 预签名 URL 过期时间限制
- ✅ 上传会话状态管理

## 数据库模型

### Media

媒体文件元数据表。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| filename | String | 文件名 |
| originalName | String | 原始文件名 |
| filePath | String | 存储路径 |
| mimeType | String | MIME 类型 |
| fileSize | BigInt | 文件大小（字节）|
| uploaderId | String | 上传者 ID |
| isPublic | Boolean | 是否公开 |
| createdAt | DateTime | 创建时间 |

### UploadSession

上传会话表，用于跟踪上传过程。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| userId | String | 用户 ID |
| filename | String | 文件名 |
| contentType | String | 内容类型 |
| fileSize | BigInt | 文件大小 |
| status | Enum | 状态（PENDING/COMPLETED/FAILED/EXPIRED）|
| expiresAt | DateTime | 过期时间 |
| createdAt | DateTime | 创建时间 |

## 开发命令

```bash
# 开发模式
npm run dev

# 构建
npm run build

# 生产模式
npm start

# 类型检查
npm run type-check

# 数据库迁移
npm run db:migrate

# 生成 Prisma Client
npm run db:generate

# 数据库种子
npm run db:seed
```

## 需求映射

- **需求 1.4**: Media & Storage Service 专责处理文件上传、安全存储和访问权限校验
- **需求 6.3**: 通过 getUploadSignature Mutation 提供文件上传凭证
- **需求 7.3**: 对文件上传进行类型和大小限制

## 下一步

- [ ] 集成到 Gateway 的 Federation 配置
- [ ] 实现图片压缩和缩略图生成
- [ ] 添加文件删除功能
- [ ] 实现 CDN 集成
- [ ] 添加文件病毒扫描

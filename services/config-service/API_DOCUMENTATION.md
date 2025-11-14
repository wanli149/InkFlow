# Config Service API 文档

## 概述

Config Service 提供系统配置管理功能，包括：
- 网站基本设置
- SEO 设置
- 邮件服务配置
- 搜索配置
- AI 助手配置
- 支付配置
- 主题配置
- 广告管理

## GraphQL API

### 端点
- **开发环境**: `http://localhost:4005/graphql`
- **GraphQL Playground**: `http://localhost:4005/graphql`（开发环境可用）

---

## 网站设置 API

### 1. 获取基本设置

```graphql
query GetSiteSettings {
  siteSettings {
    id
    key
    settings
    updatedAt
    createdAt
  }
}
```

**响应示例：**
```json
{
  "data": {
    "siteSettings": {
      "id": "uuid",
      "key": "basic_settings",
      "settings": {
        "siteName": "墨流博客",
        "siteDescription": "一个现代化的博客系统",
        "siteUrl": "https://example.com",
        "language": "zh-CN",
        "timezone": "Asia/Shanghai",
        "postsPerPage": 10
      },
      "updatedAt": "2024-01-01T00:00:00.000Z",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

### 2. 保存基本设置

```graphql
mutation SaveSiteSettings($input: SaveSiteSettingsInput!) {
  saveSiteSettings(input: $input) {
    id
    key
    settings
  }
}
```

**变量：**
```json
{
  "input": {
    "settings": {
      "siteName": "我的博客",
      "siteUrl": "https://myblog.com",
      "language": "zh-CN"
    }
  }
}
```

**安全特性：**
- ✅ JSON Schema 验证
- ✅ HTML 清理（防 XSS）
- ✅ 自动移除非法字段
- ✅ 敏感信息加密存储

---

## SEO 设置 API

### 1. 获取 SEO 设置

```graphql
query GetSeoSettings {
  seoSettings {
    id
    key
    settings
  }
}
```

### 2. 保存 SEO 设置

```graphql
mutation SaveSeoSettings($input: SaveSiteSettingsInput!) {
  saveSeoSettings(input: $input) {
    id
    key
    settings
  }
}
```

**变量示例：**
```json
{
  "input": {
    "settings": {
      "site": {
        "name": "我的博客",
        "description": "一个技术博客",
        "url": "https://myblog.com",
        "keywords": ["技术", "编程", "博客"]
      },
      "rss": {
        "enabled": true,
        "itemCount": 20
      },
      "sitemap": {
        "enabled": true,
        "updateFrequency": "weekly"
      },
      "analytics": {
        "googleAnalyticsId": "G-XXXXXXXXXX",
        "baiduAnalyticsId": "xxxxxxxx"
      }
    }
  }
}
```

---

## 邮件服务配置 API

### 1. 获取邮件设置

```graphql
query GetEmailSettings {
  emailSettings {
    id
    key
    settings
  }
}
```

### 2. 保存邮件设置

```graphql
mutation SaveEmailSettings($input: SaveSiteSettingsInput!) {
  saveEmailSettings(input: $input) {
    id
    key
    settings
  }
}
```

**变量示例：**
```json
{
  "input": {
    "settings": {
      "smtp": {
        "host": "smtp.gmail.com",
        "port": 587,
        "secure": true,
        "auth": {
          "user": "your-email@gmail.com",
          "pass": "your-password"
        }
      },
      "from": {
        "name": "我的博客",
        "email": "noreply@myblog.com"
      }
    }
  }
}
```

**安全提示：**
- 🔒 SMTP 密码会自动加密存储
- 🔒 读取时自动解密

---

## AI 助手配置 API

### 1. 获取 AI 设置

```graphql
query GetAiSettings {
  aiSettings {
    id
    key
    settings
  }
}
```

### 2. 保存 AI 设置

```graphql
mutation SaveAiSettings($input: SaveSiteSettingsInput!) {
  saveAiSettings(input: $input) {
    id
    key
    settings
  }
}
```

**变量示例：**
```json
{
  "input": {
    "settings": {
      "openaiApiKey": "sk-xxxxxxxxxxxxxxxx",
      "openaiBaseUrl": "https://api.openai.com/v1",
      "openaiModel": "gpt-3.5-turbo",
      "features": {
        "summaryGeneration": true,
        "contentPolishing": true,
        "tagSuggestion": true
      },
      "limits": {
        "maxRequestsPerDay": 1000,
        "maxTokensPerRequest": 2000
      }
    }
  }
}
```

**安全提示：**
- 🔒 OpenAI API Key 会自动加密存储
- 🔒 读取时自动解密

---

## 支付配置 API

### 1. 获取支付设置

```graphql
query GetPaymentSettings {
  paymentSettings {
    id
    key
    settings
  }
}
```

### 2. 保存支付设置

```graphql
mutation SavePaymentSettings($input: SaveSiteSettingsInput!) {
  savePaymentSettings(input: $input) {
    id
    key
    settings
  }
}
```

**变量示例：**
```json
{
  "input": {
    "settings": {
      "wechat": {
        "enabled": true,
        "appId": "wx1234567890",
        "appSecret": "secret-key",
        "mchId": "1234567890",
        "apiKey": "api-key",
        "notifyUrl": "https://myblog.com/api/payment/wechat/notify"
      },
      "alipay": {
        "enabled": true,
        "appId": "2021001234567890",
        "privateKey": "-----BEGIN PRIVATE KEY-----...",
        "publicKey": "-----BEGIN PUBLIC KEY-----...",
        "notifyUrl": "https://myblog.com/api/payment/alipay/notify"
      },
      "testMode": false
    }
  }
}
```

**安全提示：**
- 🔒 所有密钥（appSecret、apiKey、privateKey）会自动加密存储
- 🔒 读取时自动解密

---

## 搜索配置 API

### 1. 获取搜索设置

```graphql
query GetSearchSettings {
  searchSettings {
    id
    key
    settings
  }
}
```

### 2. 保存搜索设置

```graphql
mutation SaveSearchSettings($input: SaveSiteSettingsInput!) {
  saveSearchSettings(input: $input) {
    id
    key
    settings
  }
}
```

**变量示例：**
```json
{
  "input": {
    "settings": {
      "elasticsearchUrl": "http://localhost:9200",
      "indexName": "inkflow_posts",
      "analyzer": "chinese_analyzer",
      "features": {
        "autoIndex": true,
        "highlightEnabled": true
      }
    }
  }
}
```

---

## 主题配置 API

### 1. 获取主题设置

```graphql
query GetThemeSettings($themeId: String!) {
  themeSettings(themeId: $themeId) {
    id
    themeId
    configJson
    homePageModules
    sidebarWidgets
    updatedAt
    createdAt
  }
}
```

### 2. 保存主题设置

```graphql
mutation SaveThemeSettings($input: SaveThemeSettingsInput!) {
  saveThemeSettings(input: $input) {
    id
    themeId
    configJson
  }
}
```

### 3. 更新首页模块

```graphql
mutation UpdateHomePageModules($input: UpdateHomePageModulesInput!) {
  updateHomePageModules(input: $input) {
    id
    themeId
    homePageModules
  }
}
```

### 4. 更新侧边栏 Widgets

```graphql
mutation UpdateSidebarWidgets($input: UpdateSidebarWidgetsInput!) {
  updateSidebarWidgets(input: $input) {
    id
    themeId
    sidebarWidgets
  }
}
```

---

## 广告管理 API

### 1. 获取广告位

```graphql
query GetAdSlot($slotId: String!) {
  adSlot(slotId: $slotId) {
    id
    slotId
    name
    adCode
    isActive
    campaigns {
      id
      campaignName
      clickCount
      impressionCount
    }
  }
}
```

### 2. 创建广告位

```graphql
mutation CreateAdSlot($input: CreateAdSlotInput!) {
  createAdSlot(input: $input) {
    id
    slotId
    name
    isActive
  }
}
```

### 3. 更新广告位

```graphql
mutation UpdateAdSlot($input: UpdateAdSlotInput!) {
  updateAdSlot(input: $input) {
    id
    slotId
    name
    adCode
    isActive
  }
}
```

---

## 错误处理

### 验证错误

```json
{
  "errors": [
    {
      "message": "配置数据验证失败",
      "extensions": {
        "code": "BAD_REQUEST",
        "errors": [
          "/siteName: must NOT have more than 100 characters",
          "/siteUrl: must match format \"uri\""
        ]
      }
    }
  ]
}
```

### 加密/解密错误

```json
{
  "errors": [
    {
      "message": "加密失败",
      "extensions": {
        "code": "INTERNAL_SERVER_ERROR"
      }
    }
  ]
}
```

---

## 安全特性

### 1. JSON Schema 验证
- 所有设置在保存前都会进行 JSON Schema 验证
- 自动移除额外字段
- 验证字段类型、格式、长度、枚举值等

### 2. HTML 清理
- 使用 DOMPurify 清理所有 HTML 内容
- 防止 XSS 攻击
- 只允许安全的标签和属性

### 3. 敏感信息加密
- 使用 AES-256-GCM 加密算法
- 敏感字段自动加密存储：
  - SMTP 密码
  - OpenAI API Key
  - 支付网关密钥
- 读取时自动解密

### 4. 缓存策略
- 使用 Redis 缓存（TTL: 1小时）
- 保存时自动失效缓存
- 提升读取性能

---

## 环境变量

```bash
# 服务端口
PORT=4005

# 数据库连接
CONFIG_DATABASE_URL="postgresql://user:pass@localhost:5432/inkflow_config"

# Redis 配置
REDIS_HOST=localhost
REDIS_PORT=6379

# 加密密钥（生产环境必须修改！）
ENCRYPTION_SECRET=your-32-byte-hex-string

# 缓存 TTL
THEME_SETTINGS_CACHE_TTL=3600
AD_SLOT_CACHE_TTL=1800
```

---

## 测试

运行测试：
```bash
npm test
```

测试覆盖率：
- CryptoService: 100%
- SettingsValidatorService: 100%
- HtmlSanitizerService: 100%

---

## 最佳实践

### 1. 敏感信息处理
```typescript
// ❌ 不要在前端明文显示敏感信息
<input type="text" value={apiKey} />

// ✅ 使用密码输入框
<input type="password" value={apiKey} />
```

### 2. 验证错误处理
```typescript
try {
  await saveSiteSettings({ settings });
} catch (error) {
  if (error.extensions?.errors) {
    // 显示具体的验证错误
    error.extensions.errors.forEach(err => {
      console.error(err);
    });
  }
}
```

### 3. 缓存失效
```typescript
// 保存设置后，缓存会自动失效
// 无需手动清除缓存
await saveSiteSettings({ settings });
```

---

## 联系方式

如有问题，请联系开发团队或查看项目文档。

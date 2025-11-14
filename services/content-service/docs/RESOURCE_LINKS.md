# 外部资源链接管理

## 概述

Content Service 提供了完整的外部资源链接管理功能，允许作者为文章添加各种类型的外部资源，如下载文件、视频链接、文档等。

## 资源链接类型

系统支持以下资源类型：

| 类型 | 枚举值 | 说明 | 示例 |
|------|--------|------|------|
| 下载 | DOWNLOAD | 可下载的文件 | ZIP、RAR、EXE 等 |
| 外部链接 | EXTERNAL | 外部网站链接 | 参考资料、相关文章 |
| 视频 | VIDEO | 视频文件或视频平台链接 | YouTube、Bilibili |
| 音频 | AUDIO | 音频文件 | MP3、播客 |
| 文档 | DOCUMENT | 文档文件 | PDF、Word、Excel |

## 数据结构

### ResourceLink

```typescript
{
  title: string;        // 资源标题（必填，最多 200 字符）
  url: string;          // 资源 URL（必填，必须是有效的 HTTP/HTTPS URL）
  type: string;         // 资源类型（必填）
  description?: string; // 资源描述（可选，最多 500 字符）
}
```

## 验证规则

### 数量限制

- 每篇文章最多可以添加 **20 个**资源链接

### URL 验证

1. **格式验证**：必须是有效的 HTTP 或 HTTPS URL
2. **安全检查**：
   - 不允许链接到本地地址（localhost、127.0.0.1、内网 IP）
   - 不允许使用可疑端口（22、23、3389、5900）
3. **协议限制**：只允许 HTTP 和 HTTPS 协议

### 字段验证

- **title**: 1-200 字符，不能为空
- **url**: 必须是有效的 URL
- **type**: 必须是预定义的类型之一
- **description**: 0-500 字符（可选）

## GraphQL API

### 创建文章时添加资源链接

```graphql
mutation CreatePost {
  createPost(input: {
    title: "文章标题"
    slug: "article-slug"
    content: "文章内容"
    resourceLinks: [
      {
        title: "示例下载"
        url: "https://example.com/file.zip"
        type: "DOWNLOAD"
        description: "这是一个示例文件"
      },
      {
        title: "参考视频"
        url: "https://youtube.com/watch?v=xxx"
        type: "VIDEO"
      }
    ]
  }) {
    id
    title
    resourceLinks {
      title
      url
      type
      description
    }
  }
}
```

### 更新文章的资源链接

```graphql
mutation UpdatePost {
  updatePost(input: {
    id: "post-id"
    resourceLinks: [
      {
        title: "新的资源"
        url: "https://example.com/new-resource.pdf"
        type: "DOCUMENT"
      }
    ]
  }) {
    id
    resourceLinks {
      title
      url
      type
    }
  }
}
```

### 添加单个资源链接

```graphql
mutation AddResourceLink {
  addResourceLink(
    postId: "post-id"
    link: {
      title: "额外资源"
      url: "https://example.com/resource.mp3"
      type: "AUDIO"
      description: "音频资源"
    }
  ) {
    id
    resourceLinks {
      title
      url
      type
    }
  }
}
```

### 删除资源链接

```graphql
mutation RemoveResourceLink {
  removeResourceLink(
    postId: "post-id"
    linkIndex: 0  # 删除第一个资源链接
  ) {
    id
    resourceLinks {
      title
      url
      type
    }
  }
}
```

## 使用示例

### 场景 1：添加下载资源

```graphql
mutation {
  updatePost(input: {
    id: "post-123"
    resourceLinks: [
      {
        title: "源代码下载"
        url: "https://github.com/user/repo/archive/main.zip"
        type: "DOWNLOAD"
        description: "项目完整源代码"
      },
      {
        title: "配置文件模板"
        url: "https://example.com/config-template.json"
        type: "DOWNLOAD"
        description: "配置文件示例"
      }
    ]
  }) {
    id
    resourceLinks {
      title
      url
      type
      description
    }
  }
}
```

### 场景 2：添加视频教程

```graphql
mutation {
  addResourceLink(
    postId: "post-123"
    link: {
      title: "视频教程"
      url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
      type: "VIDEO"
      description: "详细的视频讲解"
    }
  ) {
    id
    resourceLinks {
      title
      url
      type
    }
  }
}
```

### 场景 3：添加参考文档

```graphql
mutation {
  updatePost(input: {
    id: "post-123"
    resourceLinks: [
      {
        title: "官方文档"
        url: "https://docs.example.com/guide"
        type: "EXTERNAL"
        description: "官方使用指南"
      },
      {
        title: "API 参考"
        url: "https://api.example.com/reference.pdf"
        type: "DOCUMENT"
        description: "完整的 API 文档"
      }
    ]
  }) {
    id
    resourceLinks {
      title
      url
      type
    }
  }
}
```

## 访问控制集成

资源链接与文章的访问控制系统集成：

1. **公开文章**：所有人都可以看到资源链接
2. **付费文章**：只有有权限的用户才能看到资源链接
3. **受限内容**：当用户没有权限时，resourceLinks 字段返回空数组

```graphql
query {
  post(id: "paid-post-id") {
    title
    accessLevel
    isRestricted
    resourceLinks {  # 如果用户没有权限，这里返回 []
      title
      url
      type
    }
  }
}
```

## 自动类型推断

系统可以根据 URL 自动推断资源类型：

| URL 特征 | 推断类型 |
|---------|---------|
| .mp4, .avi, .mov 等 | VIDEO |
| .mp3, .wav, .ogg 等 | AUDIO |
| .pdf, .doc, .xls 等 | DOCUMENT |
| .zip, .rar, .exe 等 | DOWNLOAD |
| youtube.com, bilibili.com | VIDEO |
| 其他 | EXTERNAL |

## 安全考虑

### URL 清理

所有 URL 都会经过清理和验证：

1. 去除首尾空格
2. 验证 URL 格式
3. 检查协议安全性
4. 检查目标地址安全性

### XSS 防护

- 标题和描述会被清理，防止 XSS 攻击
- URL 只允许 HTTP/HTTPS 协议
- 不允许 javascript: 等危险协议

### 权限控制

- 只有文章作者可以添加、修改、删除资源链接
- 需要登录才能进行资源链接管理操作

## 前端集成示例

### Vue 组件示例

```vue
<template>
  <div class="resource-links">
    <h3>相关资源</h3>
    <ul>
      <li v-for="(link, index) in post.resourceLinks" :key="index">
        <a :href="link.url" target="_blank" rel="noopener noreferrer">
          <span class="icon" :class="`icon-${link.type.toLowerCase()}`"></span>
          <span class="title">{{ link.title }}</span>
        </a>
        <p v-if="link.description" class="description">
          {{ link.description }}
        </p>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  post: Object,
});

const hasResources = computed(() => {
  return props.post.resourceLinks && props.post.resourceLinks.length > 0;
});
</script>
```

### 资源链接编辑器

```vue
<template>
  <div class="resource-editor">
    <div v-for="(link, index) in links" :key="index" class="link-item">
      <input v-model="link.title" placeholder="资源标题" />
      <input v-model="link.url" placeholder="资源 URL" />
      <select v-model="link.type">
        <option value="DOWNLOAD">下载</option>
        <option value="EXTERNAL">外部链接</option>
        <option value="VIDEO">视频</option>
        <option value="AUDIO">音频</option>
        <option value="DOCUMENT">文档</option>
      </select>
      <textarea v-model="link.description" placeholder="描述（可选）"></textarea>
      <button @click="removeLink(index)">删除</button>
    </div>
    <button @click="addLink">添加资源链接</button>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const links = ref([]);

const addLink = () => {
  links.value.push({
    title: '',
    url: '',
    type: 'EXTERNAL',
    description: '',
  });
};

const removeLink = (index) => {
  links.value.splice(index, 1);
};
</script>
```

## 错误处理

### 常见错误

| 错误信息 | 原因 | 解决方案 |
|---------|------|---------|
| "资源链接数量不能超过 20 个" | 超过数量限制 | 删除一些不必要的链接 |
| "URL 格式无效" | URL 格式错误 | 检查 URL 是否完整且正确 |
| "不允许链接到本地地址" | 尝试链接内网地址 | 使用公网可访问的 URL |
| "标题不能为空" | 标题字段为空 | 填写资源标题 |

## 最佳实践

1. **使用描述性标题**：让用户清楚知道资源的内容
2. **添加描述信息**：为重要资源添加详细描述
3. **选择正确的类型**：帮助用户识别资源类型
4. **验证链接有效性**：定期检查资源链接是否仍然有效
5. **合理数量**：不要添加过多资源链接，保持内容聚焦

## 未来扩展

1. **链接预览**：自动获取链接的标题、描述和缩略图
2. **链接检查**：定期检查链接是否失效
3. **下载统计**：记录资源的下载次数
4. **资源分组**：支持将资源链接分组管理
5. **内部资源**：支持链接到系统内部的媒体文件

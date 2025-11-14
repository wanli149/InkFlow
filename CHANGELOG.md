# 更新日志

本文件记录了墨流 InkFlow 项目的所有重要变更。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [未发布]

### 新增
- 初始化项目基础架构
- 创建 Monorepo 项目结构
- 配置 TypeScript、ESLint、Prettier 开发工具
- 设置 Docker 容器化环境
- 配置 PostgreSQL、Redis、ElasticSearch 数据库服务
- 创建共享类型包 (@inkflow/shared-types)
- 创建共享工具包 (@inkflow/shared-utils)
- 搭建 7 个微服务基础结构
- 搭建 2 个客户端应用基础结构
- 创建璞玉主题 CSS 变量系统
- 添加项目文档（README、GETTING_STARTED、CONTRIBUTING）

### 变更
- 无

### 修复
- 无

### 移除
- 无

---

## 版本说明

### 版本号格式

版本号格式：`主版本号.次版本号.修订号`

- **主版本号**：不兼容的 API 修改
- **次版本号**：向下兼容的功能性新增
- **修订号**：向下兼容的问题修正

### 变更类型

- **新增 (Added)**：新功能
- **变更 (Changed)**：现有功能的变更
- **弃用 (Deprecated)**：即将移除的功能
- **移除 (Removed)**：已移除的功能
- **修复 (Fixed)**：Bug 修复
- **安全 (Security)**：安全相关的修复
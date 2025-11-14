# Git 仓库设置指南

## 📋 项目信息

- **仓库地址**: https://github.com/wanli149/InkFlow
- **许可证**: MIT License
- **自述文件**: ✅ README.md 已存在

## 🚀 初始化 Git 仓库

### 1. 安装 Git

如果系统没有 Git，请先安装：

**Windows:**
- 下载：https://git-scm.com/download/win
- 或使用 winget: `winget install Git.Git`

**验证安装:**
```bash
git --version
```

### 2. 初始化仓库

```bash
# 初始化 Git 仓库
git init

# 添加远程仓库
git remote add origin https://github.com/wanli149/InkFlow.git

# 验证远程仓库
git remote -v
```

### 3. 配置 Git 用户信息

```bash
# 设置用户名
git config user.name "Your Name"

# 设置邮箱
git config user.email "your.email@example.com"

# 查看配置
git config --list
```

### 4. 首次提交

```bash
# 添加所有文件
git add .

# 创建首次提交
git commit -m "feat: initial commit - InkFlow blog system"

# 推送到远程仓库
git branch -M main
git push -u origin main
```

## 📝 关于项目文件

### ✅ 自述文件 (README.md)

项目**已有**完整的 README.md 文件，包含：
- 系统架构说明
- 技术栈介绍
- 快速开始指南
- 功能特性列表

**建议：** README 内容完善，无需修改。

### ✅ 许可证 (LICENSE)

项目使用 **MIT License**，这是一个：

**优点：**
- ✅ 非常宽松的开源许可证
- ✅ 允许商业使用
- ✅ 允许修改和分发
- ✅ 允许私有使用
- ✅ 允许专利使用
- ✅ 社区广泛接受

**适用场景：**
- ✅ 个人项目
- ✅ 商业项目
- ✅ 开源社区项目
- ✅ 企业内部使用

**结论：** MIT License **非常适合**你的项目！

### 其他许可证对比

如果需要更严格的保护，可以考虑：

| 许可证 | 商业使用 | 修改 | 分发 | 专利 | 要求开源 |
|--------|---------|------|------|------|---------|
| MIT | ✅ | ✅ | ✅ | ✅ | ❌ |
| Apache 2.0 | ✅ | ✅ | ✅ | ✅ | ❌ |
| GPL v3 | ✅ | ✅ | ✅ | ✅ | ✅ |
| AGPL v3 | ✅ | ✅ | ✅ | ✅ | ✅ (含网络) |

**推荐：** 保持 MIT License，除非有特殊需求。

## 🔧 CI/CD 配置

### GitHub Actions

项目已包含 CI/CD 配置示例：
- `.github/workflows/database-migrations.yml.example`

**启用步骤：**

1. 复制示例文件：
```bash
copy .github\workflows\database-migrations.yml.example .github\workflows\database-migrations.yml
```

2. 在 GitHub 仓库设置 Secrets：
   - `PROD_AUTH_DATABASE_URL`
   - `PROD_CONTENT_DATABASE_URL`
   - `PROD_MEDIA_DATABASE_URL`
   - `PROD_CONFIG_DATABASE_URL`
   - `PROD_MONETIZATION_DATABASE_URL`

3. 推送代码后自动触发工作流

## 📚 Git 工作流建议

### 分支策略

```
main (生产环境)
  ├── develop (开发环境)
  │   ├── feature/new-feature
  │   ├── feature/another-feature
  │   └── bugfix/fix-issue
  └── hotfix/critical-fix
```

### 提交规范

使用 Conventional Commits：

```bash
# 新功能
git commit -m "feat: add user authentication"

# 修复 bug
git commit -m "fix: resolve login issue"

# 文档更新
git commit -m "docs: update README"

# 性能优化
git commit -m "perf: optimize database queries"

# 重构
git commit -m "refactor: restructure auth service"

# 测试
git commit -m "test: add unit tests for auth"

# 构建/部署
git commit -m "build: update dependencies"
```

## 🔐 保护敏感信息

### 已配置的 .gitignore

项目已创建 `.gitignore` 文件，保护：
- ✅ 环境变量文件 (.env)
- ✅ node_modules
- ✅ 构建产物
- ✅ 日志文件
- ✅ IDE 配置

### 检查敏感信息

```bash
# 检查是否有敏感文件被追踪
git status

# 如果误提交了敏感文件
git rm --cached .env
git commit -m "chore: remove sensitive files"
```

## 🚀 部署工作流

### 1. 开发环境

```bash
git checkout develop
git pull origin develop
# 开发和测试
git add .
git commit -m "feat: your feature"
git push origin develop
```

### 2. 生产环境

```bash
# 合并到 main
git checkout main
git merge develop
git push origin main

# 自动触发 CI/CD
# - 运行测试
# - 执行数据库迁移
# - 部署应用
```

## 📖 相关文档

- [数据库迁移指南](./DATABASE_MIGRATIONS.md)
- [项目架构文档](./ARCHITECTURE.md)
- [安全实施文档](./SECURITY_IMPLEMENTATION.md)

## 🆘 常见问题

### Q: 如何撤销提交？

```bash
# 撤销最后一次提交（保留更改）
git reset --soft HEAD~1

# 撤销最后一次提交（丢弃更改）
git reset --hard HEAD~1
```

### Q: 如何解决冲突？

```bash
# 拉取最新代码
git pull origin main

# 手动解决冲突
# 编辑冲突文件

# 标记为已解决
git add .
git commit -m "merge: resolve conflicts"
```

### Q: 如何查看提交历史？

```bash
# 查看提交历史
git log --oneline --graph --all

# 查看某个文件的历史
git log --follow -- path/to/file
```

## ✅ 检查清单

设置 Git 仓库前的检查：

- [ ] 安装 Git
- [ ] 配置用户信息
- [ ] 检查 .gitignore
- [ ] 确认没有敏感信息
- [ ] 创建 GitHub 仓库
- [ ] 添加远程地址
- [ ] 首次提交
- [ ] 推送到远程
- [ ] 配置 CI/CD
- [ ] 设置分支保护规则

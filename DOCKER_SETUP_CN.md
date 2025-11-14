# Docker 国内镜像配置指南

## 问题描述

在国内环境下，Docker 从官方镜像源 `docker.io` 拉取镜像时可能会遇到网络问题，导致镜像拉取失败。

## 解决方案

### Windows Docker Desktop 配置

1. **打开 Docker Desktop**

2. **进入设置**
   - 点击右上角的齿轮图标（Settings）

3. **配置镜像加速器**
   - 选择 `Docker Engine`
   - 在 JSON 配置中添加以下内容：

```json
{
  "registry-mirrors": [
    "https://docker.mirrors.ustc.edu.cn",
    "https://hub-mirror.c.163.com",
    "https://mirror.baidubce.com"
  ]
}
```

4. **应用并重启**
   - 点击 `Apply & Restart` 按钮
   - 等待 Docker 重启完成

### 验证配置

运行以下命令验证镜像源配置：

```powershell
docker info
```

查看输出中的 `Registry Mirrors` 部分，应该显示配置的镜像源。

### 重新启动项目

配置完成后，重新启动 Docker Compose：

```powershell
# 停止现有容器
docker-compose down

# 重新启动
docker-compose up -d
```

## 国内可用的 Docker 镜像源

### 推荐镜像源

1. **中国科技大学镜像**
   - `https://docker.mirrors.ustc.edu.cn`
   - 稳定性：⭐⭐⭐⭐⭐

2. **网易云镜像**
   - `https://hub-mirror.c.163.com`
   - 稳定性：⭐⭐⭐⭐

3. **百度云镜像**
   - `https://mirror.baidubce.com`
   - 稳定性：⭐⭐⭐⭐

4. **阿里云镜像**（需要注册）
   - `https://[your-id].mirror.aliyuncs.com`
   - 访问 https://cr.console.aliyun.com/cn-hangzhou/instances/mirrors 获取专属加速地址
   - 稳定性：⭐⭐⭐⭐⭐

### 备用镜像源

- Docker 中国官方镜像：`https://registry.docker-cn.com`
- 七牛云镜像：`https://reg-mirror.qiniu.com`

## 完整配置示例

```json
{
  "builder": {
    "gc": {
      "defaultKeepStorage": "20GB",
      "enabled": true
    }
  },
  "experimental": false,
  "features": {
    "buildkit": true
  },
  "registry-mirrors": [
    "https://docker.mirrors.ustc.edu.cn",
    "https://hub-mirror.c.163.com",
    "https://mirror.baidubce.com"
  ]
}
```

## 常见问题

### Q1: 配置后仍然无法拉取镜像？

**解决方案**:
1. 确认 Docker Desktop 已完全重启
2. 尝试更换其他镜像源
3. 检查网络连接和防火墙设置
4. 尝试使用 VPN

### Q2: 如何查看当前使用的镜像源？

```powershell
docker info | Select-String "Registry Mirrors"
```

### Q3: 镜像源配置文件位置

- **Windows**: Docker Desktop 设置界面
- **Linux**: `/etc/docker/daemon.json`
- **macOS**: Docker Desktop 设置界面

### Q4: 拉取镜像时指定镜像源

如果不想修改全局配置，可以在拉取时指定镜像源：

```powershell
docker pull docker.mirrors.ustc.edu.cn/library/postgres:15-alpine
```

## 手动拉取镜像

如果自动拉取失败，可以手动拉取所需镜像：

```powershell
# PostgreSQL
docker pull postgres:15-alpine

# Redis
docker pull redis:7-alpine

# OpenSearch
docker pull opensearchproject/opensearch:2.8.0

# MinIO
docker pull minio/minio:latest

# Adminer
docker pull adminer:latest
```

## 项目启动步骤

配置完镜像源后，按以下步骤启动项目：

```powershell
# 1. 停止现有容器（如果有）
docker-compose down

# 2. 清理（可选）
docker-compose down -v

# 3. 启动服务
docker-compose up -d

# 4. 查看日志
docker-compose logs -f

# 5. 检查服务状态
docker-compose ps
```

## 验证服务

启动后，验证各服务是否正常运行：

```powershell
# 检查所有容器状态
docker ps

# 测试 PostgreSQL 连接
docker exec -it inkflow-postgres psql -U inkflow_user -d inkflow_db -c "SELECT 1;"

# 测试 Redis 连接
docker exec -it inkflow-redis redis-cli ping

# 访问 Adminer
# 浏览器打开: http://localhost:8080
```

## 性能优化建议

### 1. 增加 Docker 资源限制

在 Docker Desktop 设置中：
- **Memory**: 建议 4GB 以上
- **CPUs**: 建议 2 核以上
- **Disk**: 建议 20GB 以上

### 2. 启用 BuildKit

在 `daemon.json` 中添加：

```json
{
  "features": {
    "buildkit": true
  }
}
```

### 3. 配置存储驱动

```json
{
  "storage-driver": "overlay2"
}
```

## 故障排查

### 镜像拉取超时

```powershell
# 增加超时时间
$env:COMPOSE_HTTP_TIMEOUT=300
docker-compose up -d
```

### 清理 Docker 缓存

```powershell
# 清理未使用的镜像
docker image prune -a

# 清理所有未使用的资源
docker system prune -a --volumes
```

### 重置 Docker

如果问题持续，可以尝试重置 Docker Desktop：
1. 打开 Docker Desktop
2. Settings → Troubleshoot → Reset to factory defaults

## 参考资料

- [Docker 官方文档](https://docs.docker.com/)
- [中科大镜像站](https://mirrors.ustc.edu.cn/help/dockerhub.html)
- [阿里云容器镜像服务](https://cr.console.aliyun.com/)

---

**最后更新**: 2025年11月8日  
**维护者**: DevOps Team

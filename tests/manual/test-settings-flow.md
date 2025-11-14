# 站点设置更新流程测试

## 测试步骤

### 1. 打开管理页面
访问：http://localhost:3001/settings

### 2. 修改设置
- 修改"网站名称"为：`我的测试博客 2024`
- 点击"保存设置"
- 等待显示"设置保存成功"

### 3. 打开主题页面（新标签页）
访问：http://localhost:3000

### 4. 验证更新
检查以下位置是否显示新名称：
- 浏览器标签标题
- 页面头部 Logo
- 页面底部版权信息

### 5. 如果没有更新
1. 硬刷新页面（Ctrl+Shift+R 或 Ctrl+F5）
2. 检查浏览器控制台是否有错误
3. 查看控制台日志：
   - 应该看到 `[Site Settings] Loaded from backend: 我的测试博客 2024`

## 技术说明

### 数据流
```
管理页面 → GraphQL Mutation → Config Service → PostgreSQL + Redis
                                                        ↓
主题页面 → GraphQL Query → Gateway → Config Service → Redis/PostgreSQL
```

### 缓存策略
1. **Config Service**: 使用 Redis 缓存（1小时 TTL）
2. **Gateway**: 使用 Redis 缓存（5分钟 TTL）
3. **客户端**: 使用 `fetchPolicy: 'network-only'` 总是获取最新数据

### 缓存清除
保存设置时会：
1. Config Service 自动清除 Redis 缓存
2. 管理页面调用 Gateway 的 `/cache/invalidate` 端点
3. 主题页面使用 `network-only` 策略绕过客户端缓存

## 故障排查

### 问题：主题页面显示"Apollo 客户端未初始化"
**原因**：Apollo 插件还没有完全初始化
**解决**：已添加 100ms 延迟和重试机制

### 问题：保存后主题没有更新
**可能原因**：
1. Redis 缓存没有清除
2. 浏览器缓存了旧数据
3. Gateway 缓存没有清除

**解决方法**：
1. 硬刷新浏览器（Ctrl+Shift+R）
2. 检查 Gateway 日志确认缓存清除成功
3. 重启 Config Service 和 Gateway

### 问题：控制台显示 refetchQueries 错误
**原因**：查询没有在缓存中注册
**解决**：已移除 `refetchQueries`，改用直接的缓存清除机制

## 优化建议

### 实时更新（未来）
可以考虑使用 WebSocket 或 Server-Sent Events 实现：
1. 管理页面保存设置时发送事件
2. 主题页面监听事件并自动刷新
3. 无需手动刷新页面

### 缓存优化
1. 减少 Redis 缓存 TTL（当前 1小时可能太长）
2. 使用更细粒度的缓存键
3. 实现缓存预热机制

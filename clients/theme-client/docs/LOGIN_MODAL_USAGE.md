# 主题客户端登录弹窗使用指南

## 概述

主题客户端现在支持弹窗式的登录和注册功能，用户无需跳转到单独的页面即可完成认证操作。

## 功能特性

### 登录弹窗 (LoginModal.vue)
- 支持邮箱或用户名登录
- 实时表单验证
- 错误提示显示
- 加载状态指示
- 支持 ESC 键关闭
- 可切换到注册弹窗

### 注册弹窗 (RegisterModal.vue)
- 用户名、邮箱、密码注册
- 密码确认验证
- 实时表单验证
- 错误提示显示
- 加载状态指示
- 支持 ESC 键关闭
- 可切换到登录弹窗

## 使用方式

### 1. 导航栏按钮
在主题头部导航栏中，未登录用户可以看到：
- "登录" 按钮 - 打开登录弹窗
- "注册" 按钮 - 打开注册弹窗

### 2. 程序化调用
可以通过全局事件触发弹窗：

```javascript
// 打开登录弹窗
window.dispatchEvent(new CustomEvent('open-login-modal'));

// 打开注册弹窗
window.dispatchEvent(new CustomEvent('open-register-modal'));
```

### 3. 组件集成
在其他组件中可以直接导入和使用：

```vue
<template>
  <div>
    <button @click="showLogin = true">登录</button>
    <LoginModal 
      :is-open="showLogin" 
      @close="showLogin = false"
      @switch-to-register="handleSwitchToRegister"
    />
  </div>
</template>

<script setup>
import LoginModal from '~/components/LoginModal.vue';

const showLogin = ref(false);

const handleSwitchToRegister = () => {
  showLogin.value = false;
  // 打开注册弹窗逻辑
};
</script>
```

## 样式定制

弹窗组件使用了璞玉主题的 CSS 变量，可以通过修改主题配置来自定义外观：

- `--puyu-accent-color`: 主色调
- `--puyu-secondary-background`: 弹窗背景色
- `--puyu-border-color`: 边框颜色
- `--puyu-heading-text`: 标题文字颜色
- `--puyu-transition-speed`: 动画速度

## 认证流程

1. 用户点击登录/注册按钮
2. 弹窗打开，显示相应表单
3. 用户填写信息并提交
4. 调用 GraphQL 认证接口
5. 成功后自动关闭弹窗，更新用户状态
6. 失败时显示错误信息

## 技术实现

- 使用 Vue 3 Composition API
- 集成 @vue/apollo-composable 进行 GraphQL 调用
- 使用 Pinia 进行状态管理
- 支持 TypeScript 类型检查
- 响应式设计，支持移动端

## 测试

在开发环境中，主页包含了测试按钮来验证弹窗功能：
- "测试登录弹窗" - 触发登录弹窗
- "测试注册弹窗" - 触发注册弹窗

## 注意事项

1. 弹窗使用 `Teleport` 组件渲染到 `body` 元素
2. 支持键盘导航和无障碍访问
3. 在 SSR 环境中正确处理客户端渲染
4. 自动处理表单重置和错误清理
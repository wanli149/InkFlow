<template>
  <div class="register-page">
    <div class="register-container">
      <h1>用户注册</h1>
      <p>注册功能开发中...</p>
      <NuxtLink to="/" class="back-link">返回首页</NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  title: '用户注册',
  layout: 'default',
});
</script>

<style scoped lang="scss">
.register-page {
  min-height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.register-container {
  text-align: center;
  max-width: 400px;
}

.back-link {
  display: inline-block;
  margin-top: 1rem;
  color: var(--accent-color, #3A5F5B);
  text-decoration: underline;
}
</style>

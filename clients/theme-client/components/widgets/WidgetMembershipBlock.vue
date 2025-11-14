<template>
  <div class="widget-membership-block">
    <div class="points-header">
      <h3 class="points-title">积分商城</h3>
      <p class="points-subtitle">获取积分，解锁更多内容</p>
    </div>

    <div class="points-benefits">
      <div class="benefit-item">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>每日签到领积分</span>
      </div>
      <div class="benefit-item">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>邀请好友得奖励</span>
      </div>
      <div class="benefit-item">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>解锁专属资源</span>
      </div>
      <div class="benefit-item">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>阅读付费文章</span>
      </div>
    </div>

    <NuxtLink to="/points" class="points-button">
      查看积分详情
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
// 积分区块组件
</script>

<style scoped>
.widget-membership-block {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 1rem;
  padding: 1.5rem;
  color: white;
}

.points-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.points-title {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
}

.points-subtitle {
  font-size: 0.875rem;
  opacity: 0.9;
  margin: 0;
}

.points-benefits {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.benefit-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
}

.benefit-item svg {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
}

.points-button {
  display: block;
  width: 100%;
  padding: 0.75rem;
  background: white;
  color: #667eea;
  text-align: center;
  border-radius: 0.5rem;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s ease;
}

.points-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}
</style>

<template>
  <div class="admin-layout">
    <!-- 移动端遮罩 -->
    <ClientOnly>
      <div
        v-if="mobileMenuOpen"
        class="mobile-overlay"
        @click="mobileMenuOpen = false"
      ></div>
    </ClientOnly>

    <!-- 侧边栏 -->
    <aside class="admin-sidebar" :class="{ 'collapsed': sidebarCollapsed, 'mobile-open': mobileMenuOpen }">
      <div class="sidebar-header">
        <div class="logo-section">
          <div class="logo-icon">
            <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="3" fill="currentColor"/>
              <path d="M12 1v6M12 17v6M4.22 4.22l4.24 4.24M15.54 15.54l4.24 4.24M1 12h6M17 12h6M4.22 19.78l4.24-4.24M15.54 8.46l4.24-4.24" stroke="currentColor" stroke-width="1.5"/>
            </svg>
          </div>
          <div class="logo-text" :class="{ 'hidden': sidebarCollapsed }">
            <h1 class="brand-name">墨流管理</h1>
          </div>
        </div>
        <button class="collapse-btn" @click="toggleSidebar">
          <ChevronLeftIcon class="w-5 h-5" :class="{ 'rotate-180': sidebarCollapsed }" />
        </button>
      </div>

      <nav class="sidebar-nav">
        <!-- 仪表盘 -->
        <ul class="nav-list">
          <li>
            <NuxtLink to="/" class="nav-item">
              <HomeIcon class="nav-icon" />
              <span :class="{ 'hidden': sidebarCollapsed }">仪表盘</span>
            </NuxtLink>
          </li>
        </ul>

        <!-- 内容管理 -->
        <div class="nav-section" :class="{ 'hidden': sidebarCollapsed }">
          <h3 class="nav-section-title">内容管理</h3>
        </div>
        <ul class="nav-list">
          <li>
            <NuxtLink to="/posts" class="nav-item">
              <DocumentTextIcon class="nav-icon" />
              <span :class="{ 'hidden': sidebarCollapsed }">文章管理</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/pages" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">页面管理</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/categories" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">分类管理</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/tags" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">标签管理</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/comments" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">评论管理</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/media" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">媒体库</span>
            </NuxtLink>
          </li>
        </ul>

        <!-- 用户管理 -->
        <div class="nav-section" :class="{ 'hidden': sidebarCollapsed }">
          <h3 class="nav-section-title">用户管理</h3>
        </div>
        <ul class="nav-list">
          <li>
            <NuxtLink to="/users" class="nav-item">
              <UsersIcon class="nav-icon" />
              <span :class="{ 'hidden': sidebarCollapsed }">用户列表</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/users/roles" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">角色权限</span>
            </NuxtLink>
          </li>
        </ul>

        <!-- 积分管理 -->
        <div class="nav-section" :class="{ 'hidden': sidebarCollapsed }">
          <h3 class="nav-section-title">积分管理</h3>
        </div>
        <ul class="nav-list">
          <li>
            <NuxtLink to="/points/packages" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">积分套餐</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/points/transactions" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">交易记录</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/points/statistics" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">积分统计</span>
            </NuxtLink>
          </li>
        </ul>

        <!-- 资源管理 -->
        <div class="nav-section" :class="{ 'hidden': sidebarCollapsed }">
          <h3 class="nav-section-title">资源管理</h3>
        </div>
        <ul class="nav-list">
          <li>
            <NuxtLink to="/resources/list" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">资源列表</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/resources/access-records" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">获取记录</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/resources/statistics" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">资源统计</span>
            </NuxtLink>
          </li>
        </ul>

        <!-- 广告管理 -->
        <div class="nav-section" :class="{ 'hidden': sidebarCollapsed }">
          <h3 class="nav-section-title">广告管理</h3>
        </div>
        <ul class="nav-list">
          <li>
            <NuxtLink to="/ads" class="nav-item">
              <MegaphoneIcon class="nav-icon" />
              <span :class="{ 'hidden': sidebarCollapsed }">广告位</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/ads/reward-config" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">奖励配置</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/ads/statistics" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">广告统计</span>
            </NuxtLink>
          </li>
        </ul>

        <!-- 邀请管理 -->
        <div class="nav-section" :class="{ 'hidden': sidebarCollapsed }">
          <h3 class="nav-section-title">邀请管理</h3>
        </div>
        <ul class="nav-list">
          <li>
            <NuxtLink to="/invites/records" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">邀请记录</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/invites/config" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">奖励配置</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/invites/statistics" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">邀请统计</span>
            </NuxtLink>
          </li>
        </ul>

        <!-- 签到管理 -->
        <div class="nav-section" :class="{ 'hidden': sidebarCollapsed }">
          <h3 class="nav-section-title">签到管理</h3>
        </div>
        <ul class="nav-list">
          <li>
            <NuxtLink to="/sign-in/records" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">签到记录</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/sign-in/config" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">奖励配置</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/sign-in/statistics" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">签到统计</span>
            </NuxtLink>
          </li>
        </ul>

        <!-- 主题配置 -->
        <div class="nav-section" :class="{ 'hidden': sidebarCollapsed }">
          <h3 class="nav-section-title">主题配置</h3>
        </div>
        <ul class="nav-list">
          <li>
            <NuxtLink to="/theme" class="nav-item">
              <PaintBrushIcon class="nav-icon" />
              <span :class="{ 'hidden': sidebarCollapsed }">璞玉主题</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/theme/navigation" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">导航管理</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/theme/home-modules" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">首页模块</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/theme/widgets" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zM14 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1h-4a1 1 0 01-1-1v-3z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">Widget 管理</span>
            </NuxtLink>
          </li>
        </ul>

        <!-- 系统设置 -->
        <div class="nav-section" :class="{ 'hidden': sidebarCollapsed }">
          <h3 class="nav-section-title">系统设置</h3>
        </div>
        <ul class="nav-list">
          <li>
            <NuxtLink to="/settings" class="nav-item">
              <CogIcon class="nav-icon" />
              <span :class="{ 'hidden': sidebarCollapsed }">基本设置</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/settings/social" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">社交管理</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/settings/seo" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">SEO 设置</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/settings/email" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">邮件服务</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/settings/payment" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">支付配置</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/settings/pwa" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">PWA 设置</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/settings/performance" class="nav-item">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span :class="{ 'hidden': sidebarCollapsed }">性能监控</span>
            </NuxtLink>
          </li>
        </ul>
      </nav>
    </aside>

    <!-- 主要内容区域 -->
    <div class="admin-main" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
      <!-- 顶部导航栏 -->
      <header class="admin-header">
        <div class="header-left">
          <!-- 移动端菜单按钮 -->
          <button class="mobile-menu-btn" @click="mobileMenuOpen = !mobileMenuOpen">
            <Bars3Icon class="w-6 h-6" />
          </button>
          
          <div class="breadcrumb">
            <span class="breadcrumb-item">{{ currentPageTitle }}</span>
          </div>
        </div>

        <div class="header-right">
          <ClientOnly>
            <div class="user-menu">
              <span class="user-name">{{ user?.username || 'Admin' }}</span>
              <button class="logout-btn" @click="handleLogout" title="登出">
                <ArrowRightOnRectangleIcon class="w-5 h-5" />
              </button>
            </div>
            <template #fallback>
              <div class="user-menu">
                <span class="user-name">Admin</span>
                <button class="logout-btn" title="登出">
                  <ArrowRightOnRectangleIcon class="w-5 h-5" />
                </button>
              </div>
            </template>
          </ClientOnly>
        </div>
      </header>

      <!-- 页面内容 -->
      <main class="admin-content">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowRightOnRectangleIcon,
  HomeIcon,
  PaintBrushIcon,
  DocumentTextIcon,
  UsersIcon,
  MegaphoneIcon,
  CurrencyDollarIcon,
  CogIcon,
  ChevronLeftIcon,
  Bars3Icon,
} from '@heroicons/vue/24/outline';

const { logout, user } = useAuth();
const route = useRoute();

// 使用 process.client 确保只在客户端初始化状态
const sidebarCollapsed = ref(false);
const mobileMenuOpen = ref(false);

const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value;
  // 保存状态到 localStorage
  if (process.client) {
    localStorage.setItem('admin_sidebar_collapsed', sidebarCollapsed.value.toString());
  }
};

const handleLogout = () => {
  logout();
};

// 在客户端恢复侧边栏状态
onMounted(() => {
  if (process.client) {
    const saved = localStorage.getItem('admin_sidebar_collapsed');
    if (saved) {
      sidebarCollapsed.value = saved === 'true';
    }
  }
});

// 监听路由变化，关闭移动端菜单
watch(() => route.path, () => {
  mobileMenuOpen.value = false;
});

// 根据路由获取页面标题
const currentPageTitle = computed(() => {
  const titleMap: Record<string, string> = {
    '/': '仪表盘',
    '/theme': '璞玉主题配置',
    '/theme/navigation': '导航管理',
    '/theme/home-modules': '首页模块',
    '/theme/widgets': 'Widget 管理',
    '/posts': '文章管理',
    '/pages': '页面管理',
    '/categories': '分类管理',
    '/tags': '标签管理',
    '/comments': '评论管理',
    '/media': '媒体库',
    '/users': '用户列表',
    '/users/roles': '角色权限',
    '/points/packages': '积分套餐管理',
    '/points/transactions': '积分交易记录',
    '/points/adjust': '手动调整积分',
    '/points/config': '积分兑换配置',
    '/points/statistics': '积分统计分析',
    '/resources/list': '资源列表管理',
    '/resources/access-records': '资源获取记录',
    '/resources/platforms': '网盘平台管理',
    '/resources/statistics': '资源统计分析',
    '/ads': '广告位管理',
    '/ads/campaigns': '广告活动',
    '/ads/reward-config': '广告奖励配置',
    '/ads/views': '广告观看记录',
    '/ads/statistics': '广告统计分析',
    '/invites/records': '邀请记录列表',
    '/invites/config': '邀请奖励配置',
    '/invites/statistics': '邀请统计分析',
    '/sign-in/records': '签到记录列表',
    '/sign-in/config': '签到奖励配置',
    '/sign-in/statistics': '签到统计分析',
    '/monetization/orders': '支付记录',
    '/settings': '基本设置',
    '/settings/social': '社交管理',
    '/settings/seo': 'SEO 设置',
    '/settings/email': '邮件服务配置',
    '/settings/payment': '支付配置',
    '/settings/pwa': 'PWA 设置',
    '/settings/performance': '性能监控',
  };
  
  return titleMap[route.path] || '管理后台';
});
</script>

<style scoped lang="scss">
.admin-layout {
  display: flex;
  min-height: 100vh;
  background-color: #f8fafc;
}

// 侧边栏样式
.admin-sidebar {
  width: 240px;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  position: fixed;
  height: 100vh;
  left: 0;
  top: 0;
  z-index: 50;
  transition: width 0.3s ease;
  
  &.collapsed {
    width: 64px;
  }
}

.sidebar-header {
  padding: 1rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 64px;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.logo-icon {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #3A5F5B, #2d4a47);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.logo-text {
  .brand-name {
    font-size: 1.125rem;
    font-weight: 600;
    margin: 0;
    color: #1e293b;
  }
}

.collapse-btn {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f1f5f9;
    color: #334155;
  }
  
  svg {
    transition: transform 0.3s ease;
  }
}

.sidebar-nav {
  flex: 1;
  padding: 1rem 0;
  overflow-y: auto;
}

.nav-section {
  margin-bottom: 1.5rem;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.nav-section-title {
  font-size: 0.8125rem;
  font-weight: 700;
  color: #475569;
  margin: 1rem 0 0.75rem 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.nav-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 1rem;
  margin: 0 0.5rem;
  color: #64748b;
  text-decoration: none;
  font-weight: 500;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
  position: relative;
  border-radius: 6px;
  
  &:hover {
    background: #f8fafc;
    color: #334155;
  }
  
  &.router-link-active {
    background: linear-gradient(90deg, #f0f9ff 0%, #e0f2fe 100%);
    color: #0369a1;
    font-weight: 600;
    
    .nav-icon {
      color: #3A5F5B;
    }
  }
}

.nav-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

// 主要内容区域
.admin-main {
  flex: 1;
  margin-left: 240px;
  display: flex;
  flex-direction: column;
  transition: margin-left 0.3s ease;
  
  &.sidebar-collapsed {
    margin-left: 64px;
  }
}

// 顶部导航栏
.admin-header {
  background: white;
  border-bottom: 1px solid #e2e8f0;
  padding: 0 2rem;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 40;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  .breadcrumb-item {
    font-size: 1.25rem;
    font-weight: 600;
    color: #1e293b;
  }
  
  .breadcrumb-link {
    font-size: 0.875rem;
    color: #64748b;
    text-decoration: none;
    transition: color 0.2s ease;
    
    &:hover {
      color: #3A5F5B;
    }
  }
  
  .breadcrumb-separator {
    width: 1rem;
    height: 1rem;
    color: #cbd5e1;
  }
  
  .breadcrumb-current {
    font-size: 1.25rem;
    font-weight: 600;
    color: #1e293b;
  }
}

.header-right {
  display: flex;
  align-items: center;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.user-name {
  font-weight: 500;
  color: #1e293b;
  font-size: 0.875rem;
}

.logout-btn {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    background: #fef2f2;
    color: #dc2626;
  }
}

// 页面内容
.admin-content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

// 隐藏类
.hidden {
  display: none;
}

// 移动端遮罩
.mobile-overlay {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 45;
  
  @media (max-width: 1024px) {
    display: block;
  }
}

// 移动端菜单按钮
.mobile-menu-btn {
  display: none;
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f1f5f9;
    color: #334155;
  }
  
  @media (max-width: 1024px) {
    display: block;
  }
}

// 响应式设计
@media (max-width: 1024px) {
  .admin-sidebar {
    transform: translateX(-100%);
    width: 240px !important;
    
    &.mobile-open {
      transform: translateX(0);
    }
    
    &.collapsed {
      transform: translateX(-100%);
      
      &.mobile-open {
        transform: translateX(0);
        width: 240px !important;
      }
    }
    
    .hidden {
      display: block !important;
    }
  }
  
  .admin-main {
    margin-left: 0;
    
    &.sidebar-collapsed {
      margin-left: 0;
    }
  }
  
  .admin-content {
    padding: 1.5rem;
  }
  
  .collapse-btn {
    display: none;
  }
}

@media (max-width: 640px) {
  .admin-header {
    padding: 0 1rem;
  }
  
  .breadcrumb-item {
    font-size: 1rem !important;
  }
  
  .admin-content {
    padding: 1rem;
  }
  
  .user-name {
    display: none;
  }
}
</style>
<template>
  <!-- 公告栏 -->
  <div 
    v-if="announcement.enabled && !announcementDismissed" 
    class="announcement-bar"
    :class="[`position-${announcement.style.position}`, `animation-${announcement.style.animation}`]"
    :style="announcementStyle"
  >
    <div class="announcement-content">
      <svg v-if="announcement.showIcon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="announcement-icon">
        <path stroke-linecap="round" stroke-linejoin="round" d="M10.34 15.84c-.688-.06-1.386-.09-2.09-.09H7.5a4.5 4.5 0 110-9h.75c.704 0 1.402-.03 2.09-.09m0 9.18c.253.962.584 1.892.985 2.783.247.55.06 1.21-.463 1.511l-.657.38c-.551.318-1.26.117-1.527-.461a20.845 20.845 0 01-1.44-4.282m3.102.069a18.03 18.03 0 01-.59-4.59c0-1.586.205-3.124.59-4.59m0 9.18a23.848 23.848 0 018.835 2.535M10.34 6.66a23.847 23.847 0 008.835-2.535m0 0A23.74 23.74 0 0018.795 3m.38 1.125a23.91 23.91 0 011.014 5.395m-1.014 8.855c-.118.38-.245.754-.38 1.125m.38-1.125a23.91 23.91 0 001.014-5.395m0-3.46c.495.413.811 1.035.811 1.73 0 .695-.316 1.317-.811 1.73m0-3.46a24.347 24.347 0 010 3.46" />
      </svg>
      <component 
        :is="announcement.link ? 'a' : 'span'" 
        :href="announcement.link"
        :target="announcement.link ? '_blank' : undefined"
        class="announcement-text"
      >
        {{ announcement.content }}
      </component>
      <button 
        v-if="announcement.dismissible" 
        @click="dismissAnnouncement"
        class="announcement-close"
        aria-label="关闭"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  </div>

  <header 
    ref="headerRef" 
    class="puyu-header"
    :class="headerClasses"
    :style="headerStyle"
  >
    <div class="puyu-container" :class="`max-width-${navStyle.maxWidth}`">
      <div class="header-content" :class="`height-${navStyle.height}`">
        <div class="header-left">
          <NuxtLink to="/" class="site-logo">
            <h1 class="site-title">{{ appName }}</h1>
          </NuxtLink>
        </div>
        
        <!-- 移动端菜单按钮 -->
        <button class="mobile-menu-button" @click="toggleMobileMenu" aria-label="菜单">
          <svg v-if="!showMobileMenu" class="menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <svg v-else class="menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <nav class="header-nav" :class="{ 'mobile-open': showMobileMenu }">
          <!-- 动态导航项 -->
          <template v-for="item in processedNavItems" :key="item.id">
            <!-- 下拉菜单 -->
            <div v-if="item.type === 'dropdown' && item.children && item.children.length > 0" class="nav-dropdown">
              <button class="nav-link dropdown-toggle">
                {{ item.label }}
                <svg class="dropdown-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div class="dropdown-menu">
                <template v-for="child in item.children" :key="child.id">
                  <NuxtLink 
                    v-if="child.visible !== false"
                    :to="child.url" 
                    :target="child.target || '_self'"
                    class="dropdown-item"
                  >
                    {{ child.label }}
                  </NuxtLink>
                </template>
              </div>
            </div>
            
            <!-- 外部链接 -->
            <a 
              v-else-if="item.type === 'external'" 
              :href="item.url" 
              :target="item.target || '_blank'"
              rel="noopener noreferrer"
              class="nav-link"
            >
              {{ item.label }}
            </a>
            
            <!-- 普通链接 -->
            <NuxtLink 
              v-else-if="item.type === 'link' && item.url" 
              :to="item.url" 
              class="nav-link"
            >
              {{ item.label }}
            </NuxtLink>
          </template>
        </nav>
        
        <!-- 移动端遮罩层 -->
        <Transition name="fade">
          <div 
            v-if="showMobileMenu" 
            class="mobile-menu-overlay"
            @click="toggleMobileMenu"
          ></div>
        </Transition>
        
        <div class="header-right">
          <NuxtLink to="/search" class="search-button" aria-label="搜索">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="search-icon">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          </NuxtLink>
          <ClientOnly>
            <template v-if="isAuthenticated">
              <!-- 签到按钮 -->
              <SignInButton size="small" />
              
              <!-- 积分显示 -->
              <PointsDisplay :show-total="false" />
              
              <UserDropdown />
            </template>
            <template v-else>
              <button @click="openLoginModal" class="puyu-button secondary">
                登录
              </button>
              <button @click="openRegisterModal" class="puyu-button primary">
                注册
              </button>
            </template>
            <template #fallback>
              <span class="auth-placeholder"></span>
            </template>
          </ClientOnly>
        </div>
      </div>
    </div>
    
  </header>
  
  <!-- 登录弹窗 -->
  <LoginModal 
    :is-open="showLoginModal" 
    @close="closeLoginModal"
    @switch-to-register="handleSwitchToRegister"
  />
  
  <!-- 注册弹窗 -->
  <RegisterModal 
    :is-open="showRegisterModal" 
    @close="closeRegisterModal"
    @switch-to-login="handleSwitchToLogin"
  />
</template>

<script setup lang="ts">
import { useAuth } from '~/composables/useAuth';
import { useNavigation } from '~/composables/useNavigation';
import LoginModal from './LoginModal.vue';
import RegisterModal from './RegisterModal.vue';
import UserDropdown from './UserDropdown.vue';
import SignInButton from './points/SignInButton.vue';
import PointsDisplay from './points/PointsDisplay.vue';

const { isAuthenticated } = useAuth();
const { config: navConfig, loadNavigation, loadPages, visibleHeaderItems } = useNavigation();

// 直接从 useNuxtData 获取 SSR 数据
const { data: appConfig } = useNuxtData('appConfig');
const appName = computed(() => appConfig.value?.siteSettings?.siteName || 'InkFlow');

// 弹窗状态
const showLoginModal = ref(false);
const showRegisterModal = ref(false);
const showMobileMenu = ref(false);

// 动态页面数据
const dynamicPages = ref<any[]>([]);

// 导航样式配置
const navStyle = computed(() => navConfig.value?.header?.style || {
  preset: 'default',
  layout: 'horizontal',
  height: 'normal',
  maxWidth: 'container',
  background: { type: 'solid', color: '#ffffff', opacity: 1 },
  border: { enabled: true, position: 'bottom' },
  shadow: { enabled: false },
  sticky: { enabled: true },
  animation: { enabled: true, itemHover: 'underline' },
  typography: { fontSize: 'base', fontWeight: 'medium' },
  colors: { text: '#1f2937', textHover: '#3b82f6' },
});

// 公告栏配置
const announcement = computed(() => navConfig.value?.announcement || {
  enabled: false,
  content: '',
  link: '',
  dismissible: true,
  showIcon: true,
  icon: 'i-heroicons-megaphone',
  style: {
    background: '#3b82f6',
    textColor: '#ffffff',
    position: 'top',
    animation: 'slide',
  },
});

const announcementDismissed = ref(false);

// 计算样式
const headerClasses = computed(() => [
  `preset-${navStyle.value.preset}`,
  `layout-${navStyle.value.layout}`,
  navStyle.value.sticky?.enabled ? 'sticky-enabled' : '',
  navStyle.value.shadow?.enabled ? 'shadow-enabled' : '',
  navStyle.value.animation?.enabled ? 'animation-enabled' : '',
]);

const headerStyle = computed(() => {
  const style: Record<string, string> = {};
  const bg: any = navStyle.value.background;
  
  if (bg.type === 'solid') {
    style.backgroundColor = bg.color;
    style.opacity = bg.opacity;
  } else if (bg.type === 'blur') {
    style.backgroundColor = bg.color;
    style.backdropFilter = `blur(${bg.blurIntensity}px)`;
    style.opacity = bg.opacity;
  } else if (bg.type === 'gradient' && bg.gradient) {
    style.background = `linear-gradient(${bg.gradient.direction}, ${bg.gradient.from}, ${bg.gradient.to})`;
  } else if (bg.type === 'transparent') {
    style.backgroundColor = 'transparent';
  }
  
  if (navStyle.value.border?.enabled) {
    const border = navStyle.value.border;
    const borderStyle = `${border.width || 1}px solid ${border.color || '#e5e7eb'}`;
    if (border.position === 'top') style.borderTop = borderStyle;
    else if (border.position === 'bottom') style.borderBottom = borderStyle;
    else if (border.position === 'both') {
      style.borderTop = borderStyle;
      style.borderBottom = borderStyle;
    }
  }
  
  if (navStyle.value.shadow?.enabled) {
    const size = navStyle.value.shadow.size || 'sm';
    const shadows: Record<string, string> = {
      sm: '0 1px 3px rgba(0, 0, 0, 0.1)',
      md: '0 4px 6px rgba(0, 0, 0, 0.1)',
      lg: '0 10px 15px rgba(0, 0, 0, 0.1)',
      xl: '0 20px 25px rgba(0, 0, 0, 0.1)',
    };
    style.boxShadow = shadows[size] || shadows.sm;
  }
  
  return style;
});

const announcementStyle = computed(() => ({
  backgroundColor: announcement.value.style.background,
  color: announcement.value.style.textColor,
  borderColor: announcement.value.style.borderColor,
}));

const dismissAnnouncement = () => {
  announcementDismissed.value = true;
  if (process.client) {
    const announcementId = announcement.value.content.substring(0, 50);
    localStorage.setItem(`announcement-dismissed-${announcementId}`, 'true');
  }
};

// 检查公告是否已被关闭
onMounted(() => {
  if (process.client && announcement.value.enabled) {
    const announcementId = announcement.value.content.substring(0, 50);
    const dismissed = localStorage.getItem(`announcement-dismissed-${announcementId}`);
    if (dismissed === 'true') {
      announcementDismissed.value = true;
    }
  }
});

const openLoginModal = () => {
  showLoginModal.value = true;
};

const closeLoginModal = () => {
  showLoginModal.value = false;
};

const openRegisterModal = () => {
  showRegisterModal.value = true;
};

const closeRegisterModal = () => {
  showRegisterModal.value = false;
};

const handleSwitchToRegister = () => {
  closeLoginModal();
  openRegisterModal();
};

const handleSwitchToLogin = () => {
  closeRegisterModal();
  openLoginModal();
};

const toggleMobileMenu = () => {
  showMobileMenu.value = !showMobileMenu.value;
};

// 处理导航项，将 pages 类型替换为实际页面
const processedNavItems = computed(() => {
  if (!visibleHeaderItems.value) return [];
  
  return visibleHeaderItems.value.map(item => {
    if (item.type === 'pages' && dynamicPages.value.length > 0) {
      return {
        ...item,
        type: 'dropdown',
        children: dynamicPages.value.map((page: any) => ({
          id: page.id,
          label: page.title,
          url: `/${page.slug}`,
          target: '_self',
          order: page.order,
          visible: true,
          children: page.children,
        })),
      };
    }
    return item;
  });
});

// 滚动效果
const headerRef = ref<HTMLElement>();

// 事件处理函数（提升到外层作用域）
const handleScroll = () => {
  if (headerRef.value) {
    if (window.scrollY > 50) {
      headerRef.value.classList.add('scrolled');
    } else {
      headerRef.value.classList.remove('scrolled');
    }
  }
};

const handleOpenLogin = () => {
  openLoginModal();
};

const handleOpenRegister = () => {
  openRegisterModal();
};

onMounted(async () => {
  // 加载导航配置
  await loadNavigation();
  
  // 加载动态页面
  dynamicPages.value = await loadPages();

  // 添加事件监听
  window.addEventListener('scroll', handleScroll);
  window.addEventListener('open-login-modal', handleOpenLogin);
  window.addEventListener('open-register-modal', handleOpenRegister);
});

// 清理事件监听（移到外层）
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
  window.removeEventListener('open-login-modal', handleOpenLogin);
  window.removeEventListener('open-register-modal', handleOpenRegister);
});
</script>

<style scoped lang="scss">
// 公告栏样式
.announcement-bar {
  padding: 0.75rem 1rem;
  text-align: center;
  position: relative;
  z-index: 101;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  
  &.position-bottom {
    order: 2;
  }
  
  &.animation-slide {
    animation: slideDown 0.3s ease-out;
  }
  
  &.animation-fade {
    animation: fadeIn 0.3s ease-out;
  }
  
  &.animation-bounce {
    animation: bounceIn 0.5s ease-out;
  }
  
  .announcement-content {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    max-width: 1200px;
    margin: 0 auto;
  }
  
  .announcement-icon {
    width: 1.25rem;
    height: 1.25rem;
    flex-shrink: 0;
  }
  
  .announcement-text {
    font-size: 0.875rem;
    font-weight: 500;
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
  
  .announcement-close {
    background: none;
    border: none;
    color: inherit;
    cursor: pointer;
    padding: 0.25rem;
    margin-left: auto;
    opacity: 0.7;
    transition: opacity 0.2s;
    
    &:hover {
      opacity: 1;
    }
  }
}

@keyframes slideDown {
  from {
    transform: translateY(-100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes bounceIn {
  0% {
    transform: translateY(-100%);
    opacity: 0;
  }
  60% {
    transform: translateY(10px);
    opacity: 1;
  }
  80% {
    transform: translateY(-5px);
  }
  100% {
    transform: translateY(0);
  }
}

.puyu-header {
  background: rgba(248, 247, 242, 0.8);
  border-bottom: 1px solid rgba(234, 234, 234, 0.6);
  padding: 1.25rem 0;
  z-index: 100;
  transition: all var(--puyu-transition-speed) ease;
  
  &.sticky-enabled {
    position: sticky;
    top: 0;
  }
  
  &.height-compact {
    padding: 0.75rem 0;
  }
  
  &.height-large {
    padding: 1.75rem 0;
  }
  
  // 毛玻璃效果 - 多重兼容性
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  -moz-backdrop-filter: blur(20px) saturate(180%);
  -ms-backdrop-filter: blur(20px) saturate(180%);
  
  // 增强毛玻璃效果的背景层
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(
      180deg,
      rgba(248, 247, 242, 0.7) 0%,
      rgba(255, 255, 255, 0.6) 50%,
      rgba(248, 247, 242, 0.8) 100%
    );
    backdrop-filter: blur(15px);
    -webkit-backdrop-filter: blur(15px);
    z-index: -1;
  }
  
  // 添加微妙的边框增强效果
  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(58, 95, 91, 0.3) 20%,
      rgba(58, 95, 91, 0.5) 50%,
      rgba(58, 95, 91, 0.3) 80%,
      transparent 100%
    );
    z-index: 1;
  }
  
  // 滚动时增强效果
  &.scrolled {
    background: rgba(255, 255, 255, 0.9);
    box-shadow: 0 4px 32px rgba(0, 0, 0, 0.1);
    
    &::before {
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.85) 0%,
        rgba(248, 247, 242, 0.9) 100%
      );
      backdrop-filter: blur(25px);
      -webkit-backdrop-filter: blur(25px);
    }
  }
}

.puyu-container {
  &.max-width-full {
    max-width: 100%;
  }
  
  &.max-width-container {
    max-width: 1200px;
    margin: 0 auto;
  }
  
  &.max-width-narrow {
    max-width: 960px;
    margin: 0 auto;
  }
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  padding: 0 2rem;
  
  &.height-compact {
    padding-top: 0.5rem;
    padding-bottom: 0.5rem;
  }
  
  &.height-large {
    padding-top: 1rem;
    padding-bottom: 1rem;
  }
}

.header-left {
  flex-shrink: 0;
  margin-left: 1rem; // 给LOGO增加一些左边距，不要太靠边
}

.site-logo {
  text-decoration: none;
  transition: all var(--puyu-transition-speed) ease;
  
  &:hover {
    transform: translateY(-1px);
    
    .site-title {
      color: var(--puyu-accent-color);
    }
  }
  
  .site-title {
    font-size: 1.875rem;
    font-weight: 500;
    color: var(--puyu-heading-text);
    margin: 0;
    font-family: var(--puyu-font-stack);
    letter-spacing: 0.02em;
    transition: color var(--puyu-transition-speed) ease;
    
    // 去掉装饰点，保持简洁
  }
}

.header-nav {
  display: flex;
  align-items: center;
  gap: 2.5rem;
  flex: 1;
  justify-content: center;
  
  .nav-link {
    color: var(--puyu-heading-text);
    text-decoration: none;
    font-weight: 400;
    font-size: 0.9375rem;
    position: relative;
    padding: 0.5rem 0;
    transition: all var(--puyu-transition-speed) ease;
    background: none;
    border: none;
    cursor: pointer;
    
    // 璞玉主题特色：优雅的下划线动画
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      width: 0;
      height: 2px;
      background-color: var(--puyu-accent-color);
      border-radius: 1px;
      transition: all var(--puyu-transition-speed) ease;
      transform: translateX(-50%);
    }
    
    &:hover {
      color: var(--puyu-accent-color);
      
      &::after {
        width: 100%;
      }
    }
    
    &.router-link-active {
      color: var(--puyu-accent-color);
      
      &::after {
        width: 100%;
      }
    }
  }
  
  // 下拉菜单
  .nav-dropdown {
    position: relative;
    
    .dropdown-toggle {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      
      .dropdown-icon {
        width: 1rem;
        height: 1rem;
        transition: transform var(--puyu-transition-speed) ease;
      }
    }
    
    .dropdown-menu {
      position: absolute;
      top: 100%;
      left: 50%;
      transform: translateX(-50%);
      margin-top: 0.5rem;
      background: white;
      border: 1px solid rgba(234, 234, 234, 0.8);
      border-radius: 8px;
      box-shadow: 0 4px 24px rgba(0, 0, 0, 0.1);
      padding: 0.5rem 0;
      min-width: 180px;
      opacity: 0;
      visibility: hidden;
      transition: all var(--puyu-transition-speed) ease;
      z-index: 1000;
      
      .dropdown-item {
        display: block;
        padding: 0.625rem 1.25rem;
        color: var(--puyu-body-text);
        text-decoration: none;
        font-size: 0.875rem;
        transition: all var(--puyu-transition-speed) ease;
        
        &:hover {
          background: rgba(58, 95, 91, 0.08);
          color: var(--puyu-accent-color);
        }
        
        &.router-link-active {
          background: rgba(58, 95, 91, 0.12);
          color: var(--puyu-accent-color);
          font-weight: 500;
        }
      }
    }
    
    &:hover {
      .dropdown-toggle .dropdown-icon {
        transform: rotate(180deg);
      }
      
      .dropdown-menu {
        opacity: 1;
        visibility: visible;
      }
    }
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
  margin-right: 1rem; // 给右侧按钮增加一些右边距
}

// 优化按钮样式
:deep(.puyu-button) {
  padding: 0.5rem 1.25rem;
  border-radius: 8px;
  font-weight: 400;
  font-size: 0.875rem;
  letter-spacing: 0.02em;
  transition: all var(--puyu-transition-speed) ease;
  border: none;
  cursor: pointer;
  
  &.primary {
    background: var(--puyu-accent-color);
    color: white;
    border: 1px solid var(--puyu-accent-color);
    
    &:hover {
      background: #2d4a47;
      border-color: #2d4a47;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(58, 95, 91, 0.3);
    }
    
    &:active {
      transform: translateY(0);
    }
  }
  
  &.secondary {
    background: rgba(58, 95, 91, 0.08);
    color: var(--puyu-accent-color);
    border: 1px solid rgba(58, 95, 91, 0.2);
    
    &:hover {
      background: var(--puyu-accent-color);
      color: white;
      border-color: var(--puyu-accent-color);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(58, 95, 91, 0.2);
    }
    
    &:active {
      transform: translateY(0);
    }
  }
}

// 搜索按钮样式
.search-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  background: rgba(58, 95, 91, 0.08);
  color: var(--puyu-accent-color);
  transition: all var(--puyu-transition-speed) ease;
  text-decoration: none;
  
  .search-icon {
    width: 1.25rem;
    height: 1.25rem;
  }
  
  &:hover {
    background: var(--puyu-accent-color);
    color: white;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(58, 95, 91, 0.2);
  }
  
  &:active {
    transform: translateY(0);
  }
}

// 移动端菜单按钮
.mobile-menu-button {
  display: none;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border: none;
  background: rgba(58, 95, 91, 0.08);
  border-radius: 8px;
  color: var(--puyu-accent-color);
  cursor: pointer;
  transition: all var(--puyu-transition-speed) ease;
  
  .menu-icon {
    width: 1.5rem;
    height: 1.5rem;
  }
  
  &:hover {
    background: var(--puyu-accent-color);
    color: white;
  }
  
  @media (max-width: 768px) {
    display: flex;
  }
}

@media (max-width: 768px) {
  .puyu-header {
    padding: 1rem 0;
  }
  
  .header-content {
    flex-wrap: nowrap;
    gap: 1rem;
    padding: 0 1rem;
  }
  
  .header-left {
    margin-left: 0.5rem;
    flex: 1;
  }
  
  .header-right {
    margin-right: 0.5rem;
    gap: 0.5rem;
    
    :deep(.puyu-button) {
      padding: 0.4rem 0.875rem;
      font-size: 0.8125rem;
    }
  }
  
  .header-nav {
    position: fixed;
    top: 0;
    left: 0;
    width: 280px;
    height: 100vh;
    background: white;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    gap: 0;
    padding: 5rem 0 2rem;
    box-shadow: 2px 0 12px rgba(0, 0, 0, 0.1);
    transform: translateX(-100%);
    transition: transform var(--puyu-transition-speed) ease;
    z-index: 99;
    overflow-y: auto;
    
    &.mobile-open {
      transform: translateX(0);
    }
    
    .nav-link {
      width: 100%;
      padding: 1rem 1.5rem;
      font-size: 0.9375rem;
      text-align: left;
      border-bottom: 1px solid rgba(234, 234, 234, 0.6);
      
      &::after {
        display: none;
      }
    }
    
    .nav-dropdown {
      width: 100%;
      
      .dropdown-toggle {
        width: 100%;
        justify-content: space-between;
        border-bottom: 1px solid rgba(234, 234, 234, 0.6);
      }
      
      .dropdown-menu {
        position: static;
        transform: none;
        margin: 0;
        box-shadow: none;
        border: none;
        border-radius: 0;
        background: rgba(58, 95, 91, 0.03);
        opacity: 1;
        visibility: visible;
        
        .dropdown-item {
          padding: 0.75rem 2rem;
          border-bottom: 1px solid rgba(234, 234, 234, 0.4);
        }
      }
    }
  }
  
  .site-logo .site-title {
    font-size: 1.5rem;
  }
  
  .search-button {
    width: 2.25rem;
    height: 2.25rem;
    
    .search-icon {
      width: 1.125rem;
      height: 1.125rem;
    }
  }
}

// 认证占位符样式
.auth-placeholder {
  display: inline-block;
  width: 8rem;
  height: 2rem;
  background: rgba(58, 95, 91, 0.05);
  border-radius: 8px;
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

// 移动端菜单遮罩
.mobile-menu-overlay {
  @media (max-width: 768px) {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 98;
    backdrop-filter: blur(2px);
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 480px) {
  .header-content {
    padding: 0 0.75rem;
  }
  
  .header-left {
    margin-left: 0.25rem;
  }
  
  .header-right {
    margin-right: 0.25rem;
  }
  
  .site-logo .site-title {
    font-size: 1.5rem;
  }
}
</style>

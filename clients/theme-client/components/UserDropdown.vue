<template>
  <div v-if="mounted" class="user-dropdown" ref="dropdownRef">
    <button 
      @click="toggleDropdown" 
      class="user-trigger"
      :class="{ active: isOpen }"
    >
      <span class="user-name">{{ user?.username }}</span>
      <svg 
        class="dropdown-icon" 
        :class="{ rotated: isOpen }"
        xmlns="http://www.w3.org/2000/svg" 
        fill="none" 
        viewBox="0 0 24 24" 
        stroke-width="2" 
        stroke="currentColor"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
      </svg>
    </button>

    <Transition name="dropdown">
      <div v-if="isOpen" class="dropdown-menu">
        <div class="dropdown-header">
          <div class="user-info">
            <div class="user-avatar">
              {{ user?.username?.charAt(0).toUpperCase() }}
            </div>
            <div class="user-details">
              <div class="user-display-name">{{ user?.username }}</div>
              <div class="user-email">{{ user?.email }}</div>
            </div>
          </div>
        </div>

        <div class="dropdown-divider"></div>

        <nav class="dropdown-nav">
          <NuxtLink 
            to="/dashboard" 
            class="dropdown-item"
            @click="closeDropdown"
          >
            <svg class="item-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
            </svg>
            <span>仪表板</span>
          </NuxtLink>

          <NuxtLink 
            to="/profile" 
            class="dropdown-item"
            @click="closeDropdown"
          >
            <svg class="item-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
            <span>个人资料</span>
          </NuxtLink>

          <NuxtLink 
            to="/posts/create" 
            class="dropdown-item"
            @click="closeDropdown"
          >
            <svg class="item-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
            </svg>
            <span>写文章</span>
          </NuxtLink>

          <NuxtLink 
            to="/posts/my" 
            class="dropdown-item"
            @click="closeDropdown"
          >
            <svg class="item-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
            <span>我的文章</span>
          </NuxtLink>

          <NuxtLink 
            to="/user/points" 
            class="dropdown-item"
            @click="closeDropdown"
          >
            <svg class="item-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>积分中心</span>
          </NuxtLink>

          <NuxtLink 
            to="/user/resources" 
            class="dropdown-item"
            @click="closeDropdown"
          >
            <svg class="item-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
            </svg>
            <span>我的资源</span>
          </NuxtLink>

          <NuxtLink 
            to="/user/invites" 
            class="dropdown-item"
            @click="closeDropdown"
          >
            <svg class="item-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
            </svg>
            <span>邀请推广</span>
          </NuxtLink>

          <NuxtLink 
            to="/user/notifications" 
            class="dropdown-item"
            @click="closeDropdown"
          >
            <svg class="item-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
            </svg>
            <span>通知设置</span>
          </NuxtLink>
        </nav>

        <div class="dropdown-divider"></div>

        <button 
          @click="handleLogout" 
          class="dropdown-item logout-item"
        >
          <svg class="item-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
          </svg>
          <span>登出</span>
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useAuth } from '~/composables/useAuth';

const { user, logout } = useAuth();

const isOpen = ref(false);
const dropdownRef = ref<HTMLElement>();
const mounted = ref(false);

const toggleDropdown = () => {
  isOpen.value = !isOpen.value;
};

const closeDropdown = () => {
  isOpen.value = false;
};

const handleLogout = () => {
  closeDropdown();
  logout();
};

// 点击外部关闭下拉菜单
const handleClickOutside = (event: MouseEvent) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    closeDropdown();
  }
};

onMounted(() => {
  mounted.value = true;
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped lang="scss">
.user-dropdown {
  position: relative;
}

.user-trigger {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.5rem 1rem;
  border-radius: 999px; // 完全圆角，更优雅
  background: linear-gradient(135deg, rgba(58, 95, 91, 0.06) 0%, rgba(58, 95, 91, 0.03) 100%);
  border: 1px solid rgba(58, 95, 91, 0.12);
  color: var(--puyu-accent-color);
  font-weight: 500;
  font-size: 0.875rem;
  font-family: var(--puyu-font-stack);
  cursor: pointer;
  transition: all var(--puyu-transition-speed) cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  
  // 添加微妙的光泽效果
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
    transition: left 0.5s ease;
  }
  
  &:hover {
    background: linear-gradient(135deg, rgba(58, 95, 91, 0.1) 0%, rgba(58, 95, 91, 0.06) 100%);
    border-color: rgba(58, 95, 91, 0.25);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(58, 95, 91, 0.15);
    
    &::before {
      left: 100%;
    }
  }
  
  &.active {
    background: var(--puyu-accent-color);
    border-color: var(--puyu-accent-color);
    color: white;
    box-shadow: 0 4px 16px rgba(58, 95, 91, 0.25);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  .user-name {
    max-width: 120px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    letter-spacing: 0.01em;
  }
  
  .dropdown-icon {
    width: 1rem;
    height: 1rem;
    transition: transform var(--puyu-transition-speed) cubic-bezier(0.4, 0, 0.2, 1);
    flex-shrink: 0;
    
    &.rotated {
      transform: rotate(180deg);
    }
  }
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 0.75rem);
  right: 0;
  min-width: 260px;
  background: var(--puyu-secondary-background);
  border: 1px solid rgba(58, 95, 91, 0.12);
  border-radius: 16px;
  box-shadow: 
    0 4px 6px -1px rgba(0, 0, 0, 0.05),
    0 10px 25px -3px rgba(58, 95, 91, 0.15),
    0 0 0 1px rgba(58, 95, 91, 0.05);
  overflow: hidden;
  z-index: 1000;
  backdrop-filter: blur(10px);
  
  // 添加微妙的内阴影
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(58, 95, 91, 0.1), transparent);
  }
}

.dropdown-header {
  padding: 1.25rem;
  background: linear-gradient(135deg, rgba(58, 95, 91, 0.04) 0%, rgba(58, 95, 91, 0.02) 100%);
  position: relative;
  
  // 添加装饰性边框
  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 1.25rem;
    right: 1.25rem;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(58, 95, 91, 0.15), transparent);
  }
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.875rem;
}

.user-avatar {
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--puyu-accent-color) 0%, #2d4a47 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 1.125rem;
  font-family: var(--puyu-font-stack);
  flex-shrink: 0;
  box-shadow: 
    0 2px 8px rgba(58, 95, 91, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  position: relative;
  
  // 添加光泽效果
  &::before {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    right: 2px;
    height: 40%;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.3), transparent);
    border-radius: 50%;
  }
}

.user-details {
  flex: 1;
  min-width: 0;
}

.user-display-name {
  font-weight: 600;
  color: var(--puyu-heading-text);
  font-size: 0.9375rem;
  font-family: var(--puyu-font-stack);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: 0.01em;
  margin-bottom: 0.125rem;
}

.user-email {
  font-size: 0.8125rem;
  color: #888;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--puyu-font-stack);
}

.dropdown-divider {
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(58, 95, 91, 0.12), transparent);
  margin: 0.5rem 1.25rem;
}

.dropdown-nav {
  padding: 0.5rem 0;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  width: 100%;
  padding: 0.75rem 1.25rem;
  border: none;
  background: none;
  color: var(--puyu-heading-text);
  font-size: 0.875rem;
  font-family: var(--puyu-font-stack);
  text-decoration: none;
  cursor: pointer;
  transition: all var(--puyu-transition-speed) cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  
  // 添加左侧装饰条
  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 3px;
    height: 0;
    background: var(--puyu-accent-color);
    border-radius: 0 2px 2px 0;
    transition: height var(--puyu-transition-speed) cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  .item-icon {
    width: 1.25rem;
    height: 1.25rem;
    color: #888;
    flex-shrink: 0;
    transition: all var(--puyu-transition-speed) cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  span {
    letter-spacing: 0.01em;
  }
  
  &:hover {
    background: linear-gradient(90deg, rgba(58, 95, 91, 0.06) 0%, rgba(58, 95, 91, 0.03) 100%);
    color: var(--puyu-accent-color);
    padding-left: 1.5rem;
    
    &::before {
      height: 60%;
    }
    
    .item-icon {
      color: var(--puyu-accent-color);
      transform: scale(1.1);
    }
  }
  
  &.router-link-active {
    background: linear-gradient(90deg, rgba(58, 95, 91, 0.1) 0%, rgba(58, 95, 91, 0.05) 100%);
    color: var(--puyu-accent-color);
    font-weight: 500;
    
    &::before {
      height: 80%;
    }
    
    .item-icon {
      color: var(--puyu-accent-color);
    }
  }
  
  &.logout-item {
    color: #dc2626;
    margin-top: 0.25rem;
    
    .item-icon {
      color: #dc2626;
    }
    
    &::before {
      background: #dc2626;
    }
    
    &:hover {
      background: linear-gradient(90deg, rgba(220, 38, 38, 0.06) 0%, rgba(220, 38, 38, 0.03) 100%);
      color: #b91c1c;
      
      .item-icon {
        color: #b91c1c;
      }
    }
  }
}

// 下拉动画 - 更流畅的弹出效果
.dropdown-enter-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  transform-origin: top right;
}

.dropdown-leave-active {
  transition: all 0.2s cubic-bezier(0.4, 0, 1, 1);
  transform-origin: top right;
}

.dropdown-enter-from {
  opacity: 0;
  transform: scale(0.9) translateY(-15px);
}

.dropdown-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(-5px);
}

.dropdown-enter-to,
.dropdown-leave-from {
  opacity: 1;
  transform: scale(1) translateY(0);
}

// 响应式
@media (max-width: 480px) {
  .dropdown-menu {
    right: -1rem;
    min-width: 200px;
  }
  
  .user-trigger .user-name {
    max-width: 80px;
  }
}
</style>

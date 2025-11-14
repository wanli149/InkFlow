<template>
  <div class="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
    <!-- 移动端菜单按钮 -->
    <button
      type="button"
      class="-m-2.5 p-2.5 text-gray-700 lg:hidden"
      @click="$emit('toggle-sidebar')"
    >
      <span class="sr-only">打开侧边栏</span>
      <Bars3Icon class="h-6 w-6" aria-hidden="true" />
    </button>

    <!-- 分隔线 -->
    <div class="h-6 w-px bg-gray-200 lg:hidden" aria-hidden="true" />

    <div class="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
      <!-- 面包屑导航 -->
      <div class="flex items-center gap-x-2 text-sm">
        <HomeIcon class="h-4 w-4 text-gray-400" />
        <span class="text-gray-500">/</span>
        <span class="text-gray-900 font-medium">{{ currentPageTitle }}</span>
      </div>

      <div class="flex items-center gap-x-4 lg:gap-x-6 ml-auto">
        <!-- 通知按钮 -->
        <button
          type="button"
          class="-m-2.5 p-2.5 text-gray-400 hover:text-gray-500"
        >
          <span class="sr-only">查看通知</span>
          <BellIcon class="h-6 w-6" aria-hidden="true" />
        </button>

        <!-- 分隔线 -->
        <div class="hidden lg:block lg:h-6 lg:w-px lg:bg-gray-200" aria-hidden="true" />

        <!-- 用户菜单 -->
        <Menu as="div" class="relative">
          <MenuButton class="-m-1.5 flex items-center p-1.5">
            <span class="sr-only">打开用户菜单</span>
            <div class="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white text-sm font-medium">
              {{ userInitial }}
            </div>
            <span class="hidden lg:flex lg:items-center">
              <span class="ml-4 text-sm font-semibold leading-6 text-gray-900" aria-hidden="true">
                {{ user?.username }}
              </span>
              <ChevronDownIcon class="ml-2 h-5 w-5 text-gray-400" aria-hidden="true" />
            </span>
          </MenuButton>
          <transition
            enter-active-class="transition ease-out duration-100"
            enter-from-class="transform opacity-0 scale-95"
            enter-to-class="transform opacity-100 scale-100"
            leave-active-class="transition ease-in duration-75"
            leave-from-class="transform opacity-100 scale-100"
            leave-to-class="transform opacity-0 scale-95"
          >
            <MenuItems class="absolute right-0 z-10 mt-2.5 w-32 origin-top-right rounded-md bg-white py-2 shadow-lg ring-1 ring-gray-900/5 focus:outline-none">
              <MenuItem v-slot="{ active }">
                <a
                  href="#"
                  :class="[active ? 'bg-gray-50' : '', 'block px-3 py-1 text-sm leading-6 text-gray-900']"
                  @click.prevent="handleLogout"
                >
                  退出登录
                </a>
              </MenuItem>
            </MenuItems>
          </transition>
        </Menu>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue';
import {
  Bars3Icon,
  BellIcon,
  ChevronDownIcon,
  HomeIcon,
} from '@heroicons/vue/24/outline';

defineEmits<{
  'toggle-sidebar': [];
}>();

const route = useRoute();
const { user, logout } = useAuth();

const currentPageTitle = computed(() => {
  const path = route.path;
  if (path === '/') return '仪表盘';
  if (path.startsWith('/users')) return '用户管理';
  if (path.startsWith('/content')) return '内容管理';
  if (path.startsWith('/theme')) return '主题配置';
  if (path.startsWith('/ads')) return '广告管理';
  if (path.startsWith('/settings')) return '系统设置';
  return '管理后台';
});

const userInitial = computed(() => {
  return user.value?.username?.charAt(0).toUpperCase() || 'A';
});

const handleLogout = () => {
  if (confirm('确定要退出登录吗？')) {
    logout();
  }
};
</script>

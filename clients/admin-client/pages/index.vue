<template>
  <div>
    <!-- 页面标题 -->
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">仪表盘</h1>
      <p class="mt-1 text-sm text-gray-600">欢迎回到墨流管理后台</p>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      <p class="mt-2 text-sm text-gray-500">加载统计数据中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
      <p class="text-sm text-red-600">{{ error }}</p>
      <button
        @click="loadStats"
        class="mt-2 text-sm text-red-700 hover:text-red-800 underline"
      >
        重试
      </button>
    </div>

    <div v-else>
      <!-- 统计卡片 -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <!-- 总用户数 -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between mb-4">
            <div class="flex-shrink-0 bg-blue-100 rounded-lg p-3">
              <UsersIcon class="h-6 w-6 text-blue-600" />
            </div>
            <span class="flex items-center text-sm font-medium text-green-600">
              <ArrowTrendingUpIcon class="h-4 w-4 mr-1" />
              +12%
            </span>
          </div>
          <p class="text-sm font-medium text-gray-600">总用户数</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.totalUsers }}</p>
          <p class="text-xs text-gray-500 mt-2">本月新增 {{ stats.newUsersThisMonth }} 人</p>
        </div>

        <!-- 文章总数 -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between mb-4">
            <div class="flex-shrink-0 bg-green-100 rounded-lg p-3">
              <DocumentTextIcon class="h-6 w-6 text-green-600" />
            </div>
            <span class="flex items-center text-sm font-medium text-green-600">
              <ArrowTrendingUpIcon class="h-4 w-4 mr-1" />
              +8%
            </span>
          </div>
          <p class="text-sm font-medium text-gray-600">文章总数</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.totalPosts }}</p>
          <p class="text-xs text-gray-500 mt-2">已发布 {{ stats.publishedPosts }} 篇</p>
        </div>

        <!-- 资源获取 -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between mb-4">
            <div class="flex-shrink-0 bg-yellow-100 rounded-lg p-3">
              <svg class="h-6 w-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
              </svg>
            </div>
            <span class="flex items-center text-sm font-medium text-green-600">
              <ArrowTrendingUpIcon class="h-4 w-4 mr-1" />
              +15%
            </span>
          </div>
          <p class="text-sm font-medium text-gray-600">资源获取</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.resourceAccess }}</p>
          <p class="text-xs text-gray-500 mt-2">本月 {{ stats.resourceAccessThisMonth }} 次</p>
        </div>

        <!-- 今日访问 -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between mb-4">
            <div class="flex-shrink-0 bg-purple-100 rounded-lg p-3">
              <ChartBarIcon class="h-6 w-6 text-purple-600" />
            </div>
            <span class="flex items-center text-sm font-medium text-green-600">
              <ArrowTrendingUpIcon class="h-4 w-4 mr-1" />
              +23%
            </span>
          </div>
          <p class="text-sm font-medium text-gray-600">今日访问</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.todayVisits }}</p>
          <p class="text-xs text-gray-500 mt-2">总浏览量 {{ stats.totalViews }}</p>
        </div>
      </div>

      <!-- 待处理事项 -->
      <div v-if="pendingTasks.length > 0" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <div class="flex items-start">
          <ExclamationTriangleIcon class="h-5 w-5 text-yellow-600 mt-0.5 mr-3" />
          <div class="flex-1">
            <h3 class="text-sm font-medium text-yellow-900 mb-2">待处理事项</h3>
            <ul class="space-y-1">
              <li v-for="task in pendingTasks" :key="task.id" class="text-sm text-yellow-800">
                • {{ task.text }}
                <NuxtLink :to="task.link" class="text-yellow-900 hover:text-yellow-700 underline ml-1">
                  查看
                </NuxtLink>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- 系统健康状态 -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-medium text-gray-900">系统状态</h3>
            <span v-if="systemMetrics" class="flex items-center text-sm font-medium text-green-600">
              <CheckCircleIcon class="h-5 w-5 mr-1" />
              正常
            </span>
            <span v-else class="flex items-center text-sm font-medium text-gray-600">
              加载中...
            </span>
          </div>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">平台</span>
              <span class="text-sm font-medium text-gray-900">{{ systemMetrics?.platform || '-' }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">运行时间</span>
              <span class="text-sm font-medium text-gray-900">{{ formatUptime(systemMetrics?.uptime) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">总内存</span>
              <span class="text-sm font-medium text-gray-900">{{ systemMetrics?.totalMemory || 0 }} MB</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-medium text-gray-900">存储空间</h3>
            <span class="text-sm text-gray-600">{{ storageUsed }}GB / {{ storageTotal }}GB</span>
          </div>
          <div class="space-y-3">
            <div>
              <div class="flex items-center justify-between mb-1">
                <span class="text-sm text-gray-600">媒体文件</span>
                <span class="text-sm font-medium text-gray-900">{{ mediaStorage }}GB</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div class="bg-blue-600 h-2 rounded-full" :style="{ width: `${(mediaStorage / storageTotal) * 100}%` }"></div>
              </div>
            </div>
            <div>
              <div class="flex items-center justify-between mb-1">
                <span class="text-sm text-gray-600">数据库</span>
                <span class="text-sm font-medium text-gray-900">{{ dbStorage }}GB</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div class="bg-green-600 h-2 rounded-full" :style="{ width: `${(dbStorage / storageTotal) * 100}%` }"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-medium text-gray-900">性能指标</h3>
            <span v-if="systemMetrics" :class="{
              'text-green-600': systemMetrics.cpu < 70 && systemMetrics.memory < 80,
              'text-yellow-600': systemMetrics.cpu >= 70 || systemMetrics.memory >= 80,
              'text-red-600': systemMetrics.cpu >= 90 || systemMetrics.memory >= 90,
            }" class="text-sm font-medium">
              {{ getPerformanceStatus(systemMetrics) }}
            </span>
          </div>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">CPU 使用率</span>
              <span class="text-sm font-medium text-gray-900">{{ systemMetrics?.cpu || 0 }}%</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">内存使用率</span>
              <span class="text-sm font-medium text-gray-900">{{ systemMetrics?.memory || 0 }}%</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">可用内存</span>
              <span class="text-sm font-medium text-gray-900">{{ systemMetrics?.freeMemory || 0 }} MB</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 快速操作和最近活动 -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- 快速操作 -->
        <div class="bg-white shadow rounded-lg p-6">
          <h2 class="text-lg font-medium text-gray-900 mb-4">快速操作</h2>
          <div class="grid grid-cols-2 gap-3">
            <button
              @click="navigateTo('/posts/new')"
              class="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary hover:bg-gray-50 transition-colors"
            >
              <div class="text-center">
                <DocumentPlusIcon class="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <span class="text-sm font-medium text-gray-900">创建文章</span>
              </div>
            </button>

            <button
              @click="navigateTo('/users/new')"
              class="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary hover:bg-gray-50 transition-colors"
            >
              <div class="text-center">
                <UserPlusIcon class="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <span class="text-sm font-medium text-gray-900">添加用户</span>
              </div>
            </button>

            <button
              @click="navigateTo('/theme')"
              class="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary hover:bg-gray-50 transition-colors"
            >
              <div class="text-center">
                <PaintBrushIcon class="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <span class="text-sm font-medium text-gray-900">主题配置</span>
              </div>
            </button>

            <button
              @click="navigateTo('/settings')"
              class="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary hover:bg-gray-50 transition-colors"
            >
              <div class="text-center">
                <Cog6ToothIcon class="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <span class="text-sm font-medium text-gray-900">系统设置</span>
              </div>
            </button>
          </div>
        </div>

        <!-- 最近活动 -->
        <div class="bg-white shadow rounded-lg p-6">
          <h2 class="text-lg font-medium text-gray-900 mb-4">最近活动</h2>
          <div class="flow-root">
            <ul class="-mb-8">
              <li v-for="(activity, index) in recentActivities" :key="activity.id">
                <div class="relative pb-8">
                  <span
                    v-if="index !== recentActivities.length - 1"
                    class="absolute top-5 left-5 -ml-px h-full w-0.5 bg-gray-200"
                    aria-hidden="true"
                  ></span>
                  <div class="relative flex items-start space-x-3">
                    <div>
                      <div
                        :class="{
                          'bg-blue-100': activity.type === 'post',
                          'bg-green-100': activity.type === 'user',
                          'bg-yellow-100': activity.type === 'comment',
                          'bg-purple-100': activity.type === 'order'
                        }"
                        class="h-10 w-10 rounded-full flex items-center justify-center ring-8 ring-white"
                      >
                        <DocumentTextIcon v-if="activity.type === 'post'" class="h-5 w-5 text-blue-600" />
                        <UsersIcon v-else-if="activity.type === 'user'" class="h-5 w-5 text-green-600" />
                        <ChatBubbleLeftRightIcon v-else-if="activity.type === 'comment'" class="h-5 w-5 text-yellow-600" />
                        <ShoppingCartIcon v-else class="h-5 w-5 text-purple-600" />
                      </div>
                    </div>
                    <div class="min-w-0 flex-1">
                      <div>
                        <p class="text-sm text-gray-900">{{ activity.text }}</p>
                        <p class="mt-0.5 text-xs text-gray-500">{{ formatTimeAgo(activity.time) }}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { gql } from '@apollo/client/core';
import {
  UsersIcon,
  DocumentTextIcon,
  StarIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  DocumentPlusIcon,
  UserPlusIcon,
  PaintBrushIcon,
  Cog6ToothIcon,
  ChatBubbleLeftRightIcon,
  ShoppingCartIcon,
} from '@heroicons/vue/24/outline';

definePageMeta({
  middleware: 'auth',
  layout: 'default',
});

// 统计数据
const stats = ref({
  totalUsers: 0,
  totalPosts: 0,
  resourceAccess: 0,
  todayVisits: 0,
  newUsersThisMonth: 0,
  publishedPosts: 0,
  resourceAccessThisMonth: 0,
  totalViews: 0,
});

const loading = ref(true);
const error = ref<string | null>(null);

// 待处理事项
const pendingTasks = ref<any[]>([]);

// 存储空间
const storageTotal = ref(100);
const storageUsed = ref(0);
const mediaStorage = ref(0);
const dbStorage = ref(0);

// 最近活动
const recentActivities = ref<any[]>([]);

// 系统监控数据
const systemMetrics = ref<any>(null);

// GraphQL 查询
const GET_DASHBOARD_STATS = gql`
  query GetDashboardStats {
    userStats {
      totalUsers
      newUsersThisMonth
    }
    postStats {
      totalPosts
      publishedPosts
      draftPosts
      newPostsThisMonth
      totalViews
    }
  }
`;

const GET_PENDING_TASKS = gql`
  query GetPendingTasks {
    allComments(status: PENDING) {
      id
    }
    allOrders(status: PENDING, take: 100) {
      id
    }
  }
`;

const GET_RECENT_POSTS = gql`
  query GetRecentPosts {
    posts(limit: 3, orderBy: "createdAt_DESC") {
      id
      title
      createdAt
      authorId
    }
  }
`;

const GET_RECENT_USERS = gql`
  query GetRecentUsers {
    users {
      id
      username
      createdAt
    }
  }
`;

// 加载统计数据
const loadStats = async () => {
  loading.value = true;
  error.value = null;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    // 加载基础统计
    const result = await apolloClient.query({
      query: GET_DASHBOARD_STATS,
      fetchPolicy: 'network-only',
    });

    if (result.data) {
      const { userStats, postStats } = result.data;
      
      const todayVisits = Math.floor((postStats?.totalViews || 0) * 0.1);
      // 模拟资源获取数据（实际应该从后端获取）
      const resourceAccess = Math.floor((postStats?.totalViews || 0) * 0.05);
      const resourceAccessThisMonth = Math.floor(resourceAccess * 0.3);

      stats.value = {
        totalUsers: userStats?.totalUsers || 0,
        totalPosts: postStats?.totalPosts || 0,
        resourceAccess,
        todayVisits,
        newUsersThisMonth: userStats?.newUsersThisMonth || 0,
        publishedPosts: postStats?.publishedPosts || 0,
        resourceAccessThisMonth,
        totalViews: postStats?.totalViews || 0,
      };
    }

    // 加载待处理事项（如果权限不足则跳过）
    try {
      const tasksResult = await apolloClient.query({
        query: GET_PENDING_TASKS,
        fetchPolicy: 'network-only',
      });

      const tasks = [];
      const pendingComments = tasksResult.data?.allComments?.length || 0;
      const pendingOrders = tasksResult.data?.allOrders?.length || 0;

      if (pendingComments > 0) {
        tasks.push({
          id: 1,
          text: `${pendingComments} 条评论待审核`,
          link: '/comments',
        });
      }

      if (pendingOrders > 0) {
        tasks.push({
          id: 2,
          text: `${pendingOrders} 个订单待处理`,
          link: '/monetization/orders',
        });
      }

      pendingTasks.value = tasks;
    } catch (err: any) {
      // 如果是权限错误，静默处理
      if (err.message?.includes('权限')) {
        console.warn('没有查看待处理事项的权限');
        pendingTasks.value = [];
      } else {
        console.error('Load pending tasks error:', err);
      }
    }

    // 加载最近活动
    try {
      const [postsResult, usersResult] = await Promise.all([
        apolloClient.query({
          query: GET_RECENT_POSTS,
          fetchPolicy: 'network-only',
        }),
        apolloClient.query({
          query: GET_RECENT_USERS,
          fetchPolicy: 'network-only',
        }),
      ]);

      const activities: Array<{
        id: string;
        type: string;
        text: string;
        time: Date;
      }> = [];
      const posts = postsResult.data?.posts || [];
      const users = usersResult.data?.users || [];

      // 最近的文章
      posts.slice(0, 2).forEach((post: any) => {
        activities.push({
          id: `post-${post.id}`,
          type: 'post',
          text: `发布了新文章《${post.title}》`,
          time: new Date(post.createdAt),
        });
      });

      // 最近的用户
      [...users]
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 2)
        .forEach((user: any) => {
          activities.push({
            id: `user-${user.id}`,
            type: 'user',
            text: `新用户 ${user.username} 注册成功`,
            time: new Date(user.createdAt),
          });
        });

      // 按时间排序
      const sortedActivities = [...activities].sort((a, b) => b.time.getTime() - a.time.getTime());
      recentActivities.value = sortedActivities.slice(0, 5);
    } catch (err) {
      console.error('Load recent activities error:', err);
    }

    // 加载系统监控数据
    try {
      const response = await fetch('http://localhost:4000/monitoring/metrics');
      if (response.ok) {
        systemMetrics.value = await response.json();
        
        // 更新存储空间（使用内存数据作为示例）
        const totalMemGB = systemMetrics.value.totalMemory / 1024;
        const usedMemGB = (systemMetrics.value.totalMemory - systemMetrics.value.freeMemory) / 1024;
        
        storageTotal.value = Math.round(totalMemGB);
        storageUsed.value = Math.round(usedMemGB);
        mediaStorage.value = Math.round(usedMemGB * 0.6);
        dbStorage.value = Math.round(usedMemGB * 0.4);
      }
    } catch (err) {
      console.error('Load system metrics error:', err);
    }

  } catch (err: any) {
    error.value = err.message || '加载统计数据失败';
    console.error('Load dashboard stats error:', err);
    
    stats.value = {
      totalUsers: 0,
      totalPosts: 0,
      resourceAccess: 0,
      todayVisits: 0,
      newUsersThisMonth: 0,
      publishedPosts: 0,
      resourceAccessThisMonth: 0,
      totalViews: 0,
    };
  } finally {
    loading.value = false;
  }
};

// 格式化时间
const formatTimeAgo = (date: Date) => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes} 分钟前`;
  if (hours < 24) return `${hours} 小时前`;
  return `${days} 天前`;
};

// 格式化运行时间
const formatUptime = (seconds: number | undefined) => {
  if (!seconds) return '-';
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  if (days > 0) return `${days}天${hours}小时`;
  if (hours > 0) return `${hours}小时`;
  return `${Math.floor(seconds / 60)}分钟`;
};

// 获取性能状态
const getPerformanceStatus = (metrics: any) => {
  if (!metrics) return '-';
  if (metrics.cpu >= 90 || metrics.memory >= 90) return '警告';
  if (metrics.cpu >= 70 || metrics.memory >= 80) return '良好';
  return '优秀';
};

// 页面挂载时加载数据
onMounted(() => {
  loadStats();
});
</script>

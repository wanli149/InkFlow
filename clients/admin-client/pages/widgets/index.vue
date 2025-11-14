<template>
  <div>
    <!-- 页面标题 -->
    <div class="sm:flex sm:items-center sm:justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Widget 管理</h1>
        <p class="mt-2 text-sm text-gray-700">配置侧边栏显示的组件</p>
      </div>
      <div class="mt-4 sm:mt-0">
        <button
          type="button"
          class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
          @click="addWidget"
        >
          <PlusIcon class="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
          添加 Widget
        </button>
      </div>
    </div>

    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      <p class="mt-2 text-sm text-gray-500">加载中...</p>
    </div>

    <div v-else>
      <div class="bg-white shadow rounded-lg p-6">
        <div v-if="!widgets.length" class="text-center py-12">
          <RectangleStackIcon class="mx-auto h-12 w-12 text-gray-400" />
          <p class="mt-2 text-sm text-gray-500">暂无 Widget，点击右上角添加</p>
        </div>

        <VueDraggable
          v-else
          v-model="widgets"
          :animation="200"
          handle=".drag-handle"
          class="space-y-4"
        >
          <div
            v-for="(widget, index) in widgets"
            :key="index"
            class="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition-colors"
          >
            <div class="flex items-start justify-between">
              <div class="flex items-start space-x-3 flex-1">
                <div class="drag-handle cursor-move pt-1">
                  <Bars3Icon class="h-5 w-5 text-gray-400" />
                </div>
                <div class="flex-1">
                  <div class="flex items-center space-x-2 mb-2">
                    <span class="text-xl">{{ getWidgetIcon(widget.type) }}</span>
                    <h3 class="text-sm font-medium text-gray-900">
                      {{ getWidgetTypeName(widget.type) }}
                    </h3>
                    <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                      {{ getWidgetCategory(widget.type) }}
                    </span>
                  </div>
                  <div class="text-sm text-gray-500">
                    <p v-if="widget.settings.title">标题: {{ widget.settings.title }}</p>
                    <p v-if="widget.settings.limit" class="text-xs mt-1">显示数量: {{ widget.settings.limit }}</p>
                  </div>
                </div>
              </div>
              <div class="flex items-center space-x-2 ml-4">
                <button
                  @click="editWidget(index)"
                  class="text-indigo-600 hover:text-indigo-900"
                  title="编辑"
                >
                  <PencilIcon class="h-5 w-5" />
                </button>
                <button
                  @click="deleteWidget(index)"
                  class="text-red-600 hover:text-red-900"
                  title="删除"
                >
                  <TrashIcon class="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </VueDraggable>

        <div v-if="widgets.length" class="mt-6 flex justify-end space-x-3">
          <button
            type="button"
            @click="cancelChanges"
            class="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            取消
          </button>
          <button
            type="button"
            @click="saveWidgets"
            :disabled="saving"
            class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
          >
            {{ saving ? '保存中...' : '保存配置' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Widget 编辑模态框 -->
    <WidgetFormModal
      :show="showModal"
      :widget="editingWidget"
      :index="editingIndex"
      @close="closeModal"
      @save="handleSaveWidget"
    />
  </div>
</template>

<script setup lang="ts">
import { VueDraggable } from 'vue-draggable-plus';
import {
  PlusIcon,
  Bars3Icon,
  PencilIcon,
  TrashIcon,
  RectangleStackIcon,
} from '@heroicons/vue/24/outline';
import gql from 'graphql-tag';

definePageMeta({
  middleware: ['auth', 'admin'],
  layout: 'default',
});

const widgets = ref<any[]>([]);
const originalWidgets = ref<any[]>([]);
const saving = ref(false);
const showModal = ref(false);
const editingWidget = ref<any>(null);
const editingIndex = ref<number>(-1);
const loading = ref(true);

// Widget类型映射
const widgetTypeMap: Record<string, { name: string; icon: string; category: string }> = {
  // 内容展示类
  RecentPosts: { name: '最新文章', icon: '📝', category: '内容展示' },
  TopPosts: { name: '热门文章', icon: '🔥', category: '内容展示' },
  RelatedPosts: { name: '相关文章', icon: '🔗', category: '内容展示' },
  RandomPosts: { name: '随机推荐', icon: '🎲', category: '内容展示' },
  CategoriesList: { name: '分类列表', icon: '📁', category: '内容展示' },
  TagCloud: { name: '标签云', icon: '🏷️', category: '内容展示' },
  Archive: { name: '文章归档', icon: '📅', category: '内容展示' },
  SeriesList: { name: '系列列表', icon: '📚', category: '内容展示' },
  
  // 社交互动类
  AuthorCard: { name: '作者卡片', icon: '👤', category: '社交互动' },
  CommentList: { name: '最新评论', icon: '💬', category: '社交互动' },
  SocialShare: { name: '社交分享', icon: '📤', category: '社交互动' },
  SocialFollow: { name: '社交关注', icon: '👥', category: '社交互动' },
  SocialFeed: { name: '社交动态', icon: '📱', category: '社交互动' },
  
  // 营销推广类
  EmailSubscription: { name: '邮件订阅', icon: '📧', category: '营销推广' },
  MembershipBlock: { name: '会员推广', icon: '👑', category: '营销推广' },
  AdSlot: { name: '广告位', icon: '📢', category: '营销推广' },
  Countdown: { name: '倒计时', icon: '⏰', category: '营销推广' },
  FriendLinks: { name: '友情链接', icon: '🔗', category: '营销推广' },
  
  // 实用工具类
  QuickNav: { name: '快速导航', icon: '🧭', category: '实用工具' },
  Quote: { name: '每日一句', icon: '💭', category: '实用工具' },
};

const getWidgetTypeName = (type: string) => {
  return widgetTypeMap[type]?.name || type;
};

const getWidgetIcon = (type: string) => {
  return widgetTypeMap[type]?.icon || '📦';
};

const getWidgetCategory = (type: string) => {
  return widgetTypeMap[type]?.category || '其他';
};

// 查询主题配置
const loadThemeWidgets = async () => {
  loading.value = true;
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      console.error('Apollo client not available');
      return;
    }

    const response = await apolloClient.query({
      query: gql`
        query GetThemeWidgets($themeId: String!) {
          themeSettings(themeId: $themeId) {
            id
            themeId
            sidebarWidgets {
              type
              settings
              order
            }
          }
        }
      `,
      variables: { themeId: 'puyu' },
      fetchPolicy: 'network-only',
    });

    if (response.data?.themeSettings?.sidebarWidgets) {
      widgets.value = JSON.parse(JSON.stringify(response.data.themeSettings.sidebarWidgets));
      originalWidgets.value = JSON.parse(JSON.stringify(response.data.themeSettings.sidebarWidgets));
    }
  } catch (err) {
    console.error('Failed to load theme widgets:', err);
  } finally {
    loading.value = false;
  }
};

// 在组件挂载时加载数据
onMounted(() => {
  loadThemeWidgets();
});

// 添加 Widget
const addWidget = () => {
  editingWidget.value = null;
  editingIndex.value = -1;
  showModal.value = true;
};

// 编辑 Widget
const editWidget = (index: number) => {
  editingWidget.value = { ...widgets.value[index] };
  editingIndex.value = index;
  showModal.value = true;
};

// 删除 Widget
const deleteWidget = (index: number) => {
  if (confirm('确定要删除此 Widget 吗？')) {
    widgets.value.splice(index, 1);
  }
};

// 关闭模态框
const closeModal = () => {
  showModal.value = false;
  editingWidget.value = null;
  editingIndex.value = -1;
};

// 保存 Widget
const handleSaveWidget = (widgetData: any, index: number) => {
  if (index >= 0) {
    widgets.value[index] = widgetData;
  } else {
    widgets.value.push(widgetData);
  }
  closeModal();
};

// 取消更改
const cancelChanges = () => {
  if (confirm('确定要取消所有更改吗？')) {
    widgets.value = JSON.parse(JSON.stringify(originalWidgets.value));
  }
};

// 保存 Widgets 配置
const saveWidgets = async () => {
  saving.value = true;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      alert('保存失败: Apollo client 不可用');
      return;
    }

    // 准备 widgets 数据，添加 order 字段
    const widgetsWithOrder = widgets.value.map((widget, index) => ({
      type: widget.type,
      settings: widget.settings,
      order: index,
    }));

    await apolloClient.mutate({
      mutation: gql`
        mutation UpdateSidebarWidgets($input: UpdateSidebarWidgetsInput!) {
          updateSidebarWidgets(input: $input) {
            id
            themeId
            sidebarWidgets {
              type
              settings
              order
            }
          }
        }
      `,
      variables: {
        input: {
          themeId: 'puyu',
          widgets: widgetsWithOrder,
        },
      },
    });

    alert('Widget 配置保存成功！');
    await loadThemeWidgets();
    originalWidgets.value = JSON.parse(JSON.stringify(widgets.value));
  } catch (err: any) {
    console.error('Save widgets error:', err);
    alert('保存失败: ' + err.message);
  } finally {
    saving.value = false;
  }
};
</script>

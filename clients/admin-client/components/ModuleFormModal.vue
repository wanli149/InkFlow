<template>
  <TransitionRoot appear :show="show" as="template">
    <Dialog as="div" @close="$emit('close')" class="relative z-50">
      <TransitionChild
        as="template"
        enter="duration-300 ease-out"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="duration-200 ease-in"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-black bg-opacity-25" />
      </TransitionChild>

      <div class="fixed inset-0 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4 text-center">
          <TransitionChild
            as="template"
            enter="duration-300 ease-out"
            enter-from="opacity-0 scale-95"
            enter-to="opacity-100 scale-100"
            leave="duration-200 ease-in"
            leave-from="opacity-100 scale-100"
            leave-to="opacity-0 scale-95"
          >
            <DialogPanel class="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
              <DialogTitle as="h3" class="text-lg font-medium leading-6 text-gray-900 mb-4">
                {{ index >= 0 ? '编辑模块' : '添加模块' }}
              </DialogTitle>

              <div class="mt-4 space-y-4">
                <!-- 模块类型选择 -->
                <div v-if="index < 0">
                  <label class="block text-sm font-medium text-gray-700 mb-1">
                    模块类型
                  </label>
                  <select
                    v-model="formData.type"
                    class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  >
                    <option value="">请选择模块类型</option>
                    <option value="HeroBanner">Hero 横幅</option>
                    <option value="CTA">行动号召</option>
                    <option value="Carousel">轮播图</option>
                    <option value="FeaturedContentGrid">精选内容网格</option>
                    <option value="SectionModule">分区模块</option>
                    <option value="PostList">文章列表</option>
                    <option value="AdModule">广告模块</option>
                    <option value="CustomHTMLModule">自定义 HTML</option>
                  </select>
                </div>

                <!-- 通用配置 -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">
                    标题（可选）
                  </label>
                  <input
                    v-model="formData.settings.title"
                    type="text"
                    class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="模块标题"
                  />
                </div>

                <!-- Hero Banner 特定配置 -->
                <template v-if="formData.type === 'HeroBanner'">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                      副标题
                    </label>
                    <input
                      v-model="formData.settings.subtitle"
                      type="text"
                      class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                      背景图片 URL
                    </label>
                    <input
                      v-model="formData.settings.backgroundImage"
                      type="text"
                      class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                      高度
                    </label>
                    <select
                      v-model="formData.settings.height"
                      class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    >
                      <option value="small">小 (300px)</option>
                      <option value="medium">中 (500px)</option>
                      <option value="large">大 (700px)</option>
                      <option value="fullscreen">全屏</option>
                    </select>
                  </div>
                </template>

                <!-- CTA 特定配置 -->
                <template v-if="formData.type === 'CTA'">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                      描述
                    </label>
                    <textarea
                      v-model="formData.settings.description"
                      rows="3"
                      class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                      布局
                    </label>
                    <select
                      v-model="formData.settings.layout"
                      class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    >
                      <option value="banner">横幅</option>
                      <option value="card">卡片</option>
                      <option value="minimal">简约</option>
                    </select>
                  </div>
                </template>

                <!-- Carousel 特定配置 -->
                <template v-if="formData.type === 'Carousel'">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                      显示数量
                    </label>
                    <input
                      v-model.number="formData.settings.limit"
                      type="number"
                      min="1"
                      max="10"
                      class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                      高度 (px)
                    </label>
                    <input
                      v-model.number="formData.settings.height"
                      type="number"
                      min="300"
                      max="800"
                      step="50"
                      class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      placeholder="500"
                    />
                  </div>
                  <div class="flex items-center space-x-4">
                    <label class="flex items-center">
                      <input
                        v-model="formData.settings.autoplay"
                        type="checkbox"
                        class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span class="ml-2 text-sm text-gray-700">自动播放</span>
                    </label>
                    <label class="flex items-center">
                      <input
                        v-model="formData.settings.showArrows"
                        type="checkbox"
                        class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span class="ml-2 text-sm text-gray-700">显示箭头</span>
                    </label>
                    <label class="flex items-center">
                      <input
                        v-model="formData.settings.showDots"
                        type="checkbox"
                        class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span class="ml-2 text-sm text-gray-700">显示指示点</span>
                    </label>
                  </div>
                  <div v-if="formData.settings.autoplay">
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                      切换间隔 (毫秒)
                    </label>
                    <input
                      v-model.number="formData.settings.interval"
                      type="number"
                      min="1000"
                      max="10000"
                      step="1000"
                      class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      placeholder="5000"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                      过渡效果
                    </label>
                    <select
                      v-model="formData.settings.transitionEffect"
                      class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    >
                      <option value="slide">滑动</option>
                      <option value="fade">淡入淡出</option>
                    </select>
                  </div>
                </template>

                <!-- PostList 特定配置 -->
                <template v-if="formData.type === 'PostList'">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                      布局样式
                    </label>
                    <select
                      v-model="formData.settings.layout"
                      class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    >
                      <option value="default">默认列表</option>
                      <option value="magazine">杂志布局</option>
                      <option value="card-grid">卡片网格</option>
                      <option value="masonry">瀑布流</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                      显示数量
                    </label>
                    <input
                      v-model.number="formData.settings.limit"
                      type="number"
                      min="1"
                      max="50"
                      class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                      分页方式
                    </label>
                    <select
                      v-model="formData.settings.paginationType"
                      class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    >
                      <option value="load-more">加载更多按钮</option>
                      <option value="infinite-scroll">无限滚动</option>
                      <option value="pagination">分页导航</option>
                    </select>
                  </div>
                  <div class="flex items-center space-x-4">
                    <label class="flex items-center">
                      <input
                        v-model="formData.settings.showFilters"
                        type="checkbox"
                        class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span class="ml-2 text-sm text-gray-700">显示筛选</span>
                    </label>
                    <label class="flex items-center">
                      <input
                        v-model="formData.settings.showSortOptions"
                        type="checkbox"
                        class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span class="ml-2 text-sm text-gray-700">显示排序</span>
                    </label>
                    <label class="flex items-center">
                      <input
                        v-model="formData.settings.showImage"
                        type="checkbox"
                        class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span class="ml-2 text-sm text-gray-700">显示图片</span>
                    </label>
                  </div>
                </template>
              </div>

              <div class="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  class="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  @click="$emit('close')"
                >
                  取消
                </button>
                <button
                  type="button"
                  class="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                  @click="handleSave"
                >
                  保存
                </button>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import {
  TransitionRoot,
  TransitionChild,
  Dialog,
  DialogPanel,
  DialogTitle,
} from '@headlessui/vue';

interface Props {
  show: boolean;
  module: any;
  index: number;
}

const props = defineProps<Props>();
const emit = defineEmits(['close', 'save']);

const formData = ref({
  type: '',
  settings: {} as Record<string, any>,
});

// 监听 module 变化，初始化表单数据
watch(() => props.module, (newModule) => {
  if (newModule) {
    formData.value = JSON.parse(JSON.stringify(newModule));
  } else {
    formData.value = {
      type: '',
      settings: {},
    };
  }
}, { immediate: true });

const handleSave = () => {
  if (!formData.value.type) {
    alert('请选择模块类型');
    return;
  }
  
  emit('save', formData.value, props.index);
};
</script>

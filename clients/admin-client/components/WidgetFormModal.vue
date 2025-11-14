<template>
  <TransitionRoot as="template" :show="show">
    <Dialog as="div" class="relative z-50" @close="$emit('close')">
      <TransitionChild
        as="template"
        enter="ease-out duration-300"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="ease-in duration-200"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
      </TransitionChild>

      <div class="fixed inset-0 z-10 overflow-y-auto">
        <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
          <TransitionChild
            as="template"
            enter="ease-out duration-300"
            enter-from="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            enter-to="opacity-100 translate-y-0 sm:scale-100"
            leave="ease-in duration-200"
            leave-from="opacity-100 translate-y-0 sm:scale-100"
            leave-to="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
          >
            <DialogPanel class="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6">
              <form @submit.prevent="handleSubmit">
                <div>
                  <DialogTitle as="h3" class="text-lg font-medium leading-6 text-gray-900 mb-4">
                    {{ widget ? '编辑 Widget' : '添加 Widget' }}
                  </DialogTitle>

                  <div class="space-y-4">
                    <!-- Widget 类型 -->
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">
                        Widget 类型 <span class="text-red-500">*</span>
                      </label>
                      <select
                        v-model="form.type"
                        :disabled="!!widget"
                        class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        required
                      >
                        <option value="">请选择 Widget 类型</option>
                        
                        <optgroup label="📝 内容展示">
                          <option value="RecentPosts">最新文章</option>
                          <option value="TopPosts">热门文章</option>
                          <option value="RelatedPosts">相关文章</option>
                          <option value="RandomPosts">随机推荐</option>
                          <option value="CategoriesList">分类列表</option>
                          <option value="TagCloud">标签云</option>
                          <option value="Archive">文章归档</option>
                          <option value="SeriesList">系列列表</option>
                        </optgroup>
                        
                        <optgroup label="👥 社交互动">
                          <option value="AuthorCard">作者卡片</option>
                          <option value="CommentList">最新评论</option>
                          <option value="SocialShare">社交分享</option>
                          <option value="SocialFollow">社交关注</option>
                          <option value="SocialFeed">社交动态</option>
                        </optgroup>
                        
                        <optgroup label="📢 营销推广">
                          <option value="EmailSubscription">邮件订阅</option>
                          <option value="MembershipBlock">会员推广</option>
                          <option value="AdSlot">广告位</option>
                          <option value="Countdown">倒计时</option>
                          <option value="FriendLinks">友情链接</option>
                        </optgroup>
                        
                        <optgroup label="🧭 实用工具">
                          <option value="QuickNav">快速导航</option>
                          <option value="Quote">每日一句</option>
                        </optgroup>
                      </select>
                    </div>

                    <!-- 通用设置 -->
                    <div v-if="form.type">
                      <label class="block text-sm font-medium text-gray-700 mb-1">
                        Widget 标题
                      </label>
                      <input
                        v-model="form.settings.title"
                        type="text"
                        class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        placeholder="可选"
                      />
                    </div>

                    <!-- AdSlot 特定设置 -->
                    <template v-if="form.type === 'AdSlot'">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">
                          广告位 ID <span class="text-red-500">*</span>
                        </label>
                        <input
                          v-model="form.settings.slotId"
                          type="text"
                          required
                          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                          placeholder="输入广告位 ID"
                        />
                      </div>
                    </template>

                    <!-- RecentPosts 特定设置 -->
                    <template v-if="form.type === 'RecentPosts'">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">显示数量</label>
                        <input v-model.number="form.settings.limit" type="number" min="1" max="20" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" placeholder="默认 5" />
                      </div>
                      <div class="flex items-center space-x-4">
                        <label class="flex items-center">
                          <input v-model="form.settings.showThumbnail" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                          <span class="ml-2 text-sm text-gray-700">显示缩略图</span>
                        </label>
                        <label class="flex items-center">
                          <input v-model="form.settings.showExcerpt" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                          <span class="ml-2 text-sm text-gray-700">显示摘要</span>
                        </label>
                      </div>
                      <div class="flex items-center space-x-4">
                        <label class="flex items-center">
                          <input v-model="form.settings.showAuthor" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                          <span class="ml-2 text-sm text-gray-700">显示作者</span>
                        </label>
                        <label class="flex items-center">
                          <input v-model="form.settings.showStats" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                          <span class="ml-2 text-sm text-gray-700">显示统计</span>
                        </label>
                      </div>
                    </template>

                    <!-- TopPosts/RelatedPosts/SeriesList/RandomPosts 特定设置 -->
                    <template v-if="['TopPosts', 'RelatedPosts', 'SeriesList', 'RandomPosts'].includes(form.type)">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">显示数量</label>
                        <input v-model.number="form.settings.limit" type="number" min="1" max="20" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" placeholder="默认 5" />
                      </div>
                      <div v-if="form.type === 'RandomPosts'" class="flex items-center">
                        <input v-model="form.settings.showThumbnail" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                        <label class="ml-2 text-sm text-gray-700">显示缩略图</label>
                      </div>
                    </template>

                    <!-- CategoriesList 特定设置 -->
                    <template v-if="form.type === 'CategoriesList'">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">排序方式</label>
                        <select v-model="form.settings.sortBy" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                          <option value="order">自定义排序</option>
                          <option value="name">按名称</option>
                          <option value="count">按文章数</option>
                        </select>
                      </div>
                      <div class="flex items-center space-x-4">
                        <label class="flex items-center">
                          <input v-model="form.settings.showIcon" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                          <span class="ml-2 text-sm text-gray-700">显示图标</span>
                        </label>
                        <label class="flex items-center">
                          <input v-model="form.settings.showCount" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                          <span class="ml-2 text-sm text-gray-700">显示数量</span>
                        </label>
                      </div>
                      <div class="flex items-center">
                        <input v-model="form.settings.showEmpty" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                        <label class="ml-2 text-sm text-gray-700">显示空分类</label>
                      </div>
                    </template>

                    <!-- TagCloud 特定设置 -->
                    <template v-if="form.type === 'TagCloud'">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">最大标签数</label>
                        <input v-model.number="form.settings.maxTags" type="number" min="10" max="50" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" placeholder="默认 30" />
                      </div>
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">排序方式</label>
                        <select v-model="form.settings.sortBy" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                          <option value="hot">按热度</option>
                          <option value="name">按名称</option>
                          <option value="random">随机</option>
                        </select>
                      </div>
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">配色方案</label>
                        <select v-model="form.settings.colorScheme" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                          <option value="default">默认</option>
                          <option value="gradient">渐变</option>
                          <option value="rainbow">彩虹</option>
                        </select>
                      </div>
                    </template>

                    <!-- Archive 特定设置 -->
                    <template v-if="form.type === 'Archive'">
                      <div class="flex items-center">
                        <input v-model="form.settings.allowViewSwitch" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                        <label class="ml-2 text-sm text-gray-700">允许切换视图</label>
                      </div>
                    </template>

                    <!-- AuthorCard 特定设置 -->
                    <template v-if="form.type === 'AuthorCard'">
                      <div class="flex items-center space-x-4">
                        <label class="flex items-center">
                          <input v-model="form.settings.showFollowers" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                          <span class="ml-2 text-sm text-gray-700">显示粉丝数</span>
                        </label>
                        <label class="flex items-center">
                          <input v-model="form.settings.showSocial" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                          <span class="ml-2 text-sm text-gray-700">显示社交链接</span>
                        </label>
                      </div>
                      <div class="flex items-center">
                        <input v-model="form.settings.showFollowButton" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                        <label class="ml-2 text-sm text-gray-700">显示关注按钮</label>
                      </div>
                    </template>

                    <!-- CommentList 特定设置 -->
                    <template v-if="form.type === 'CommentList'">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">显示数量</label>
                        <input v-model.number="form.settings.limit" type="number" min="1" max="20" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" placeholder="默认 5" />
                      </div>
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">评论状态</label>
                        <select v-model="form.settings.status" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                          <option value="APPROVED">已批准</option>
                          <option value="PENDING">待审核</option>
                          <option value="ALL">全部</option>
                        </select>
                      </div>
                    </template>

                    <!-- SocialFollow 特定设置 -->
                    <template v-if="form.type === 'SocialFollow'">
                      <div class="flex items-center">
                        <input v-model="form.settings.showFollowerCount" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                        <label class="ml-2 text-sm text-gray-700">显示关注者数量</label>
                      </div>
                    </template>

                    <!-- SocialFeed 特定设置 -->
                    <template v-if="form.type === 'SocialFeed'">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">显示数量</label>
                        <input v-model.number="form.settings.limit" type="number" min="1" max="10" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" placeholder="默认 5" />
                      </div>
                      <div class="flex items-center">
                        <input v-model="form.settings.autoRefresh" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                        <label class="ml-2 text-sm text-gray-700">自动刷新</label>
                      </div>
                    </template>

                    <!-- Countdown 特定设置 -->
                    <template v-if="form.type === 'Countdown'">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">目标时间 <span class="text-red-500">*</span></label>
                        <input v-model="form.settings.targetDate" type="datetime-local" required class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
                      </div>
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">描述</label>
                        <input v-model="form.settings.description" type="text" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" placeholder="活动描述" />
                      </div>
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">样式</label>
                        <select v-model="form.settings.style" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                          <option value="default">默认</option>
                          <option value="flip">翻页</option>
                          <option value="circle">圆形</option>
                        </select>
                      </div>
                    </template>

                    <!-- Quote 特定设置 -->
                    <template v-if="form.type === 'Quote'">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">更新间隔</label>
                        <select v-model="form.settings.updateInterval" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                          <option value="daily">每日</option>
                          <option value="hourly">每小时</option>
                          <option value="manual">手动</option>
                        </select>
                      </div>
                      <div class="flex items-center space-x-4">
                        <label class="flex items-center">
                          <input v-model="form.settings.allowRefresh" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                          <span class="ml-2 text-sm text-gray-700">允许刷新</span>
                        </label>
                        <label class="flex items-center">
                          <input v-model="form.settings.allowShare" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                          <span class="ml-2 text-sm text-gray-700">允许分享</span>
                        </label>
                      </div>
                    </template>

                    <!-- QuickNav 特定设置 -->
                    <template v-if="form.type === 'QuickNav'">
                      <div class="flex items-center">
                        <input v-model="form.settings.showIcons" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                        <label class="ml-2 text-sm text-gray-700">显示图标</label>
                      </div>
                    </template>

                    <!-- FriendLinks 特定设置 -->
                    <template v-if="form.type === 'FriendLinks'">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">布局方式</label>
                        <select v-model="form.settings.layout" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                          <option value="list">列表</option>
                          <option value="grid">网格</option>
                        </select>
                      </div>
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">显示数量</label>
                        <input v-model.number="form.settings.limit" type="number" min="1" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" placeholder="不填则显示全部" />
                      </div>
                      <div class="flex items-center">
                        <input v-model="form.settings.showLogo" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                        <label class="ml-2 text-sm text-gray-700">显示 Logo</label>
                      </div>
                    </template>
                  </div>
                </div>

                <div class="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                  <button
                    type="submit"
                    class="inline-flex w-full justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-indigo-700 sm:col-start-2 sm:text-sm"
                  >
                    保存
                  </button>
                  <button
                    type="button"
                    class="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 sm:col-start-1 sm:mt-0 sm:text-sm"
                    @click="$emit('close')"
                  >
                    取消
                  </button>
                </div>
              </form>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot } from '@headlessui/vue';

interface Props {
  show: boolean;
  widget?: any;
  index?: number;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  close: [];
  save: [widget: any, index: number];
}>();

const form = ref({
  type: '',
  settings: {} as any,
});

// 当 widget 变化时，更新表单
watch(() => props.widget, (newWidget) => {
  if (newWidget) {
    form.value = JSON.parse(JSON.stringify(newWidget));
  } else {
    form.value = {
      type: '',
      settings: {},
    };
  }
}, { immediate: true });

// 提交表单
const handleSubmit = () => {
  emit('save', { ...form.value }, props.index ?? -1);
};
</script>

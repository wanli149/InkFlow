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
            <DialogPanel class="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-2xl sm:p-6">
              <div v-if="slot">
                <DialogTitle as="h3" class="text-lg font-medium leading-6 text-gray-900 mb-4">
                  广告位详情
                </DialogTitle>

                <div class="space-y-4">
                  <!-- 基本信息 -->
                  <div class="bg-gray-50 rounded-lg p-4">
                    <dl class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <dt class="text-sm font-medium text-gray-500">广告位 ID</dt>
                        <dd class="mt-1 text-sm text-gray-900 font-mono">{{ slot.slotId }}</dd>
                      </div>
                      <div>
                        <dt class="text-sm font-medium text-gray-500">名称</dt>
                        <dd class="mt-1 text-sm text-gray-900">{{ slot.name }}</dd>
                      </div>
                      <div>
                        <dt class="text-sm font-medium text-gray-500">状态</dt>
                        <dd class="mt-1">
                          <span
                            :class="[
                              'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                              slot.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                            ]"
                          >
                            {{ slot.isActive ? '启用' : '禁用' }}
                          </span>
                        </dd>
                      </div>
                      <div>
                        <dt class="text-sm font-medium text-gray-500">创建时间</dt>
                        <dd class="mt-1 text-sm text-gray-900">{{ formatDate(slot.createdAt) }}</dd>
                      </div>
                    </dl>
                  </div>

                  <!-- 广告代码 -->
                  <div>
                    <h4 class="text-sm font-medium text-gray-900 mb-2">广告代码</h4>
                    <div class="relative">
                      <pre class="bg-gray-900 text-gray-100 rounded-lg p-4 overflow-x-auto text-xs"><code>{{ slot.adCode || '暂无代码' }}</code></pre>
                      <button
                        v-if="slot.adCode"
                        @click="copyCode"
                        class="absolute top-2 right-2 inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-white bg-gray-700 hover:bg-gray-600"
                      >
                        {{ copied ? '已复制' : '复制' }}
                      </button>
                    </div>
                  </div>

                  <!-- 使用说明 -->
                  <div class="bg-blue-50 rounded-lg p-4">
                    <h4 class="text-sm font-medium text-blue-900 mb-2">使用说明</h4>
                    <p class="text-sm text-blue-700 mb-2">
                      在主题中使用以下代码引用此广告位：
                    </p>
                    <code class="block bg-white rounded px-3 py-2 text-xs font-mono text-gray-900">
                      &lt;AdSlot slotId="{{ slot.slotId }}" /&gt;
                    </code>
                  </div>
                </div>

                <div class="mt-5 sm:mt-6">
                  <button
                    type="button"
                    class="inline-flex w-full justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:text-sm"
                    @click="$emit('close')"
                  >
                    关闭
                  </button>
                </div>
              </div>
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
  slot?: any;
}

defineProps<Props>();

defineEmits<{
  close: [];
}>();

const copied = ref(false);

// 复制代码
const copyCode = async () => {
  const slot = defineProps<Props>().slot;
  if (slot?.adCode) {
    try {
      await navigator.clipboard.writeText(slot.adCode);
      copied.value = true;
      setTimeout(() => {
        copied.value = false;
      }, 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }
};

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};
</script>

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
              <form @submit.prevent="handleSubmit">
                <div>
                  <DialogTitle as="h3" class="text-lg font-medium leading-6 text-gray-900 mb-4">
                    {{ slot ? '编辑广告位' : '添加广告位' }}
                  </DialogTitle>

                  <!-- 错误提示 -->
                  <div v-if="submitError" class="mb-4 rounded-md bg-red-50 p-4">
                    <div class="flex">
                      <div class="flex-shrink-0">
                        <XCircleIcon class="h-5 w-5 text-red-400" />
                      </div>
                      <div class="ml-3">
                        <h3 class="text-sm font-medium text-red-800">{{ submitError }}</h3>
                      </div>
                    </div>
                  </div>

                  <div class="space-y-4">
                    <!-- 广告位 ID -->
                    <div>
                      <label for="slotId" class="block text-sm font-medium text-gray-700">
                        广告位 ID <span class="text-red-500">*</span>
                      </label>
                      <input
                        id="slotId"
                        v-model="form.slotId"
                        type="text"
                        required
                        :disabled="!!slot"
                        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm disabled:bg-gray-100"
                        placeholder="例如：sidebar-top"
                      />
                      <p class="mt-1 text-sm text-gray-500">
                        唯一标识符，用于在主题中引用此广告位
                      </p>
                    </div>

                    <!-- 广告位名称 -->
                    <div>
                      <label for="name" class="block text-sm font-medium text-gray-700">
                        广告位名称 <span class="text-red-500">*</span>
                      </label>
                      <input
                        id="name"
                        v-model="form.name"
                        type="text"
                        required
                        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        placeholder="例如：侧边栏顶部广告"
                      />
                    </div>

                    <!-- 广告代码 -->
                    <div>
                      <label for="adCode" class="block text-sm font-medium text-gray-700 mb-1">
                        广告代码
                      </label>
                      <textarea
                        id="adCode"
                        v-model="form.adCode"
                        rows="8"
                        class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm font-mono text-xs"
                        placeholder="<script>...</script> 或 HTML 代码"
                      />
                      <p class="mt-1 text-sm text-gray-500">
                        支持 HTML、JavaScript 等广告代码
                      </p>
                    </div>

                    <!-- 是否启用 -->
                    <div class="flex items-center">
                      <input
                        id="isActive"
                        v-model="form.isActive"
                        type="checkbox"
                        class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <label for="isActive" class="ml-2 block text-sm text-gray-900">
                        启用此广告位
                      </label>
                    </div>

                    <!-- 预览 -->
                    <div v-if="form.adCode" class="border-t border-gray-200 pt-4">
                      <h4 class="text-sm font-medium text-gray-900 mb-2">预览</h4>
                      <div class="border border-gray-200 rounded-lg p-4 bg-gray-50">
                        <div v-html="form.adCode" class="text-sm"></div>
                      </div>
                      <p class="mt-1 text-xs text-gray-500">
                        注意：JavaScript 代码在预览中可能无法正常执行
                      </p>
                    </div>
                  </div>
                </div>

                <div class="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                  <button
                    type="submit"
                    :disabled="submitting"
                    class="inline-flex w-full justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:col-start-2 sm:text-sm disabled:opacity-50"
                  >
                    {{ submitting ? '保存中...' : '保存' }}
                  </button>
                  <button
                    type="button"
                    class="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:col-start-1 sm:mt-0 sm:text-sm"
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
import { XCircleIcon } from '@heroicons/vue/24/outline';

interface Props {
  show: boolean;
  slot?: any;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  close: [];
  saved: [];
}>();

const form = ref({
  slotId: '',
  name: '',
  adCode: '',
  isActive: true,
});

const submitting = ref(false);
const submitError = ref('');

// 当 slot 变化时，更新表单
watch(() => props.slot, (newSlot) => {
  if (newSlot) {
    form.value = {
      slotId: newSlot.slotId,
      name: newSlot.name,
      adCode: newSlot.adCode || '',
      isActive: newSlot.isActive,
    };
  } else {
    form.value = {
      slotId: '',
      name: '',
      adCode: '',
      isActive: true,
    };
  }
}, { immediate: true });

// 提交表单
const handleSubmit = async () => {
  submitError.value = '';
  submitting.value = true;

  try {
    if (props.slot) {
      // 更新
      const { mutate } = useMutation(gql`
        mutation UpdateAdSlot($id: ID!, $input: UpdateAdSlotInput!) {
          updateAdSlot(id: $id, input: $input) {
            id
            slotId
            name
            adCode
            isActive
          }
        }
      `);

      await mutate({
        id: props.slot.id,
        input: {
          name: form.value.name,
          adCode: form.value.adCode,
          isActive: form.value.isActive,
        },
      });
    } else {
      // 创建
      const { mutate } = useMutation(gql`
        mutation CreateAdSlot($input: CreateAdSlotInput!) {
          createAdSlot(input: $input) {
            id
            slotId
            name
            adCode
            isActive
          }
        }
      `);

      await mutate({
        input: {
          slotId: form.value.slotId,
          name: form.value.name,
          adCode: form.value.adCode,
          isActive: form.value.isActive,
        },
      });
    }

    emit('saved');
  } catch (err: any) {
    submitError.value = err.message || '保存失败，请稍后重试';
  } finally {
    submitting.value = false;
  }
};
</script>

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
                    {{ tier ? '编辑会员等级' : '添加会员等级' }}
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
                    <!-- 等级名称 -->
                    <div>
                      <label for="name" class="block text-sm font-medium text-gray-700">
                        等级名称 <span class="text-red-500">*</span>
                      </label>
                      <input
                        id="name"
                        v-model="form.name"
                        type="text"
                        required
                        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        placeholder="例如：青铜会员"
                      />
                    </div>

                    <!-- 等级级别 -->
                    <div>
                      <label for="level" class="block text-sm font-medium text-gray-700">
                        等级级别 <span class="text-red-500">*</span>
                      </label>
                      <input
                        id="level"
                        v-model.number="form.level"
                        type="number"
                        required
                        min="1"
                        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        placeholder="1"
                      />
                      <p class="mt-1 text-sm text-gray-500">数字越大，等级越高</p>
                    </div>

                    <!-- 价格 -->
                    <div>
                      <label for="price" class="block text-sm font-medium text-gray-700">
                        价格（元/月）<span class="text-red-500">*</span>
                      </label>
                      <input
                        id="price"
                        v-model.number="form.price"
                        type="number"
                        required
                        min="0"
                        step="0.01"
                        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        placeholder="9.90"
                      />
                    </div>

                    <!-- 权益特性 -->
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-2">
                        权益特性
                      </label>
                      <div class="space-y-2">
                        <div v-for="(feature, index) in form.features" :key="index" class="flex gap-2">
                          <input
                            v-model="form.features[index]"
                            type="text"
                            class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                            placeholder="输入权益描述"
                          />
                          <button
                            type="button"
                            @click="removeFeature(index)"
                            class="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                          >
                            删除
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        @click="addFeature"
                        class="mt-2 inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                      >
                        <PlusIcon class="h-4 w-4 mr-1" />
                        添加权益
                      </button>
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
                        启用此等级
                      </label>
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
import { PlusIcon, XCircleIcon } from '@heroicons/vue/24/outline';
// useMutation 和 gql 由 @nuxtjs/apollo 自动导入

interface Props {
  show: boolean;
  tier?: any;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  close: [];
  saved: [];
}>();

const form = ref({
  name: '',
  level: 1,
  price: 0,
  features: [''],
  isActive: true,
});

const submitting = ref(false);
const submitError = ref('');

// 当 tier 变化时，更新表单
watch(() => props.tier, (newTier) => {
  if (newTier) {
    form.value = {
      name: newTier.name,
      level: newTier.level,
      price: newTier.price,
      features: [...newTier.features],
      isActive: newTier.isActive,
    };
  } else {
    form.value = {
      name: '',
      level: 1,
      price: 0,
      features: [''],
      isActive: true,
    };
  }
}, { immediate: true });

// 添加权益
const addFeature = () => {
  form.value.features.push('');
};

// 删除权益
const removeFeature = (index: number) => {
  form.value.features.splice(index, 1);
};

// 提交表单
const handleSubmit = async () => {
  submitError.value = '';

  // 过滤空的权益
  const features = form.value.features.filter(f => f.trim());
  
  if (features.length === 0) {
    submitError.value = '请至少添加一个权益特性';
    return;
  }

  submitting.value = true;

  try {
    if (props.tier) {
      // 更新
      const { mutate } = useMutation(gql`
        mutation UpdateMembershipTier($id: ID!, $input: UpdateTierInput!) {
          updateMembershipTier(id: $id, input: $input) {
            id
            name
            level
            price
            features
            isActive
          }
        }
      `);

      await mutate({
        id: props.tier.id,
        input: {
          name: form.value.name,
          level: form.value.level,
          price: form.value.price,
          features,
          isActive: form.value.isActive,
        },
      });
    } else {
      // 创建
      const { mutate } = useMutation(gql`
        mutation CreateMembershipTier($input: CreateTierInput!) {
          createMembershipTier(input: $input) {
            id
            name
            level
            price
            features
            isActive
          }
        }
      `);

      await mutate({
        input: {
          name: form.value.name,
          level: form.value.level,
          price: form.value.price,
          features,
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

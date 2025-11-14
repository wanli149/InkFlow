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
                    创建广告活动
                  </DialogTitle>

                  <div class="space-y-4">
                    <!-- 活动名称 -->
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">
                        活动名称 <span class="text-red-500">*</span>
                      </label>
                      <input
                        v-model="form.campaignName"
                        type="text"
                        required
                        class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        placeholder="例如：春季促销活动"
                      />
                    </div>

                    <!-- 广告位 -->
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">
                        关联广告位 <span class="text-red-500">*</span>
                      </label>
                      <select
                        v-model="form.slotId"
                        required
                        class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      >
                        <option value="">请选择广告位</option>
                        <option v-for="slot in adSlots" :key="slot.id" :value="slot.id">
                          {{ slot.name }} ({{ slot.slotId }})
                        </option>
                      </select>
                    </div>

                    <!-- 开始日期 -->
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">
                        开始日期
                      </label>
                      <input
                        v-model="form.startDate"
                        type="date"
                        class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>

                    <!-- 结束日期 -->
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">
                        结束日期
                      </label>
                      <input
                        v-model="form.endDate"
                        type="date"
                        class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div class="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                  <button
                    type="submit"
                    :disabled="submitting"
                    class="inline-flex w-full justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-indigo-700 sm:col-start-2 sm:text-sm disabled:opacity-50"
                  >
                    {{ submitting ? '创建中...' : '创建' }}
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
}

const props = defineProps<Props>();

const emit = defineEmits<{
  close: [];
  saved: [];
}>();

const form = ref({
  campaignName: '',
  slotId: '',
  startDate: '',
  endDate: '',
});

const submitting = ref(false);
const adSlots = ref<any[]>([]);

// 加载广告位列表
const loadAdSlots = async () => {
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) return;

    const result = await apolloClient.query({
      query: gql`
        query GetAdSlotsForCampaign {
          adSlots {
            id
            slotId
            name
          }
        }
      `,
      fetchPolicy: 'network-only',
    });

    adSlots.value = result.data?.adSlots || [];
  } catch (err) {
    console.error('Load ad slots error:', err);
  }
};

// 监听 show 变化，打开时加载数据
watch(() => props.show, (newShow) => {
  if (newShow) {
    loadAdSlots();
  }
});

// 提交表单
const handleSubmit = async () => {
  submitting.value = true;

  try {
    const { mutate } = useMutation(gql`
      mutation CreateAdCampaign($input: CreateAdCampaignInput!) {
        createAdCampaign(input: $input) {
          id
          campaignName
        }
      }
    `);

    await mutate({
      input: {
        campaignName: form.value.campaignName,
        slotId: form.value.slotId,
        startDate: form.value.startDate || null,
        endDate: form.value.endDate || null,
      },
    });

    emit('saved');
  } catch (err: any) {
    alert('创建失败: ' + err.message);
  } finally {
    submitting.value = false;
  }
};
</script>

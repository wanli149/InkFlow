<template>
  <div class="invite-config-page">
    <PageHeader
      title="邀请奖励配置"
      description="配置邀请奖励规则和防作弊设置"
    />

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- 当前配置 -->
      <UCard>
        <template #header>
          <h3 class="font-semibold">当前奖励配置</h3>
        </template>

        <div v-if="currentConfig" class="space-y-4">
          <!-- 邀请人奖励 -->
          <div class="p-4 bg-blue-50 rounded-lg">
            <h4 class="font-medium mb-3">邀请人奖励</h4>
            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-600">好友注册奖励:</span>
                <span class="font-semibold text-green-600">
                  +{{ currentConfig.registerReward }} 积分
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">好友首次付费奖励:</span>
                <span class="font-semibold text-green-600">
                  +{{ currentConfig.firstPayReward }} 积分
                </span>
              </div>
            </div>
          </div>

          <!-- 被邀请人奖励 -->
          <div class="p-4 bg-purple-50 rounded-lg">
            <h4 class="font-medium mb-3">被邀请人奖励</h4>
            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-600">注册成功奖励:</span>
                <span class="font-semibold text-purple-600">
                  +{{ currentConfig.inviteeRegisterReward }} 积分
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">首次付费奖励:</span>
                <span class="font-semibold text-purple-600">
                  +{{ currentConfig.inviteeFirstPayReward }} 积分
                </span>
              </div>
            </div>
          </div>

          <!-- 防作弊设置 -->
          <div class="p-4 bg-orange-50 rounded-lg">
            <h4 class="font-medium mb-3">防作弊设置</h4>
            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-600">IP每日注册上限:</span>
                <span class="font-semibold">{{ currentConfig.ipDailyLimit }} 个</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">单人月度奖励上限:</span>
                <span class="font-semibold">{{ currentConfig.monthlyRewardLimit }} 积分</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">设备指纹检测:</span>
                <span class="font-semibold">
                  {{ currentConfig.enableDeviceFingerprint ? '启用' : '禁用' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </UCard>

      <!-- 修改配置 -->
      <UCard>
        <template #header>
          <h3 class="font-semibold">修改奖励配置</h3>
        </template>

        <div class="space-y-4">
          <!-- 邀请人奖励 -->
          <div class="space-y-3">
            <h4 class="font-medium text-sm">邀请人奖励</h4>
            <UFormGroup label="好友注册奖励（积分）" required>
              <UInput
                v-model.number="form.registerReward"
                type="number"
                min="0"
                placeholder="5"
              />
            </UFormGroup>
            <UFormGroup label="好友首次付费奖励（积分）" required>
              <UInput
                v-model.number="form.firstPayReward"
                type="number"
                min="0"
                placeholder="20"
              />
            </UFormGroup>
          </div>

          <UDivider />

          <!-- 被邀请人奖励 -->
          <div class="space-y-3">
            <h4 class="font-medium text-sm">被邀请人奖励</h4>
            <UFormGroup label="注册成功奖励（积分）" required>
              <UInput
                v-model.number="form.inviteeRegisterReward"
                type="number"
                min="0"
                placeholder="3"
              />
            </UFormGroup>
            <UFormGroup label="首次付费奖励（积分）" required>
              <UInput
                v-model.number="form.inviteeFirstPayReward"
                type="number"
                min="0"
                placeholder="5"
              />
            </UFormGroup>
          </div>

          <UDivider />

          <!-- 防作弊设置 -->
          <div class="space-y-3">
            <h4 class="font-medium text-sm">防作弊设置</h4>
            <UFormGroup label="同一IP每日最多注册（个）" required>
              <UInput
                v-model.number="form.ipDailyLimit"
                type="number"
                min="1"
                placeholder="3"
              />
              <template #help>
                防止同一IP批量注册刷奖励
              </template>
            </UFormGroup>
            <UFormGroup label="单人每月奖励上限（积分）" required>
              <UInput
                v-model.number="form.monthlyRewardLimit"
                type="number"
                min="0"
                placeholder="500"
              />
              <template #help>
                单个用户每月通过邀请最多获得的积分
              </template>
            </UFormGroup>
            <UFormGroup label="设备指纹检测">
              <UToggle
                v-model="form.enableDeviceFingerprint"
                on-icon="i-heroicons-check"
                off-icon="i-heroicons-x-mark"
              />
              <template #help>
                启用后可检测同一设备的多次注册
              </template>
            </UFormGroup>
          </div>

          <!-- 操作按钮 -->
          <div class="flex gap-2">
            <UButton
              label="保存配置"
              :disabled="!canSubmit"
              :loading="submitting"
              @click="submitConfig"
            />
            <UButton
              label="重置"
              color="gray"
              variant="outline"
              @click="resetForm"
            />
          </div>
        </div>
      </UCard>
    </div>

    <!-- 邀请文案模板 -->
    <UCard class="mt-6">
      <template #header>
        <h3 class="font-semibold">邀请文案模板</h3>
      </template>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- 模板编辑 -->
        <div class="space-y-4">
          <UFormGroup label="邀请标题">
            <UInput
              v-model="template.title"
              placeholder="邀请你加入墨流 InkFlow"
            />
          </UFormGroup>

          <UFormGroup label="邀请内容">
            <UTextarea
              v-model="template.content"
              :rows="8"
              placeholder="输入邀请文案..."
            />
            <template #help>
              <div class="text-sm space-y-1">
                <div>可用变量:</div>
                <div class="flex flex-wrap gap-2">
                  <UBadge color="gray" variant="soft">{inviteCode}</UBadge>
                  <UBadge color="gray" variant="soft">{inviteUrl}</UBadge>
                  <UBadge color="gray" variant="soft">{inviterName}</UBadge>
                  <UBadge color="gray" variant="soft">{registerReward}</UBadge>
                </div>
              </div>
            </template>
          </UFormGroup>

          <UButton
            label="保存模板"
            :loading="savingTemplate"
            @click="saveTemplate"
          />
        </div>

        <!-- 实时预览 -->
        <div>
          <div class="text-sm font-medium mb-2">预览效果</div>
          <div class="p-4 border rounded-lg bg-gray-50">
            <h4 class="font-semibold mb-3">{{ previewTitle }}</h4>
            <div class="text-sm whitespace-pre-wrap">{{ previewContent }}</div>
          </div>
        </div>
      </div>
    </UCard>

    <!-- 历史配置 -->
    <UCard class="mt-6">
      <template #header>
        <h3 class="font-semibold">历史配置记录</h3>
      </template>

      <UTable
        :rows="history"
        :columns="historyColumns"
        :loading="loadingHistory"
      >
        <template #rewards-data="{ row }">
          <div class="text-sm space-y-1">
            <div>邀请人: +{{ row.registerReward }}/+{{ row.firstPayReward }}</div>
            <div class="text-gray-500">
              被邀请人: +{{ row.inviteeRegisterReward }}/+{{ row.inviteeFirstPayReward }}
            </div>
          </div>
        </template>

        <template #isActive-data="{ row }">
          <UBadge :color="row.isActive ? 'green' : 'gray'">
            {{ row.isActive ? '生效中' : '已停用' }}
          </UBadge>
        </template>

        <template #createdAt-data="{ row }">
          <span class="text-sm text-gray-500">
            {{ formatDate(row.createdAt) }}
          </span>
        </template>
      </UTable>
    </UCard>
  </div>
</template>

<script setup lang="ts">
// TODO: 实现邀请奖励配置逻辑
const currentConfig = ref({
  registerReward: 5,
  firstPayReward: 20,
  inviteeRegisterReward: 3,
  inviteeFirstPayReward: 5,
  ipDailyLimit: 3,
  monthlyRewardLimit: 500,
  enableDeviceFingerprint: true
})

const form = ref({
  registerReward: 0,
  firstPayReward: 0,
  inviteeRegisterReward: 0,
  inviteeFirstPayReward: 0,
  ipDailyLimit: 3,
  monthlyRewardLimit: 500,
  enableDeviceFingerprint: true
})

const template = ref({
  title: '邀请你加入墨流 InkFlow',
  content: `你好！我是 {inviterName}，我在使用墨流 InkFlow 博客系统，
这里有很多优质的技术资源和文章。

使用我的邀请码注册，你可以获得 {registerReward} 积分奖励！

邀请码: {inviteCode}
邀请链接: {inviteUrl}

期待与你一起学习进步！`
})

const submitting = ref(false)
const savingTemplate = ref(false)
const loadingHistory = ref(false)

const historyColumns = [
  { key: 'name', label: '配置名称' },
  { key: 'rewards', label: '奖励设置' },
  { key: 'isActive', label: '状态' },
  { key: 'createdAt', label: '创建时间' }
]

const history = ref([])

const canSubmit = computed(() => {
  return form.value.registerReward >= 0 &&
         form.value.firstPayReward >= 0 &&
         form.value.inviteeRegisterReward >= 0 &&
         form.value.inviteeFirstPayReward >= 0 &&
         form.value.ipDailyLimit > 0 &&
         form.value.monthlyRewardLimit >= 0
})

const previewTitle = computed(() => {
  return template.value.title.replace('{inviterName}', '张三')
})

const previewContent = computed(() => {
  return template.value.content
    .replace(/{inviterName}/g, '张三')
    .replace(/{inviteCode}/g, 'ABC12345')
    .replace(/{inviteUrl}/g, 'https://inkflow.com/invite/ABC12345')
    .replace(/{registerReward}/g, String(form.value.inviteeRegisterReward || 3))
})

const resetForm = () => {
  form.value = { ...currentConfig.value }
}

const submitConfig = async () => {
  if (!canSubmit.value) return
  
  submitting.value = true
  try {
    // TODO: 调用 API 保存配置
    // await updateInviteConfig(form.value)
  } finally {
    submitting.value = false
  }
}

const saveTemplate = async () => {
  savingTemplate.value = true
  try {
    // TODO: 调用 API 保存模板
    // await updateInviteTemplate(template.value)
  } finally {
    savingTemplate.value = false
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

// 初始化表单
onMounted(() => {
  resetForm()
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="visible" class="modal-overlay" @click.self="handleClose">
        <div class="modal-container">
          <div class="modal-header">
            <h3 class="modal-title">选择获取方式</h3>
            <button class="close-button" @click="handleClose">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div class="modal-body">
            <div class="resource-info">
              <h4 class="resource-title">{{ resource.title }}</h4>
              <div class="resource-meta">
                <span v-if="resource.fileSize">{{ resource.fileSize }}</span>
                <span>{{ getPlatformName(resource.platform) }}</span>
              </div>
            </div>

            <div class="access-options">
              <!-- 直接付款 -->
              <div
                v-if="resource.directPrice"
                class="option-card"
                :class="{ 'is-selected': selectedMethod === 'direct' }"
                @click="selectedMethod = 'direct'"
              >
                <div class="option-header">
                  <div class="option-icon direct">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
                    </svg>
                  </div>
                  <div class="option-content">
                    <div class="option-title">直接付款</div>
                    <div class="option-price">¥{{ resource.directPrice }}</div>
                  </div>
                  <div class="option-check">
                    <svg v-if="selectedMethod === 'direct'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                      <path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clip-rule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div v-if="selectedMethod === 'direct'" class="payment-methods">
                  <button
                    v-for="method in paymentMethods"
                    :key="method.value"
                    class="payment-method"
                    :class="{ 'is-selected': selectedPayment === method.value }"
                    @click.stop="selectedPayment = method.value"
                  >
                    {{ method.label }}
                  </button>
                </div>
              </div>

              <!-- 积分兑换 -->
              <div
                v-if="resource.pointsPrice"
                class="option-card"
                :class="{ 'is-selected': selectedMethod === 'points', 'is-disabled': !hasEnoughPoints }"
                @click="hasEnoughPoints && (selectedMethod = 'points')"
              >
                <div class="option-header">
                  <div class="option-icon points">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div class="option-content">
                    <div class="option-title">积分兑换</div>
                    <div class="option-price">{{ resource.pointsPrice }} 积分</div>
                  </div>
                  <div class="option-check">
                    <svg v-if="selectedMethod === 'points'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                      <path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clip-rule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div class="option-footer">
                  <span class="current-points">当前积分: {{ userPoints }}</span>
                  <NuxtLink v-if="!hasEnoughPoints" to="/points/purchase" class="buy-points-link">
                    购买积分
                  </NuxtLink>
                </div>
              </div>

              <!-- 观看广告 -->
              <div
                v-if="resource.isFree || resource.requireAd"
                class="option-card"
                :class="{ 'is-selected': selectedMethod === 'ad', 'is-disabled': !canWatchAd }"
                @click="canWatchAd && (selectedMethod = 'ad')"
              >
                <div class="option-header">
                  <div class="option-icon ad">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" />
                    </svg>
                  </div>
                  <div class="option-content">
                    <div class="option-title">观看广告</div>
                    <div class="option-price">免费</div>
                  </div>
                  <div class="option-check">
                    <svg v-if="selectedMethod === 'ad'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                      <path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clip-rule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div class="option-footer">
                  <span class="ad-limit">今日剩余: {{ remainingAdViews }}/5 次</span>
                </div>
              </div>
            </div>

            <div class="modal-tips">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
              </svg>
              <div class="tips-content">
                <p>• 链接显示30秒后自动隐藏，请及时保存</p>
                <p>• 已购买资源可在"我的资源"中查看</p>
                <p>• 再次查看需要观看广告</p>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="cancel-button" @click="handleClose">
              取消
            </button>
            <button
              class="confirm-button"
              :disabled="!selectedMethod || isProcessing"
              @click="handleConfirm"
            >
              <span v-if="isProcessing" class="loading-spinner"></span>
              <span v-else>{{ confirmButtonText }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useResources, type Resource, type AccessPermission } from '~/composables/useResources'
import { usePoints } from '~/composables/usePoints'

interface Props {
  visible: boolean
  resource: Resource
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
  success: [result: any]
}>()

const { 
  checkAccessPermission, 
  accessWithPoints, 
  purchaseDirect, 
  getPlatformName,
  loading 
} = useResources()

const { userPoints } = usePoints()

const selectedMethod = ref<string>('')
const selectedPayment = ref<string>('WECHAT_PAY')
const isProcessing = ref(false)
const accessPermission = ref<AccessPermission | null>(null)

const paymentMethods = [
  { value: 'WECHAT_PAY', label: '微信支付' },
  { value: 'ALIPAY', label: '支付宝' }
]

const hasEnoughPoints = computed(() => {
  return userPoints.value >= (props.resource.pointsPrice || 0)
})

const canWatchAd = computed(() => {
  if (!accessPermission.value) return false
  const adOption = accessPermission.value.accessOptions.find(opt => opt.method === 'AD')
  return adOption?.available || false
})

const remainingAdViews = computed(() => {
  // 这里应该从 accessPermission 中获取剩余次数
  return 5 // 临时值
})

const confirmButtonText = computed(() => {
  if (!selectedMethod.value) return '请选择获取方式'
  if (selectedMethod.value === 'direct') return '立即支付'
  if (selectedMethod.value === 'points') return '立即兑换'
  if (selectedMethod.value === 'ad') return '开始观看'
  return '确认'
})

const handleClose = () => {
  if (isProcessing.value) return
  selectedMethod.value = ''
  selectedPayment.value = 'WECHAT_PAY'
  emit('close')
}

const handleConfirm = async () => {
  if (!selectedMethod.value || isProcessing.value) return
  
  isProcessing.value = true
  
  try {
    let result = null
    
    if (selectedMethod.value === 'direct') {
      // 直接付款
      result = await purchaseDirect(props.resource.id, selectedPayment.value as 'WECHAT_PAY' | 'ALIPAY')
      if (result) {
        // 跳转到支付页面或显示支付二维码
        emit('success', { type: 'payment', order: result })
      }
    } else if (selectedMethod.value === 'points') {
      // 积分兑换
      result = await accessWithPoints(props.resource.id)
      if (result && result.success) {
        emit('success', { type: 'access', result })
      }
    } else if (selectedMethod.value === 'ad') {
      // 观看广告 - 这里需要先启动广告播放器
      emit('success', { type: 'ad', resourceId: props.resource.id })
    }
  } catch (error) {
    console.error('Access resource failed:', error)
  } finally {
    isProcessing.value = false
  }
}

const loadAccessPermission = async () => {
  if (!props.visible || !props.resource.id) return
  
  const permission = await checkAccessPermission(props.resource.id)
  if (permission) {
    accessPermission.value = permission
    
    // 如果已经购买过，默认选择观看广告
    if (permission.hasPurchased && permission.requireAd) {
      selectedMethod.value = 'ad'
    }
  }
}

// 监听弹窗显示状态
watch(() => props.visible, (visible) => {
  if (visible) {
    loadAccessPermission()
  } else {
    selectedMethod.value = ''
    accessPermission.value = null
  }
})

// 组件挂载时加载权限
onMounted(() => {
  if (props.visible) {
    loadAccessPermission()
  }
})
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-container {
  background: white;
  border-radius: 1rem;
  max-width: 32rem;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.close-button {
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: none;
  color: #6b7280;
  cursor: pointer;
  border-radius: 0.375rem;
  transition: all 0.2s ease;
}

.close-button:hover {
  background: #f3f4f6;
  color: #111827;
}

.close-button svg {
  width: 1.25rem;
  height: 1.25rem;
}

.modal-body {
  padding: 1.5rem;
}

.resource-info {
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.75rem;
}

.resource-title {
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.5rem 0;
}

.resource-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.access-options {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.option-card {
  border: 2px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.option-card:hover:not(.is-disabled) {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.02);
}

.option-card.is-selected {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.05);
}

.option-card.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.option-header {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.option-icon {
  width: 3rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.75rem;
  flex-shrink: 0;
}

.option-icon svg {
  width: 1.75rem;
  height: 1.75rem;
  color: white;
}

.option-icon.direct {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.option-icon.points {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
}

.option-icon.ad {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.option-content {
  flex: 1;
  min-width: 0;
}

.option-title {
  font-weight: 600;
  color: #111827;
  margin-bottom: 0.25rem;
}

.option-price {
  font-size: 1.25rem;
  font-weight: 700;
  color: #667eea;
}

.option-check {
  width: 1.5rem;
  height: 1.5rem;
  flex-shrink: 0;
}

.option-check svg {
  width: 100%;
  height: 100%;
  color: #667eea;
}

.option-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid #e5e7eb;
  font-size: 0.875rem;
  color: #6b7280;
}

.buy-points-link {
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
}

.buy-points-link:hover {
  text-decoration: underline;
}

.payment-methods {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid #e5e7eb;
}

.payment-method {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  background: white;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.payment-method:hover {
  border-color: #667eea;
}

.payment-method.is-selected {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
  font-weight: 600;
}

.modal-tips {
  display: flex;
  gap: 0.75rem;
  padding: 1rem;
  background: #fef3c7;
  border-radius: 0.75rem;
  font-size: 0.875rem;
  color: #92400e;
}

.modal-tips svg {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.tips-content p {
  margin: 0.25rem 0;
}

.modal-footer {
  display: flex;
  gap: 0.75rem;
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.cancel-button,
.confirm-button {
  flex: 1;
  padding: 0.75rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-button {
  background: #f3f4f6;
  color: #374151;
}

.cancel-button:hover {
  background: #e5e7eb;
}

.confirm-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.confirm-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.confirm-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-spinner {
  width: 1.25rem;
  height: 1.25rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Modal transitions */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-container,
.modal-leave-active .modal-container {
  transition: transform 0.3s ease;
}

.modal-enter-from .modal-container,
.modal-leave-to .modal-container {
  transform: scale(0.9);
}
</style>

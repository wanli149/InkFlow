<template>
  <div class="payment-qrcode">
    <div class="qrcode-header">
      <div class="payment-method-badge" :class="`method-${method}`">
        <span class="method-icon">{{ methodIcon }}</span>
        <span class="method-name">{{ methodName }}</span>
      </div>
      <div class="payment-amount">¥{{ amount }}</div>
    </div>

    <div class="qrcode-container">
      <div ref="qrcodeElement" class="qrcode-canvas"></div>
      <div v-if="isExpired" class="qrcode-expired">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>二维码已过期</span>
      </div>
    </div>

    <div class="qrcode-tips">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
      </svg>
      <div class="tips-content">
        <p>请使用{{ methodName }}扫描二维码完成支付</p>
        <p v-if="expiresIn">二维码将在 {{ expiresIn }} 分钟后过期</p>
      </div>
    </div>

    <div v-if="paymentStatus === 'pending'" class="payment-status pending">
      <div class="status-spinner"></div>
      <span>等待支付...</span>
    </div>

    <div v-else-if="paymentStatus === 'success'" class="payment-status success">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clip-rule="evenodd" />
      </svg>
      <span>支付成功</span>
    </div>

    <div v-else-if="paymentStatus === 'failed'" class="payment-status failed">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path fill-rule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z" clip-rule="evenodd" />
      </svg>
      <span>支付失败</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useWeChatPay } from '~/composables/useWeChatPay'
import { useAliPay } from '~/composables/useAliPay'

interface Props {
  orderId: string
  amount: number
  method: 'wechat' | 'alipay'
  orderType: 'RESOURCE_ACCESS' | 'POINTS_PURCHASE' | 'DONATION'
  resourceId?: string
  pointsPackageId?: string
  postId?: string
  description?: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  success: [orderId: string]
  failed: [error: string]
  cancelled: []
}>()

const qrcodeElement = ref<HTMLDivElement>()
const isExpired = ref(false)
const paymentStatus = ref<'pending' | 'success' | 'failed'>('pending')

// 根据支付方式选择对应的 composable
const wechatPay = props.method === 'wechat' ? useWeChatPay() : null
const aliPay = props.method === 'alipay' ? useAliPay() : null

const currentPay = computed(() => props.method === 'wechat' ? wechatPay : aliPay)

const methodIcon = computed(() => {
  return props.method === 'wechat' ? '💚' : '💙'
})

const methodName = computed(() => {
  return props.method === 'wechat' ? '微信支付' : '支付宝'
})

const expiresIn = computed(() => {
  if (!currentPay.value) return null
  
  const paymentUrl = currentPay.value.paymentUrl.value
  if (!paymentUrl) return null
  
  // 假设支付二维码有效期为 15 分钟
  return 15
})

const generateQRCode = async () => {
  if (!qrcodeElement.value || !currentPay.value) return
  
  // 清空之前的内容
  qrcodeElement.value.innerHTML = ''
  
  // 初始化支付
  const result = await currentPay.value.initPayment({
    orderType: props.orderType,
    amount: props.amount,
    resourceId: props.resourceId,
    pointsPackageId: props.pointsPackageId,
    postId: props.postId,
    description: props.description
  })
  
  if (!result) {
    paymentStatus.value = 'failed'
    emit('failed', '创建支付订单失败')
    return
  }
  
  // 使用 qrCode 字段（后端返回的 base64 图片）
  if (result.qrCode) {
    const img = document.createElement('img')
    img.src = result.qrCode
    img.style.width = '200px'
    img.style.height = '200px'
    img.style.borderRadius = '1rem'
    qrcodeElement.value.appendChild(img)
  } else {
    // 降级方案：显示占位符
    const placeholder = document.createElement('div')
    placeholder.style.width = '200px'
    placeholder.style.height = '200px'
    placeholder.style.background = props.method === 'wechat' 
      ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
      : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
    placeholder.style.borderRadius = '1rem'
    placeholder.style.display = 'flex'
    placeholder.style.alignItems = 'center'
    placeholder.style.justifyContent = 'center'
    placeholder.style.color = 'white'
    placeholder.style.fontSize = '0.875rem'
    placeholder.style.textAlign = 'center'
    placeholder.style.padding = '1rem'
    placeholder.textContent = '支付二维码'
    
    qrcodeElement.value.appendChild(placeholder)
  }
  
  // 开始轮询支付状态
  startPolling(result.orderId)
}

const startPolling = (orderId: string) => {
  if (!currentPay.value) return
  
  currentPay.value.startPolling(orderId, (status) => {
    if (status.status === 'PAID') {
      paymentStatus.value = 'success'
      emit('success', orderId)
    } else if (status.status === 'CANCELLED' || status.status === 'EXPIRED') {
      paymentStatus.value = 'failed'
      emit('failed', status.status === 'CANCELLED' ? '支付已取消' : '支付已过期')
    }
  })
}

const handleCancel = async () => {
  if (!currentPay.value || !currentPay.value.orderId.value) return
  
  const success = await currentPay.value.cancelPayment(currentPay.value.orderId.value)
  if (success) {
    emit('cancelled')
  }
}

// 监听支付状态变化
watch(() => paymentStatus.value, (newStatus) => {
  if (newStatus === 'success' || newStatus === 'failed') {
    currentPay.value?.stopPolling()
  }
})

onMounted(() => {
  generateQRCode()
})

onUnmounted(() => {
  currentPay.value?.cleanup()
})

// 暴露取消方法
defineExpose({
  cancel: handleCancel
})
</script>

<style scoped>
.payment-qrcode {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.qrcode-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.payment-method-badge {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 9999px;
}

.payment-method-badge.method-wechat {
  background: #d1fae5;
  color: #065f46;
}

.payment-method-badge.method-alipay {
  background: #dbeafe;
  color: #1e40af;
}

.method-icon {
  font-size: 1.25rem;
}

.method-name {
  font-weight: 600;
  font-size: 0.875rem;
}

.payment-amount {
  font-size: 1.5rem;
  font-weight: 700;
  color: #111827;
}

.qrcode-container {
  position: relative;
  display: flex;
  justify-content: center;
  margin-bottom: 1.5rem;
}

.qrcode-canvas {
  display: flex;
  align-items: center;
  justify-content: center;
}

.qrcode-expired {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 1rem;
  color: #ef4444;
  font-weight: 600;
}

.qrcode-expired svg {
  width: 3rem;
  height: 3rem;
}

.qrcode-tips {
  display: flex;
  gap: 0.75rem;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.75rem;
  margin-bottom: 1rem;
}

.qrcode-tips svg {
  width: 1.25rem;
  height: 1.25rem;
  color: #6b7280;
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.tips-content {
  font-size: 0.875rem;
  color: #6b7280;
}

.tips-content p {
  margin: 0.25rem 0;
}

.payment-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem;
  border-radius: 0.5rem;
  font-weight: 600;
}

.payment-status.pending {
  background: #fef3c7;
  color: #92400e;
}

.payment-status.success {
  background: #d1fae5;
  color: #065f46;
}

.payment-status.failed {
  background: #fee2e2;
  color: #991b1b;
}

.payment-status svg {
  width: 1.5rem;
  height: 1.5rem;
}

.status-spinner {
  width: 1.25rem;
  height: 1.25rem;
  border: 2px solid rgba(146, 64, 14, 0.3);
  border-top-color: #92400e;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

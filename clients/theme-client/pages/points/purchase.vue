<template>
  <div class="purchase-page">
    <div class="page-header">
      <h1 class="page-title">购买积分</h1>
      <p class="page-description">选择适合您的积分套餐</p>
    </div>

    <div class="packages-grid">
      <PointsPackageCard
        v-for="pkg in packages"
        :key="pkg.id"
        :package="pkg"
        :selected="selectedPackage === pkg.id"
        @select="handleSelectPackage"
      />
    </div>

    <div v-if="selectedPackage" class="payment-section">
      <h2 class="section-title">支付方式</h2>
      <div class="payment-methods">
        <button
          v-for="method in paymentMethods"
          :key="method.value"
          class="payment-method"
          :class="{ 'is-selected': selectedPayment === method.value }"
          @click="selectedPayment = method.value"
        >
          <span class="method-icon">{{ method.icon }}</span>
          <span class="method-name">{{ method.label }}</span>
        </button>
      </div>

      <button
        class="purchase-button"
        :disabled="!selectedPackage || !selectedPayment || purchasing"
        @click="handlePurchase"
      >
        <span v-if="purchasing" class="loading-spinner"></span>
        <span v-else>立即支付 ¥{{ selectedPackageData?.price || 0 }}</span>
      </button>
    </div>

    <div class="purchase-tips">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
      </svg>
      <div class="tips-content">
        <p>• 积分购买后立即到账</p>
        <p>• 积分永久有效，不会过期</p>
        <p>• 购买积分后账号永久保留</p>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showPaymentQR" class="modal-overlay" @click="showPaymentQR = false">
          <div class="modal-container" @click.stop>
            <button class="modal-close" @click="showPaymentQR = false">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <PaymentQRCode
              v-if="paymentData"
              :order-id="paymentData.orderId"
              :amount="paymentData.amount"
              :method="paymentData.method"
              order-type="POINTS_PURCHASE"
              :points-package-id="paymentData.pointsPackageId"
            />
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { usePointsPackages } from '~/composables/usePointsPackages'
import { useToast } from '~/composables/useToast'
import PointsPackageCard from '~/components/points/PointsPackageCard.vue'
import PaymentQRCode from '~/components/common/PaymentQRCode.vue'

// 使用 composables
const { packages, loading, buyPointsPackage, purchasing } = usePointsPackages()
const { error: toastError } = useToast()

const selectedPackage = ref<string | null>(null)
const selectedPayment = ref('wechat')
const showPaymentQR = ref(false)

const paymentMethods = [
  { value: 'wechat', label: '微信支付', icon: '💚' },
  { value: 'alipay', label: '支付宝', icon: '💙' }
]

const paymentData = ref<{
  orderId: string
  amount: number
  method: 'wechat' | 'alipay'
  pointsPackageId: string
} | null>(null)

const selectedPackageData = computed(() => {
  return packages.value.find((p: any) => p.id === selectedPackage.value)
})

const handleSelectPackage = (packageId: string) => {
  selectedPackage.value = packageId
}

const handlePurchase = async () => {
  if (!selectedPackage.value || !selectedPayment.value) return
  
  const paymentMethod = selectedPayment.value === 'wechat' ? 'WECHAT_PAY' : 'ALIPAY'
  
  const result = await buyPointsPackage(selectedPackage.value, paymentMethod)
  
  if (result.success && result.order) {
    paymentData.value = {
      orderId: result.order.id,
      amount: result.order.amount,
      method: selectedPayment.value as 'wechat' | 'alipay',
      pointsPackageId: selectedPackage.value
    }
    showPaymentQR.value = true
  } else {
    toastError(result.message || '创建订单失败')
  }
}

// 设置页面标题
useHead({
  title: '购买积分'
})
</script>

<style scoped>
.purchase-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.page-header {
  text-align: center;
  margin-bottom: 3rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin: 0 0 0.5rem 0;
}

.page-description {
  font-size: 1rem;
  color: #6b7280;
  margin: 0;
}

.packages-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.payment-section {
  max-width: 600px;
  margin: 0 auto 2rem;
  background: white;
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 1.5rem 0;
}

.payment-methods {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.payment-method {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1.5rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.75rem;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
}

.payment-method:hover {
  border-color: #667eea;
}

.payment-method.is-selected {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.05);
}

.method-icon {
  font-size: 2.5rem;
}

.method-name {
  font-weight: 600;
  color: #374151;
}

.purchase-button {
  width: 100%;
  padding: 1rem;
  border: none;
  border-radius: 0.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 1.125rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.purchase-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(102, 126, 234, 0.4);
}

.purchase-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-spinner {
  width: 1.5rem;
  height: 1.5rem;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.purchase-tips {
  max-width: 600px;
  margin: 0 auto;
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  background: #dbeafe;
  border-radius: 1rem;
}

.purchase-tips svg {
  width: 1.5rem;
  height: 1.5rem;
  color: #1e40af;
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.tips-content {
  font-size: 0.875rem;
  color: #1e40af;
}

.tips-content p {
  margin: 0.25rem 0;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-container {
  position: relative;
  max-width: 500px;
  width: 100%;
}

.modal-close {
  position: absolute;
  top: -2.5rem;
  right: 0;
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: white;
  border-radius: 50%;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s ease;
}

.modal-close:hover {
  background: #f3f4f6;
}

.modal-close svg {
  width: 1.25rem;
  height: 1.25rem;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="visible" class="modal-overlay" @click.self="handleClose">
        <div class="modal-container">
          <div class="modal-header">
            <h3 class="modal-title">打赏作者</h3>
            <button class="close-button" @click="handleClose">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div class="modal-body">
            <!-- 打赏统计 -->
            <div v-if="stats" class="stats-section">
              <div class="stats-grid">
                <div class="stat-item">
                  <span class="stat-value">¥{{ formatAmount(stats.totalAmount) }}</span>
                  <span class="stat-label">总打赏</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">{{ stats.totalCount }}</span>
                  <span class="stat-label">打赏人数</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">¥{{ stats.averageAmount }}</span>
                  <span class="stat-label">平均金额</span>
                </div>
              </div>
            </div>

            <!-- 金额选择 -->
            <div class="amount-section">
              <label class="section-label">打赏金额</label>
              <div class="amount-options">
                <button
                  v-for="preset in quickAmounts"
                  :key="preset"
                  @click="amount = preset"
                  class="amount-option"
                  :class="{ 'is-selected': amount === preset }"
                >
                  ¥{{ preset }}
                </button>
              </div>
              <div class="custom-amount">
                <input
                  v-model.number="amount"
                  type="number"
                  min="1"
                  max="10000"
                  placeholder="自定义金额"
                  class="amount-input"
                />
                <span class="amount-unit">元</span>
              </div>
            </div>

            <!-- 留言 -->
            <div class="message-section">
              <label class="section-label">留言（可选）</label>
              <textarea
                v-model="message"
                placeholder="说点什么吧..."
                maxlength="200"
                class="message-input"
              ></textarea>
              <div class="message-counter">{{ message.length }}/200</div>
            </div>

            <!-- 选项 -->
            <div class="options-section">
              <label class="checkbox-label">
                <input
                  v-model="isAnonymous"
                  type="checkbox"
                  class="checkbox-input"
                />
                <span class="checkbox-text">匿名打赏</span>
              </label>
            </div>

            <!-- 支付方式 -->
            <div class="payment-section">
              <label class="section-label">支付方式</label>
              <div class="payment-methods">
                <button
                  @click="paymentMethod = 'WECHAT_PAY'"
                  class="payment-method"
                  :class="{ 'is-selected': paymentMethod === 'WECHAT_PAY' }"
                >
                  <div class="payment-icon wechat">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8.5 12.5c0 .83-.67 1.5-1.5 1.5s-1.5-.67-1.5-1.5.67-1.5 1.5-1.5 1.5.67 1.5 1.5zm9-1.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5z"/>
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-4-4h3V9h2v4h3l-4 4z"/>
                    </svg>
                  </div>
                  <span>微信支付</span>
                </button>
                <button
                  @click="paymentMethod = 'ALIPAY'"
                  class="payment-method"
                  :class="{ 'is-selected': paymentMethod === 'ALIPAY' }"
                >
                  <div class="payment-icon alipay">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 13.5c0 .83-.67 1.5-1.5 1.5h-11c-.83 0-1.5-.67-1.5-1.5v-7c0-.83.67-1.5 1.5-1.5h11c.83 0 1.5.67 1.5 1.5v7z"/>
                    </svg>
                  </div>
                  <span>支付宝</span>
                </button>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="cancel-button" @click="handleClose">
              取消
            </button>
            <button
              class="donate-button"
              :disabled="!amount || amount < 1 || loading"
              @click="handleDonate"
            >
              <span v-if="loading" class="loading-spinner"></span>
              <span v-else>打赏 ¥{{ amount || 0 }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useDonations } from '~/composables/useDonations'

interface Props {
  visible: boolean
  postId: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
  success: [order: any]
}>()

const { 
  createDonation, 
  getDonationStats,
  quickAmounts, 
  formatAmount,
  loading 
} = useDonations()

// 获取打赏统计
const { stats } = getDonationStats(props.postId)

const amount = ref(10)
const message = ref('')
const paymentMethod = ref<'WECHAT_PAY' | 'ALIPAY'>('WECHAT_PAY')
const isAnonymous = ref(false)

const handleClose = () => {
  if (loading.value) return
  emit('close')
}

const handleDonate = async () => {
  if (!amount.value || amount.value < 1) {
    return
  }

  const order = await createDonation(
    props.postId,
    amount.value,
    message.value,
    paymentMethod.value,
    isAnonymous.value
  )

  if (order) {
    emit('success', order)
    emit('close')
  }
}

// 重置表单
const resetForm = () => {
  amount.value = 10
  message.value = ''
  paymentMethod.value = 'WECHAT_PAY'
  isAnonymous.value = false
}

// 监听弹窗关闭，重置表单
watch(() => props.visible, (visible) => {
  if (!visible) {
    resetForm()
  }
})
</script>

<style scoped>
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
  background: white;
  border-radius: 1rem;
  width: 100%;
  max-width: 500px;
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
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.stats-section {
  padding: 1rem;
  background: linear-gradient(135deg, rgba(251, 191, 36, 0.1) 0%, rgba(245, 158, 11, 0.1) 100%);
  border-radius: 0.75rem;
  border: 1px solid rgba(251, 191, 36, 0.2);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #f59e0b;
}

.stat-label {
  font-size: 0.75rem;
  color: #6b7280;
}

.section-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.75rem;
}

.amount-options {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.amount-option {
  padding: 0.75rem 0.5rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  background: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: center;
}

.amount-option:hover {
  border-color: #fbbf24;
}

.amount-option.is-selected {
  border-color: #fbbf24;
  background: #fef3c7;
  color: #92400e;
}

.custom-amount {
  position: relative;
  display: flex;
  align-items: center;
}

.amount-input {
  flex: 1;
  padding: 0.75rem 2.5rem 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
}

.amount-input:focus {
  outline: none;
  border-color: #fbbf24;
}

.amount-unit {
  position: absolute;
  right: 1rem;
  color: #6b7280;
  font-weight: 600;
  pointer-events: none;
}

.message-input {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  resize: vertical;
  min-height: 80px;
  font-family: inherit;
}

.message-input:focus {
  outline: none;
  border-color: #fbbf24;
}

.message-counter {
  text-align: right;
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.875rem;
  color: #6b7280;
}

.checkbox-input {
  width: 1rem;
  height: 1rem;
  border: 2px solid #d1d5db;
  border-radius: 0.25rem;
  cursor: pointer;
  accent-color: #fbbf24;
}

.checkbox-text {
  user-select: none;
}

.payment-methods {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
}

.payment-method {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
}

.payment-method:hover {
  border-color: #fbbf24;
}

.payment-method.is-selected {
  border-color: #fbbf24;
  background: #fef3c7;
}

.payment-icon {
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.payment-icon.wechat {
  background: #10b981;
  color: white;
}

.payment-icon.alipay {
  background: #3b82f6;
  color: white;
}

.payment-icon svg {
  width: 1.25rem;
  height: 1.25rem;
}

.modal-footer {
  display: flex;
  gap: 0.75rem;
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.cancel-button,
.donate-button {
  flex: 1;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.cancel-button {
  border: 2px solid #e5e7eb;
  background: white;
  color: #374151;
}

.cancel-button:hover {
  background: #f3f4f6;
}

.donate-button {
  border: none;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  color: white;
}

.donate-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(251, 191, 36, 0.4);
}

.donate-button:disabled {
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
  to { transform: rotate(360deg); }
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
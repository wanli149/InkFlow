<template>
  <button
    @click="openModal"
    class="donation-button"
    :class="sizeClass"
    :disabled="!props.enabled"
    :title="props.enabled ? '打赏作者' : '打赏功能未启用'"
  >
    <svg class="donation-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="currentColor"/>
    </svg>
    <span>打赏</span>
  </button>

  <!-- 打赏弹窗 -->
  <Teleport to="body">
    <div v-if="showModal" class="donation-modal-overlay" @click="closeModal">
      <div class="donation-modal" @click.stop>
        <div class="modal-header">
          <h3>打赏作者</h3>
          <button @click="closeModal" class="close-button">×</button>
        </div>

        <div class="modal-body">
          <div class="amount-section">
            <label>打赏金额</label>
            <div class="amount-options">
              <button
                v-for="preset in quickAmounts"
                :key="preset"
                @click="amount = preset"
                class="amount-option"
                :class="{ active: amount === preset }"
              >
                ¥{{ preset }}
              </button>
            </div>
            <input
              v-model.number="amount"
              type="number"
              min="1"
              max="10000"
              placeholder="自定义金额"
              class="amount-input"
            />
          </div>

          <div class="message-section">
            <label>留言（可选）</label>
            <textarea
              v-model="message"
              placeholder="说点什么吧..."
              maxlength="200"
              class="message-input"
            ></textarea>
            <div class="anonymous-option">
              <label class="checkbox-label">
                <input
                  v-model="isAnonymous"
                  type="checkbox"
                  class="checkbox-input"
                />
                <span class="checkbox-text">匿名打赏</span>
              </label>
            </div>
          </div>

          <div class="payment-section">
            <label>支付方式</label>
            <div class="payment-methods">
              <button
                @click="paymentMethod = 'WECHAT_PAY'"
                class="payment-method"
                :class="{ active: paymentMethod === 'WECHAT_PAY' }"
              >
                <span class="payment-icon">💚</span>
                <span>微信支付</span>
              </button>
              <button
                @click="paymentMethod = 'ALIPAY'"
                class="payment-method"
                :class="{ active: paymentMethod === 'ALIPAY' }"
              >
                <span class="payment-icon">💙</span>
                <span>支付宝</span>
              </button>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="closeModal" class="cancel-button">取消</button>
          <button
            @click="handleDonate"
            :disabled="!amount || amount < 1 || loading"
            class="donate-button"
          >
            {{ loading ? '处理中...' : `打赏 ¥${amount || 0}` }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useDonations } from '~/composables/useDonations'

interface Props {
  postId: string
  enabled?: boolean
  size?: 'small' | 'medium' | 'large'
}

const props = withDefaults(defineProps<Props>(), {
  enabled: true,
  size: 'medium'
})

const emit = defineEmits<{
  success: [order: any]
}>()

const { isAuthenticated } = useAuth()
const { createDonation, quickAmounts, loading } = useDonations()

const showModal = ref(false)
const amount = ref(10)
const message = ref('')
const paymentMethod = ref<'WECHAT_PAY' | 'ALIPAY'>('WECHAT_PAY')
const isAnonymous = ref(false)

// 按钮尺寸样式
const sizeClass = computed(() => `donation-button--${props.size}`)

const openModal = () => {
  if (!isAuthenticated.value) {
    // 触发登录弹窗
    window.dispatchEvent(new CustomEvent('open-login-modal'))
    return
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  amount.value = 10
  message.value = ''
  paymentMethod.value = 'WECHAT_PAY'
  isAnonymous.value = false
}

const handleDonate = async () => {
  if (!amount.value || amount.value < 1) {
    alert('请输入有效的打赏金额')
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
    closeModal()
    emit('success', order)
    
    // 如果有支付链接，打开支付页面
    if (order.paymentUrl) {
      window.open(order.paymentUrl, '_blank')
    }
  }
}
</script>

<style scoped lang="scss">
.donation-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: 2px solid #fbbf24;
  border-radius: 0.5rem;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  color: white;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(251, 191, 36, 0.4);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  &--small {
    padding: 0.375rem 0.75rem;
    font-size: 0.875rem;
    
    .donation-icon {
      width: 16px;
      height: 16px;
    }
  }
  
  &--medium {
    padding: 0.5rem 1rem;
    font-size: 0.9375rem;
    
    .donation-icon {
      width: 20px;
      height: 20px;
    }
  }
  
  &--large {
    padding: 0.75rem 1.5rem;
    font-size: 1.125rem;
    
    .donation-icon {
      width: 24px;
      height: 24px;
    }
  }
}

.donation-icon {
  width: 20px;
  height: 20px;
}

.donation-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.donation-modal {
  background: white;
  border-radius: 12px;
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
  
  h3 {
    font-size: 1.25rem;
    font-weight: 600;
    margin: 0;
  }
}

.close-button {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: none;
  font-size: 1.5rem;
  color: #6b7280;
  cursor: pointer;
  border-radius: 4px;
  
  &:hover {
    background: #f3f4f6;
  }
}

.modal-body {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.amount-section,
.message-section,
.payment-section {
  label {
    display: block;
    font-size: 0.875rem;
    font-weight: 500;
    color: #374151;
    margin-bottom: 0.75rem;
  }
}

.amount-options {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.amount-option {
  padding: 0.75rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    border-color: #fbbf24;
  }
  
  &.active {
    border-color: #fbbf24;
    background: #fef3c7;
    color: #92400e;
  }
}

.amount-input {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #fbbf24;
  }
}

.message-input {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 0.9375rem;
  resize: vertical;
  min-height: 80px;
  font-family: inherit;
  
  &:focus {
    outline: none;
    border-color: #fbbf24;
  }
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
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    border-color: #fbbf24;
  }
  
  &.active {
    border-color: #fbbf24;
    background: #fef3c7;
  }
}

.payment-icon {
  font-size: 2rem;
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
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-button {
  border: 2px solid #e5e7eb;
  background: white;
  color: #374151;
  
  &:hover {
    background: #f3f4f6;
  }
}

.donate-button {
  border: none;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  color: white;
  
  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(251, 191, 36, 0.4);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.anonymous-option {
  margin-top: 0.75rem;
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
  
  &:checked {
    background: #fbbf24;
    border-color: #fbbf24;
  }
}

.checkbox-text {
  user-select: none;
}
</style>

<template>
  <div
    class="package-card"
    :class="{ 'is-selected': selected, 'is-popular': isPopular }"
    @click="handleSelect"
  >
    <div v-if="isPopular" class="popular-badge">
      🔥 热门
    </div>

    <div class="package-header">
      <h3 class="package-name">{{ package.name }}</h3>
      <div class="package-price">
        <span class="currency">¥</span>
        <span class="amount">{{ package.price }}</span>
      </div>
    </div>

    <div class="package-content">
      <div class="points-info">
        <div class="main-points">
          <span class="points-value">{{ package.points }}</span>
          <span class="points-label">积分</span>
        </div>
        <div v-if="package.bonus > 0" class="bonus-points">
          <span class="bonus-label">额外赠送</span>
          <span class="bonus-value">+{{ package.bonus }}</span>
        </div>
      </div>

      <div v-if="package.description" class="package-description">
        {{ package.description }}
      </div>

      <div class="package-value">
        <span class="value-label">性价比</span>
        <span class="value-amount">{{ pricePerPoint }} 元/分</span>
      </div>
    </div>

    <div class="package-footer">
      <button class="select-button" :class="{ 'is-selected': selected }">
        {{ selected ? '已选择' : '选择套餐' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface PointsPackage {
  id: string
  name: string
  points: number
  price: number
  bonus: number
  description?: string
  isActive: boolean
  sortOrder: number
}

interface Props {
  package: PointsPackage
  selected?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  selected: false
})

const emit = defineEmits<{
  select: [packageId: string]
}>()

const pricePerPoint = computed(() => {
  const totalPoints = props.package.points + props.package.bonus
  const perPoint = props.package.price / totalPoints
  return perPoint.toFixed(2)
})

// 判断是否为热门套餐（可以根据业务逻辑调整）
const isPopular = computed(() => {
  // 这里可以根据 sortOrder 或其他字段判断
  return props.package.sortOrder === 1 || props.package.name.includes('热门')
})

const handleSelect = () => {
  emit('select', props.package.id)
}
</script>

<style scoped>
.package-card {
  position: relative;
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 1rem;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.package-card:hover {
  border-color: #667eea;
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(102, 126, 234, 0.2);
}

.package-card.is-selected {
  border-color: #667eea;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
}

.package-card.is-popular {
  border-color: #f59e0b;
}

.popular-badge {
  position: absolute;
  top: -0.75rem;
  right: 1rem;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.package-header {
  margin-bottom: 1.5rem;
}

.package-name {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.5rem 0;
}

.package-price {
  display: flex;
  align-items: baseline;
  gap: 0.25rem;
}

.currency {
  font-size: 1.25rem;
  color: #6b7280;
}

.amount {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
}

.package-content {
  margin-bottom: 1.5rem;
}

.points-info {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 0.75rem;
  padding: 1rem;
  color: white;
  margin-bottom: 1rem;
}

.main-points {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.points-value {
  font-size: 2rem;
  font-weight: 700;
}

.points-label {
  font-size: 1rem;
  opacity: 0.9;
}

.bonus-points {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.bonus-label {
  font-size: 0.875rem;
  opacity: 0.9;
}

.bonus-value {
  font-size: 1.25rem;
  font-weight: 600;
}

.package-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 1rem;
  line-height: 1.5;
}

.package-value {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 0.5rem;
}

.value-label {
  font-size: 0.875rem;
  color: #6b7280;
}

.value-amount {
  font-size: 0.875rem;
  font-weight: 600;
  color: #10b981;
}

.package-footer {
  margin-top: 1.5rem;
}

.select-button {
  width: 100%;
  padding: 0.75rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.select-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.select-button.is-selected {
  background: #10b981;
}
</style>

<template>
  <div class="search-bar">
    <form @submit.prevent="handleSubmit" class="search-form">
      <div class="search-input-wrapper">
        <input
          ref="inputRef"
          v-model="localQuery"
          type="search"
          class="search-input"
          placeholder="搜索文章..."
          :autofocus="autofocus"
          @input="handleInput"
        />
        <button
          v-if="localQuery"
          type="button"
          class="clear-button"
          @click="handleClear"
          aria-label="清除"
        >
          ×
        </button>
      </div>
      <button type="submit" class="search-button">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke-width="2"
          stroke="currentColor"
          class="search-icon"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
          />
        </svg>
        <span class="search-text">搜索</span>
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

interface Props {
  modelValue?: string;
  autofocus?: boolean;
  placeholder?: string;
}

interface Emits {
  (e: 'update:modelValue', value: string): void;
  (e: 'search', query: string): void;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  autofocus: false,
  placeholder: '搜索文章...',
});

const emit = defineEmits<Emits>();

const localQuery = ref(props.modelValue);
const inputRef = ref<HTMLInputElement | null>(null);

// 监听外部值变化
watch(() => props.modelValue, (newValue) => {
  localQuery.value = newValue;
});

// 处理输入
const handleInput = () => {
  emit('update:modelValue', localQuery.value);
};

// 处理提交
const handleSubmit = () => {
  if (localQuery.value.trim()) {
    emit('search', localQuery.value.trim());
  }
};

// 清除输入
const handleClear = () => {
  localQuery.value = '';
  emit('update:modelValue', '');
  inputRef.value?.focus();
};

// 暴露方法供父组件调用
defineExpose({
  focus: () => inputRef.value?.focus(),
  clear: handleClear,
});
</script>

<style scoped lang="scss">
.search-bar {
  width: 100%;
}

.search-form {
  display: flex;
  gap: 0.5rem;
  width: 100%;
}

.search-input-wrapper {
  position: relative;
  flex: 1;
}

.search-input {
  width: 100%;
  padding: 0.75rem 2.5rem 0.75rem 1rem;
  font-size: 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  outline: none;
  transition: border-color 0.2s;

  &:focus {
    border-color: var(--accent-color, #3A5F5B);
  }

  &::placeholder {
    color: #9ca3af;
  }

  // 移除 Safari 的搜索框样式
  &::-webkit-search-decoration,
  &::-webkit-search-cancel-button,
  &::-webkit-search-results-button,
  &::-webkit-search-results-decoration {
    display: none;
  }
}

.clear-button {
  position: absolute;
  right: 0.5rem;
  top: 50%;
  transform: translateY(-50%);
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e5e7eb;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 1.25rem;
  line-height: 1;
  color: #6b7280;
  transition: background-color 0.2s;

  &:hover {
    background: #d1d5db;
  }
}

.search-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: var(--accent-color, #3A5F5B);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s, transform 0.1s;
  white-space: nowrap;

  &:hover {
    background: var(--accent-color-dark, #2d4a47);
  }

  &:active {
    transform: scale(0.98);
  }
}

.search-icon {
  width: 1.25rem;
  height: 1.25rem;
}

.search-text {
  @media (max-width: 640px) {
    display: none;
  }
}

@media (max-width: 640px) {
  .search-button {
    padding: 0.75rem;
  }
}
</style>

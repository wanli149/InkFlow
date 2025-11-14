<template>
  <div class="module-ad">
    <div v-if="loading" class="loading-state">
      <p>加载广告...</p>
    </div>
    
    <div v-else-if="error" class="error-state">
      <p>广告加载失败</p>
    </div>
    
    <div v-else-if="adSlot" class="ad-content" v-html="sanitizedAdCode"></div>
    
    <div v-else class="empty-state">
      <p>暂无广告</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';
import DOMPurify from 'isomorphic-dompurify';

interface Props {
  settings: {
    slotId: string;
  };
}

const props = defineProps<Props>();

const GET_AD_SLOT = gql`
  query GetAdSlot($slotId: String!) {
    adSlot(slotId: $slotId) {
      id
      slotId
      name
      adCode
      isActive
    }
  }
`;

const { result, loading, error } = useQuery(GET_AD_SLOT, {
  slotId: props.settings.slotId,
});

const adSlot = computed(() => result.value?.adSlot);

const sanitizedAdCode = computed(() => {
  if (!adSlot.value?.adCode) return '';
  
  // 使用 DOMPurify 清理 HTML，防止 XSS 攻击
  return DOMPurify.sanitize(adSlot.value.adCode, {
    ALLOWED_TAGS: ['div', 'span', 'a', 'img', 'script', 'iframe'],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'class', 'id', 'style', 'target', 'rel'],
  });
});
</script>

<style scoped lang="scss">
.module-ad {
  margin-bottom: 2rem;
  min-height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-state,
.error-state,
.empty-state {
  text-align: center;
  padding: 2rem 1rem;
  color: #999;
  font-size: 0.875rem;
}

.error-state {
  color: #dc2626;
}

.ad-content {
  width: 100%;
  
  :deep(img) {
    max-width: 100%;
    height: auto;
  }
  
  :deep(iframe) {
    max-width: 100%;
  }
}
</style>

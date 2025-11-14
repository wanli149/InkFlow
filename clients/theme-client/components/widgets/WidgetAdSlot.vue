<template>
  <div class="widget widget-ad-slot">
    <div v-if="loading" class="widget-loading">
      <p>加载中...</p>
    </div>
    
    <div v-else-if="error" class="widget-error">
      <p>加载失败</p>
    </div>
    
    <div v-else-if="adSlot && adSlot.isActive" class="ad-content" v-html="sanitizedAdCode"></div>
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
  
  return DOMPurify.sanitize(adSlot.value.adCode, {
    ALLOWED_TAGS: ['div', 'span', 'a', 'img', 'script', 'iframe'],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'class', 'id', 'style', 'target', 'rel'],
  });
});
</script>

<style scoped lang="scss">
.widget-ad-slot {
  // Widget 基础样式继承
  padding: 0;
  overflow: hidden;
}

.widget-loading,
.widget-error {
  text-align: center;
  padding: 1rem;
  color: #999;
  font-size: 0.875rem;
}

.ad-content {
  :deep(img) {
    max-width: 100%;
    height: auto;
    display: block;
  }
  
  :deep(iframe) {
    max-width: 100%;
  }
}
</style>

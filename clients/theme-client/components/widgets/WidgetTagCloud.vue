<template>
  <div class="widget-tag-cloud">
    <h3 class="widget-title">{{ title }}</h3>

    <div v-if="loading" class="loading">
      <p>加载中...</p>
    </div>

    <div v-else-if="error" class="error">
      <p>加载失败</p>
    </div>

    <div v-else-if="tags && tags.length > 0" class="tag-cloud">
      <NuxtLink
        v-for="(tag, index) in tags"
        :key="tag.id"
        :to="`/tag/${tag.slug}`"
        class="tag-item"
        :class="{ [`color-scheme-${colorScheme}`]: true }"
        :style="{
          fontSize: getTagSize(tag.postCount),
          '--tag-color': getTagColor(index, tag.postCount),
        }"
      >
        #{{ tag.name }}
      </NuxtLink>
    </div>

    <div v-else class="empty-state">
      <p>暂无标签</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

interface Props {
  title?: string;
  maxTags?: number;
  minTags?: number;
  sortBy?: 'hot' | 'name' | 'random';
  colorScheme?: 'default' | 'gradient' | 'rainbow';
  excludeTags?: string[];
}

const props = withDefaults(defineProps<Props>(), {
  title: '标签云',
  maxTags: 30,
  minTags: 1,
  sortBy: 'hot',
  colorScheme: 'default',
  excludeTags: () => [],
});

// GraphQL 查询
const TAGS_QUERY = gql`
  query TagsWithCount {
    tags {
      id
      name
      slug
      postCount
    }
  }
`;

const { result, loading, error } = useQuery(TAGS_QUERY);

const tags = computed(() => {
  let allTags = result.value?.tags || [];
  
  // 过滤排除的标签
  if (props.excludeTags && props.excludeTags.length > 0) {
    allTags = allTags.filter((tag: any) => !props.excludeTags.includes(tag.slug));
  }
  
  // 过滤最小标签数
  allTags = allTags.filter((tag: any) => (tag.postCount || 0) >= props.minTags);
  
  // 排序
  if (props.sortBy === 'name') {
    allTags = [...allTags].sort((a: any, b: any) => a.name.localeCompare(b.name, 'zh-CN'));
  } else if (props.sortBy === 'random') {
    allTags = [...allTags].sort(() => Math.random() - 0.5);
  } else {
    // 默认按热度排序
    allTags = [...allTags].sort((a: any, b: any) => (b.postCount || 0) - (a.postCount || 0));
  }
  
  // 限制数量
  return allTags.slice(0, props.maxTags);
});

// 计算标签大小（基于文章数量）
const getTagSize = (postCount: number) => {
  if (!postCount) return '0.875rem';
  
  const maxCount = Math.max(...tags.value.map((t: any) => t.postCount || 0));
  const minCount = Math.min(...tags.value.map((t: any) => t.postCount || 0));
  
  // 归一化到 0.75rem - 1.5rem 范围
  const minSize = 0.75;
  const maxSize = 1.5;
  
  if (maxCount === minCount) {
    return `${(minSize + maxSize) / 2}rem`;
  }
  
  const normalized = (postCount - minCount) / (maxCount - minCount);
  const size = minSize + normalized * (maxSize - minSize);
  
  return `${size}rem`;
};

// 计算标签颜色（基于配色方案）
const getTagColor = (index: number, postCount: number) => {
  if (props.colorScheme === 'gradient') {
    const maxCount = Math.max(...tags.value.map((t: any) => t.postCount || 0));
    const minCount = Math.min(...tags.value.map((t: any) => t.postCount || 0));
    const normalized = maxCount === minCount ? 0.5 : (postCount - minCount) / (maxCount - minCount);
    
    // 从浅色到深色的渐变
    const hue = 160; // 青绿色
    const saturation = 30 + normalized * 40; // 30% - 70%
    const lightness = 70 - normalized * 30; // 70% - 40%
    
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  } else if (props.colorScheme === 'rainbow') {
    // 彩虹色
    const hue = (index * 137.5) % 360; // 黄金角度分布
    return `hsl(${hue}, 60%, 55%)`;
  }
  
  return 'var(--puyu-accent-color)';
};
</script>

<style scoped lang="scss">
.widget-tag-cloud {
  padding: 1.5rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.widget-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid #eee;
}

.loading,
.error,
.empty-state {
  text-align: center;
  padding: 2rem 1rem;
  color: #999;
  font-size: 0.875rem;
}

.error {
  color: #dc2626;
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
}

.tag-item {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  text-decoration: none;
  border-radius: 4px;
  transition: all 0.2s;
  line-height: 1.6;
  
  &.color-scheme-default {
    color: var(--puyu-accent-color);
    
    &:hover {
      background: var(--puyu-accent-color);
      color: white;
      transform: scale(1.1);
    }
  }
  
  &.color-scheme-gradient,
  &.color-scheme-rainbow {
    color: var(--tag-color);
    
    &:hover {
      background: var(--tag-color);
      color: white;
      transform: scale(1.1);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    }
  }
}
</style>

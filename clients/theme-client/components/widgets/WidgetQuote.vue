<template>
  <div class="widget widget-quote">
    <h3 v-if="settings.title" class="widget-title">{{ settings.title }}</h3>

    <div class="quote-container">
      <svg class="quote-icon" fill="currentColor" viewBox="0 0 24 24">
        <path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z" />
      </svg>

      <blockquote class="quote-text">
        {{ currentQuote.text }}
      </blockquote>

      <div class="quote-footer">
        <cite class="quote-author">— {{ currentQuote.author }}</cite>
        <button
          v-if="settings.allowRefresh"
          @click="refreshQuote"
          class="refresh-button"
          title="换一句"
        >
          <svg class="refresh-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      <button v-if="settings.allowShare" @click="shareQuote" class="share-button">
        <svg class="share-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
        </svg>
        分享
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Quote {
  text: string;
  author: string;
  category?: string;
}

interface Props {
  settings: {
    title?: string;
    quotes?: Quote[];
    updateInterval?: 'daily' | 'hourly' | 'manual';
    allowRefresh?: boolean;
    allowShare?: boolean;
  };
}

const props = defineProps<Props>();

const defaultQuotes: Quote[] = [
  { text: '生活不是等待暴风雨过去，而是学会在雨中跳舞。', author: '佚名' },
  { text: '成功不是终点，失败也不是终结，唯有勇气才是永恒。', author: '温斯顿·丘吉尔' },
  { text: '你的时间有限，不要浪费在重复他人的生活上。', author: '史蒂夫·乔布斯' },
  { text: '世界上只有一种真正的英雄主义，那就是认清生活的真相后依然热爱它。', author: '罗曼·罗兰' },
  { text: '不要问国家能为你做什么，要问你能为国家做什么。', author: '约翰·肯尼迪' },
  { text: '教育的目的不是填满一桶水，而是点燃一把火。', author: '威廉·叶芝' },
  { text: '我们的生命是三月的天气，可以在一小时内又狂暴又平静。', author: '爱默生' },
  { text: '读书不是为了雄辩和驳斥，也不是为了轻信和盲从，而是为了思考和权衡。', author: '培根' },
];

const quotes = computed(() => props.settings.quotes || defaultQuotes);
const currentQuoteIndex = ref(0);

const currentQuote = computed(() => quotes.value[currentQuoteIndex.value]);

const refreshQuote = () => {
  currentQuoteIndex.value = (currentQuoteIndex.value + 1) % quotes.value.length;
};

const shareQuote = () => {
  const text = `${currentQuote.value.text} — ${currentQuote.value.author}`;
  if (navigator.share) {
    navigator.share({
      title: '每日一句',
      text: text,
    });
  } else {
    // 复制到剪贴板
    navigator.clipboard.writeText(text);
    alert('已复制到剪贴板');
  }
};

// 根据更新间隔自动切换
onMounted(() => {
  const updateInterval = props.settings.updateInterval || 'daily';

  if (updateInterval === 'daily') {
    // 每天更新一次
    const today = new Date().toDateString();
    const savedDate = localStorage.getItem('quote-date');
    const savedIndex = localStorage.getItem('quote-index');

    if (savedDate === today && savedIndex) {
      currentQuoteIndex.value = parseInt(savedIndex);
    } else {
      currentQuoteIndex.value = Math.floor(Math.random() * quotes.value.length);
      localStorage.setItem('quote-date', today);
      localStorage.setItem('quote-index', currentQuoteIndex.value.toString());
    }
  } else if (updateInterval === 'hourly') {
    // 每小时更新一次
    const currentHour = new Date().getHours();
    currentQuoteIndex.value = currentHour % quotes.value.length;
  } else {
    // 手动模式，随机选择一个
    currentQuoteIndex.value = Math.floor(Math.random() * quotes.value.length);
  }
});
</script>

<style scoped lang="scss">
.widget-quote {
  // Widget 基础样式继承
}

.quote-container {
  position: relative;
  padding: 1.5rem;
  background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
  border-left: 4px solid var(--puyu-accent-color);
  border-radius: 8px;
}

.quote-icon {
  position: absolute;
  top: 1rem;
  left: 1rem;
  width: 2rem;
  height: 2rem;
  color: var(--puyu-accent-color);
  opacity: 0.3;
}

.quote-text {
  font-size: 1rem;
  line-height: 1.8;
  color: var(--puyu-heading-text);
  font-style: italic;
  margin: 0 0 1rem 0;
  padding-left: 2.5rem;
  quotes: '"' '"' ''' ''';

  &::before {
    content: open-quote;
  }

  &::after {
    content: close-quote;
  }
}

.quote-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-left: 2.5rem;
}

.quote-author {
  font-size: 0.875rem;
  color: #666;
  font-style: normal;
}

.refresh-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 50%;
  cursor: pointer;
  transition: all var(--puyu-transition-speed) ease;

  .refresh-icon {
    width: 1rem;
    height: 1rem;
    color: #666;
  }

  &:hover {
    border-color: var(--puyu-accent-color);
    transform: rotate(180deg);

    .refresh-icon {
      color: var(--puyu-accent-color);
    }
  }
}

.share-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 0.875rem;
  color: #666;
  cursor: pointer;
  transition: all var(--puyu-transition-speed) ease;

  .share-icon {
    width: 1rem;
    height: 1rem;
  }

  &:hover {
    border-color: var(--puyu-accent-color);
    color: var(--puyu-accent-color);
    background: rgba(58, 95, 91, 0.05);
  }
}
</style>

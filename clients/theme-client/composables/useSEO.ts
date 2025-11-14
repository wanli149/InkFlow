import { useHead } from '#app';
import { computed } from 'vue';

export interface SEOConfig {
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'profile';
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

export function useSEO(config: SEOConfig) {
  const runtimeConfig = useRuntimeConfig();
  const siteUrl = runtimeConfig.public.siteUrl || 'http://localhost:3000';
  const siteName = runtimeConfig.public.appName || 'InkFlow';

  const fullTitle = computed(() => {
    return config.title ? `${config.title} - ${siteName}` : siteName;
  });

  const fullUrl = computed(() => {
    return config.url ? `${siteUrl}${config.url}` : siteUrl;
  });

  const ogImage = computed(() => {
    return config.image || `${siteUrl}/og-image.jpg`;
  });

  useHead({
    title: fullTitle.value,
    meta: [
      // 基础 Meta
      { name: 'description', content: config.description || '' },
      { name: 'keywords', content: config.keywords?.join(', ') || '' },
      
      // Open Graph
      { property: 'og:title', content: fullTitle.value },
      { property: 'og:description', content: config.description || '' },
      { property: 'og:type', content: config.type || 'website' },
      { property: 'og:url', content: fullUrl.value },
      { property: 'og:image', content: ogImage.value },
      { property: 'og:site_name', content: siteName },
      
      // Twitter Card
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: fullTitle.value },
      { name: 'twitter:description', content: config.description || '' },
      { name: 'twitter:image', content: ogImage.value },
      
      // Article Meta (如果是文章)
      ...(config.type === 'article' && config.author ? [
        { property: 'article:author', content: config.author },
      ] : []),
      ...(config.type === 'article' && config.publishedTime ? [
        { property: 'article:published_time', content: config.publishedTime },
      ] : []),
      ...(config.type === 'article' && config.modifiedTime ? [
        { property: 'article:modified_time', content: config.modifiedTime },
      ] : []),
    ],
    link: [
      { rel: 'canonical', href: fullUrl.value },
    ],
  });

  // 生成 JSON-LD 结构化数据
  const generateJSONLD = () => {
    const baseSchema = {
      '@context': 'https://schema.org',
      '@type': config.type === 'article' ? 'Article' : 'WebPage',
      name: fullTitle.value,
      description: config.description || '',
      url: fullUrl.value,
      image: ogImage.value,
    };

    if (config.type === 'article') {
      return {
        ...baseSchema,
        '@type': 'Article',
        headline: config.title,
        author: config.author ? {
          '@type': 'Person',
          name: config.author,
        } : undefined,
        datePublished: config.publishedTime,
        dateModified: config.modifiedTime,
      };
    }

    return baseSchema;
  };

  return {
    fullTitle,
    fullUrl,
    ogImage,
    generateJSONLD,
  };
}

// 为文章生成结构化数据
export function useArticleSEO(article: {
  title: string;
  excerpt?: string;
  featuredImage?: string;
  author?: { username: string };
  publishedAt?: string;
  updatedAt?: string;
  slug: string;
}) {
  return useSEO({
    title: article.title,
    description: article.excerpt,
    image: article.featuredImage,
    url: `/posts/${article.slug}`,
    type: 'article',
    author: article.author?.username,
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
  });
}

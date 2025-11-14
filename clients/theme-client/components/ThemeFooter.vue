<template>
  <footer class="puyu-footer" :class="`layout-${footerLayout}`" :style="footerStyle">
    <div class="puyu-container">
      <div class="footer-content" :class="`padding-${footerPadding}`">
        <!-- 社交媒体链接 -->
        <ClientOnly>
          <div v-if="shouldShowSocialMedia" class="footer-social">
            <a v-if="socialMedia.facebook" :href="socialMedia.facebook" target="_blank" rel="noopener noreferrer" class="social-link" title="Facebook">
              <svg class="social-icon" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            </a>
            <a v-if="socialMedia.twitter" :href="socialMedia.twitter" target="_blank" rel="noopener noreferrer" class="social-link" title="Twitter / X">
              <svg class="social-icon" fill="currentColor" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/></svg>
            </a>
            <a v-if="socialMedia.github" :href="socialMedia.github" target="_blank" rel="noopener noreferrer" class="social-link" title="GitHub">
              <svg class="social-icon" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
            </a>
            <a v-if="socialMedia.instagram" :href="socialMedia.instagram" target="_blank" rel="noopener noreferrer" class="social-link" title="Instagram">
              <svg class="social-icon" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
            </a>
            <a v-if="socialMedia.linkedin" :href="socialMedia.linkedin" target="_blank" rel="noopener noreferrer" class="social-link" title="LinkedIn">
              <svg class="social-icon" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
            </a>
            <a v-if="socialMedia.youtube" :href="socialMedia.youtube" target="_blank" rel="noopener noreferrer" class="social-link" title="YouTube">
              <svg class="social-icon" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
            </a>
          </div>
        </ClientOnly>

        <!-- 动态页脚列 -->
        <div v-if="visibleFooterColumns.length > 0" class="footer-columns">
          <div 
            v-for="column in visibleFooterColumns" 
            :key="column.id" 
            class="footer-column"
            :class="`width-${column.width || 'auto'}`"
          >
            <h3 class="column-title">{{ column.title }}</h3>
            
            <!-- 普通链接列 -->
            <div v-if="column.type === 'links' && column.links" class="column-links">
              <template v-for="link in column.links" :key="link.id">
                <a 
                  v-if="link.visible !== false && link.target === '_blank'"
                  :href="link.url" 
                  :target="link.target"
                  rel="noopener noreferrer"
                  class="footer-link"
                >
                  {{ link.label }}
                </a>
                <NuxtLink 
                  v-else-if="link.visible !== false"
                  :to="link.url" 
                  class="footer-link"
                >
                  {{ link.label }}
                </NuxtLink>
              </template>
            </div>
            
            <!-- 友情链接列 -->
            <div v-else-if="column.type === 'friend-links'" class="column-links friend-links">
              <a 
                v-for="friend in friendLinks" 
                :key="friend.id"
                :href="friend.url" 
                target="_blank"
                rel="noopener noreferrer"
                class="footer-link"
                :title="friend.description"
              >
                {{ friend.name }}
              </a>
            </div>
            
            <!-- 二维码列 -->
            <div v-else-if="column.type === 'qrcode' && column.qrCode" class="qrcode-container">
              <img 
                :src="column.qrCode.image" 
                :alt="column.qrCode.description || column.title"
                class="qrcode-image"
                :class="{ enlargeable: column.qrCode.enlargeable }"
                @click="column.qrCode.enlargeable && showQRCodeModal(column.qrCode)"
              />
              <p v-if="column.qrCode.description" class="qrcode-desc">
                {{ column.qrCode.description }}
              </p>
            </div>
          </div>
        </div>

        <div v-if="showCopyright || showBeian" class="footer-info">
          <p v-if="showCopyright" class="footer-text">
            {{ copyright || `© ${currentYear} ${appName}. All rights reserved.` }}
          </p>
          <p v-if="showCopyright" class="footer-text">
            Powered by InkFlow · 璞玉主题
          </p>
          <p v-if="showBeian && icpLicense" class="footer-text">
            <a :href="`https://beian.miit.gov.cn`" target="_blank" rel="noopener noreferrer" class="footer-link-inline">
              {{ icpLicense }}
            </a>
          </p>
          <p v-if="showBeian && policeRecord" class="footer-text">
            {{ policeRecord }}
          </p>
        </div>
      </div>
    </div>
  </footer>

  <!-- 二维码放大弹窗 -->
  <Teleport to="body">
    <div v-if="qrcodeModal.show" class="qrcode-modal" @click="closeQRCodeModal">
      <div class="qrcode-modal-content" @click.stop>
        <button class="qrcode-modal-close" @click="closeQRCodeModal">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <img :src="qrcodeModal.image" :alt="qrcodeModal.description" class="qrcode-modal-image" />
        <p v-if="qrcodeModal.description" class="qrcode-modal-desc">{{ qrcodeModal.description }}</p>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { gql } from '@apollo/client/core';
import { useNavigation } from '~/composables/useNavigation';

// 直接从 useNuxtData 获取 SSR 数据
const { data: appConfig } = useNuxtData('appConfig');
const appName = computed(() => appConfig.value?.siteSettings?.siteName || 'InkFlow');
const copyright = computed(() => appConfig.value?.siteSettings?.copyright || '');
const icpLicense = computed(() => appConfig.value?.siteSettings?.icpLicense || '');
const policeRecord = computed(() => appConfig.value?.siteSettings?.policeRecord || '');
const socialMedia = computed(() => appConfig.value?.siteSettings?.socialMedia || {});

// 导航配置
const { config: navConfig, loadNavigation, visibleFooterColumns } = useNavigation();

// 友情链接
const friendLinks = ref<any[]>([]);

// 页脚配置类型
interface FooterConfig {
  layout?: string;
  style?: {
    padding?: string;
    background?: string;
    textColor?: string;
    borderTop?: boolean;
  };
  showCopyright?: boolean;
  showBeian?: boolean;
  columns?: any[];
  socialLinks?: any[];
}

// 页脚配置
const footerConfig = computed<FooterConfig>(() => navConfig.value?.footer || {});
const footerLayout = computed(() => footerConfig.value.layout || 'multi-column');
const footerPadding = computed(() => footerConfig.value.style?.padding || 'lg');
const showCopyright = computed(() => footerConfig.value.showCopyright !== false);
const showBeian = computed(() => footerConfig.value.showBeian !== false);

// 页脚样式
const footerStyle = computed(() => {
  const style: Record<string, string> = {};
  const footerStyleConfig: any = footerConfig.value.style || {};
  
  if (footerStyleConfig.background) {
    style.backgroundColor = footerStyleConfig.background;
  }
  if (footerStyleConfig.textColor) {
    style.color = footerStyleConfig.textColor;
  }
  if (footerStyleConfig.borderTop) {
    style.borderTop = '1px solid var(--puyu-border-color)';
  }
  
  return style;
});

// 二维码弹窗
const qrcodeModal = ref({
  show: false,
  image: '',
  description: '',
});

const showQRCodeModal = (qrCode: any) => {
  qrcodeModal.value = {
    show: true,
    image: qrCode.image,
    description: qrCode.description || '',
  };
};

const closeQRCodeModal = () => {
  qrcodeModal.value.show = false;
};

const GET_FRIEND_LINKS = gql`
  query GetFriendLinks {
    friendLinks(activeOnly: true) {
      id
      name
      url
      description
      logo
      order
    }
  }
`;

// 检查是否有社交媒体链接
const hasSocialMedia = computed(() => {
  const social = socialMedia.value;
  return social && (social.facebook || social.twitter || social.github || 
                    social.instagram || social.linkedin || social.youtube);
});

// 检查是否显示社交媒体
const shouldShowSocialMedia = computed(() => {
  return navConfig.value?.footer?.showSocialMedia !== false && hasSocialMedia.value;
});

// 使用 computed 确保服务端和客户端一致
const currentYear = computed(() => new Date().getFullYear());

// 加载友情链接
const loadFriendLinks = async () => {
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      return;
    }

    const result = await apolloClient.query({
      query: GET_FRIEND_LINKS,
      fetchPolicy: 'cache-first',
    });

    friendLinks.value = result.data?.friendLinks || [];
  } catch (err: any) {
    console.error('Load friend links error:', err);
  }
};

onMounted(async () => {
  await loadNavigation();
  await loadFriendLinks();
});
</script>

<style scoped lang="scss">
.puyu-footer {
  background-color: var(--puyu-primary-background);
  border-top: 1px solid var(--puyu-border-color);
  margin-top: 4rem;
  
  // 璞玉主题特色：渐变分隔
  &::before {
    content: '';
    display: block;
    height: 1px;
    background: linear-gradient(
      to right,
      transparent,
      var(--puyu-border-color),
      transparent
    );
    margin-bottom: 2rem;
  }
  
  // 布局样式
  &.layout-centered {
    .footer-content {
      align-items: center;
      text-align: center;
    }
    
    .footer-columns {
      justify-content: center;
      max-width: 600px;
    }
  }
  
  &.layout-minimal {
    .footer-content {
      gap: 2rem;
    }
    
    .footer-columns {
      display: none;
    }
  }
  
  &.layout-split {
    .footer-columns {
      grid-template-columns: 1fr 1fr;
      gap: 4rem;
    }
  }
}

.footer-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3rem;
  text-align: center;
  
  &.padding-sm {
    padding: 2rem 0 1.5rem;
  }
  
  &.padding-md {
    padding: 2.5rem 0 2rem;
  }
  
  &.padding-lg {
    padding: 3rem 0 2rem;
  }
  
  &.padding-xl {
    padding: 4rem 0 3rem;
  }
}

// 页脚列布局
.footer-columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 3rem 2rem;
  width: 100%;
  max-width: 1000px;
  text-align: left;
  
  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 2rem 1.5rem;
  }
  
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
}

.footer-column {
  &.width-sm {
    max-width: 150px;
  }
  
  &.width-md {
    max-width: 250px;
  }
  
  &.width-lg {
    max-width: 350px;
  }
  
  .column-title {
    font-size: 1rem;
    font-weight: 600;
    color: var(--puyu-heading-text);
    margin: 0 0 1rem;
  }
  
  .column-links {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    
    &.friend-links {
      gap: 0.5rem;
      
      .footer-link {
        font-size: 0.8125rem;
      }
    }
  }
}

// 二维码样式
.qrcode-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  
  .qrcode-image {
    width: 120px;
    height: 120px;
    border-radius: 8px;
    border: 1px solid var(--puyu-border-color);
    transition: all 0.3s ease;
    
    &.enlargeable {
      cursor: pointer;
      
      &:hover {
        transform: scale(1.05);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }
    }
  }
  
  .qrcode-desc {
    font-size: 0.875rem;
    color: #666;
    margin: 0;
  }
}

// 二维码弹窗
.qrcode-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
  animation: fadeIn 0.2s ease;
  
  .qrcode-modal-content {
    background: white;
    border-radius: 12px;
    padding: 32px;
    max-width: 400px;
    position: relative;
    animation: scaleIn 0.3s ease;
  }
  
  .qrcode-modal-close {
    position: absolute;
    top: 12px;
    right: 12px;
    width: 32px;
    height: 32px;
    border: none;
    background: rgba(0, 0, 0, 0.1);
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
    
    &:hover {
      background: rgba(0, 0, 0, 0.2);
    }
  }
  
  .qrcode-modal-image {
    width: 100%;
    max-width: 300px;
    height: auto;
    border-radius: 8px;
    display: block;
    margin: 0 auto;
  }
  
  .qrcode-modal-desc {
    text-align: center;
    margin-top: 16px;
    color: #666;
    font-size: 0.875rem;
  }
}

@keyframes scaleIn {
  from {
    transform: scale(0.9);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

// 社交媒体链接
.footer-social {
  display: flex;
  gap: 1rem;
  align-items: center;
  
  .social-link {
    width: 2.5rem;
    height: 2.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: rgba(58, 95, 91, 0.08);
    color: var(--puyu-accent-color);
    transition: all var(--puyu-transition-speed) ease;
    
    &:hover {
      background: var(--puyu-accent-color);
      color: white;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(58, 95, 91, 0.2);
    }
    
    .social-icon {
      width: 1.125rem;
      height: 1.125rem;
    }
  }
}

.footer-info {
  .footer-text {
    margin: 0.5rem 0;
    color: #888;
    font-size: 0.875rem;
    line-height: 1.6;
    
    &:first-child {
      font-weight: 500;
      color: #666;
    }
  }
  
  .footer-link-inline {
    color: #888;
    text-decoration: none;
    transition: color var(--puyu-transition-speed) ease;
    
    &:hover {
      color: var(--puyu-accent-color);
    }
  }
}

.footer-links {
  display: flex;
  gap: 2rem;
  
  @media (max-width: 768px) {
    gap: 1.5rem;
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .footer-link {
    color: #666;
    text-decoration: none;
    font-size: 0.875rem;
    position: relative;
    padding: 0.25rem 0;
    transition: all var(--puyu-transition-speed) ease;
    
    // 璞玉主题特色：简约下划线
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: 0;
      height: 1px;
      background-color: var(--puyu-accent-color);
      transition: width var(--puyu-transition-speed) ease;
    }
    
    &:hover {
      color: var(--puyu-accent-color);
      
      &::after {
        width: 100%;
      }
    }
  }
}
</style>

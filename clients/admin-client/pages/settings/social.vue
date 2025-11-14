<template>
  <div class="social-settings">
    <div class="page-header">
      <h1 class="page-title">社交管理</h1>
      <p class="page-description">管理社交媒体账号、推送配置和自动发布</p>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>加载中...</p>
    </div>

    <div v-else class="settings-container">
      <!-- 社交账号 -->
      <div class="settings-section">
        <h2 class="section-title">社交媒体账号</h2>
        <p class="section-description">配置社交媒体链接，用于页脚、分享按钮等</p>
        
        <div class="accounts-grid">
          <div v-for="(account, key) in accounts" :key="String(key)" class="account-card">
            <div class="account-header">
              <div class="account-icon" :class="`icon-${key}`">
                <svg class="icon" fill="currentColor" viewBox="0 0 24 24">
                  <path v-if="String(key) === 'twitter'" d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                  <path v-else-if="String(key) === 'facebook'" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  <path v-else-if="String(key) === 'github'" d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                  <circle v-else cx="12" cy="12" r="10"/>
                </svg>
              </div>
              <h3 class="account-name">{{ getAccountLabel(String(key)) }}</h3>
            </div>
            <div class="account-body">
              <div class="form-group">
                <label class="form-label">链接地址</label>
                <input v-model="account.url" type="url" class="form-input" placeholder="https://..." />
              </div>
              <div class="account-options">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="account.enabled" />
                  <span>启用</span>
                </label>
                <label v-if="account.autoPost !== undefined" class="checkbox-label">
                  <input type="checkbox" v-model="account.autoPost" />
                  <span>自动发布</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 推送配置 -->
      <div class="settings-section">
        <h2 class="section-title">推送配置</h2>
        <p class="section-description">配置微信公众号、小程序等推送服务</p>
        
        <div class="push-config">
          <div class="config-card">
            <h3 class="config-title">微信公众号</h3>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="push.wechatOfficialAccount.enabled" />
                <span>启用微信公众号推送</span>
              </label>
            </div>
            <div v-if="push.wechatOfficialAccount.enabled" class="config-fields">
              <div class="form-group">
                <label class="form-label">AppID</label>
                <input v-model="push.wechatOfficialAccount.appId" type="text" class="form-input" />
              </div>
              <div class="form-group">
                <label class="form-label">AppSecret</label>
                <input v-model="push.wechatOfficialAccount.appSecret" type="password" class="form-input" />
              </div>
            </div>
          </div>

          <div class="config-card">
            <h3 class="config-title">微信小程序</h3>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="push.wechatMiniProgram.enabled" />
                <span>启用微信小程序推送</span>
              </label>
            </div>
            <div v-if="push.wechatMiniProgram.enabled" class="config-fields">
              <div class="form-group">
                <label class="form-label">AppID</label>
                <input v-model="push.wechatMiniProgram.appId" type="text" class="form-input" />
              </div>
              <div class="form-group">
                <label class="form-label">AppSecret</label>
                <input v-model="push.wechatMiniProgram.appSecret" type="password" class="form-input" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 自动发布 -->
      <div class="settings-section">
        <h2 class="section-title">自动发布</h2>
        <p class="section-description">配置文章发布时自动推送到社交平台</p>
        
        <div class="auto-publish">
          <div class="form-group">
            <label class="checkbox-label">
              <input type="checkbox" v-model="autoPublish.enabled" />
              <span>启用自动发布</span>
            </label>
          </div>
          <div v-if="autoPublish.enabled" class="publish-config">
            <div class="form-group">
              <label class="form-label">发布平台</label>
              <div class="platforms-checkboxes">
                <label class="checkbox-label">
                  <input type="checkbox" value="twitter" v-model="autoPublish.platforms" />
                  <span>Twitter</span>
                </label>
                <label class="checkbox-label">
                  <input type="checkbox" value="facebook" v-model="autoPublish.platforms" />
                  <span>Facebook</span>
                </label>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">发布模板</label>
              <textarea v-model="autoPublish.template" class="form-textarea" rows="3" placeholder="{{title}} - {{excerpt}} {{url}}"></textarea>
              <p class="help-text">可用变量: &#123;&#123;title&#125;&#125;, &#123;&#123;excerpt&#125;&#125;, &#123;&#123;url&#125;&#125;</p>
            </div>
          </div>
        </div>
      </div>

      <div class="actions-bar">
        <button @click="saveSettings" :disabled="saving" class="btn btn-primary btn-lg">
          <span v-if="!saving">保存设置</span>
          <span v-else>保存中...</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { gql } from '@apollo/client/core';

const loading = ref(true);
const saving = ref(false);

const accounts = ref<any>({
  twitter: { url: '', enabled: true, autoPost: false },
  facebook: { url: '', enabled: true, autoPost: false },
  github: { url: '', enabled: true },
  instagram: { url: '', enabled: true },
  linkedin: { url: '', enabled: true },
  youtube: { url: '', enabled: true },
  wechat: { qrCode: '', enabled: false },
});

const push = ref({
  wechatOfficialAccount: { enabled: false, appId: '', appSecret: '' },
  wechatMiniProgram: { enabled: false, appId: '', appSecret: '' },
});

const autoPublish = ref({
  enabled: false,
  platforms: [] as string[],
  template: '{{title}} - {{excerpt}} {{url}}',
});

const GET_SOCIAL_SETTINGS = gql`
  query GetSocialSettings {
    socialSettings {
      id
      key
      settings
    }
  }
`;

const SAVE_SOCIAL_SETTINGS = gql`
  mutation SaveSocialSettings($input: SaveSiteSettingsInput!) {
    saveSocialSettings(input: $input) {
      id
      key
      settings
    }
  }
`;

const loadSettings = async () => {
  loading.value = true;
  try {
    const { $apollo } = useNuxtApp();
    const result = await ($apollo as any).defaultClient.query({
      query: GET_SOCIAL_SETTINGS,
      fetchPolicy: 'network-only',
    });

    if (result.data?.socialSettings?.settings) {
      const settings = result.data.socialSettings.settings;
      accounts.value = settings.accounts || accounts.value;
      push.value = settings.push || push.value;
      autoPublish.value = settings.autoPublish || autoPublish.value;
    }
  } catch (error: any) {
    console.error('加载社交设置失败:', error);
    alert('加载社交设置失败: ' + error.message);
  } finally {
    loading.value = false;
  }
};

const saveSettings = async () => {
  saving.value = true;
  try {
    const { $apollo } = useNuxtApp();
    
    await ($apollo as any).defaultClient.mutate({
      mutation: SAVE_SOCIAL_SETTINGS,
      variables: {
        input: {
          settings: {
            accounts: accounts.value,
            push: push.value,
            autoPublish: autoPublish.value,
          },
        },
      },
    });

    alert('社交设置保存成功！');
  } catch (error: any) {
    console.error('保存社交设置失败:', error);
    alert('保存社交设置失败: ' + error.message);
  } finally {
    saving.value = false;
  }
};

const getAccountLabel = (key: string) => {
  const labels: Record<string, string> = {
    twitter: 'Twitter / X',
    facebook: 'Facebook',
    github: 'GitHub',
    instagram: 'Instagram',
    linkedin: 'LinkedIn',
    youtube: 'YouTube',
    wechat: '微信',
  };
  return labels[key] || key;
};

onMounted(() => {
  loadSettings();
});
</script>

<style scoped lang="scss">
.social-settings {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 2rem;
  
  .page-title {
    font-size: 2rem;
    font-weight: 600;
    color: #1a202c;
    margin: 0 0 0.5rem;
  }
  
  .page-description {
    color: #718096;
    margin: 0;
  }
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  
  .spinner {
    width: 3rem;
    height: 3rem;
    border: 3px solid #e2e8f0;
    border-top-color: #3182ce;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  
  p {
    margin-top: 1rem;
    color: #718096;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.settings-container {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.settings-section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a202c;
  margin: 0 0 0.5rem;
}

.section-description {
  color: #718096;
  margin: 0 0 2rem;
}

.accounts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.account-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
  transition: all 0.2s;
  
  &:hover {
    border-color: #cbd5e0;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  }
}

.account-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.account-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  
  .icon {
    width: 1.25rem;
    height: 1.25rem;
  }
  
  &.icon-twitter {
    background: #1da1f2;
    color: white;
  }
  
  &.icon-facebook {
    background: #1877f2;
    color: white;
  }
  
  &.icon-github {
    background: #333;
    color: white;
  }
  
  &.icon-instagram {
    background: linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%);
    color: white;
  }
  
  &.icon-linkedin {
    background: #0077b5;
    color: white;
  }
  
  &.icon-youtube {
    background: #ff0000;
    color: white;
  }
  
  &.icon-wechat {
    background: #07c160;
    color: white;
  }
}

.account-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: #2d3748;
  margin: 0;
}

.account-body {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.account-options {
  display: flex;
  gap: 1.5rem;
}

.form-group {
  margin-bottom: 1rem;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #2d3748;
  margin-bottom: 0.5rem;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 0.625rem 0.875rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9375rem;
  color: #2d3748;
  transition: all 0.2s;
  
  &:focus {
    outline: none;
    border-color: #3182ce;
    box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
  }
}

.form-textarea {
  resize: vertical;
  font-family: inherit;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  
  input[type="checkbox"] {
    width: 1.25rem;
    height: 1.25rem;
    cursor: pointer;
  }
  
  span {
    font-size: 0.9375rem;
    color: #2d3748;
  }
}

.push-config,
.auto-publish {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.config-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
}

.config-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #2d3748;
  margin: 0 0 1rem;
}

.config-fields {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
}

.platforms-checkboxes {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
}

.help-text {
  font-size: 0.875rem;
  color: #718096;
  margin-top: 0.5rem;
}

.actions-bar {
  display: flex;
  justify-content: flex-end;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  &.btn-primary {
    background: #3182ce;
    color: white;
    
    &:hover:not(:disabled) {
      background: #2c5282;
    }
    
    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
  
  &.btn-lg {
    padding: 0.875rem 2rem;
    font-size: 1rem;
  }
}
</style>

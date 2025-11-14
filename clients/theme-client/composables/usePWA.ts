/**
 * PWA Composable
 * 管理 Service Worker 注册和 PWA 安装提示
 */

import { useThemeStore } from '~/stores/theme';

export const usePWA = () => {
  const themeStore = useThemeStore();
  const isInstalled = ref(false);
  const isInstallable = ref(false);
  const deferredPrompt = ref<any>(null);
  
  const pwaConfig = computed(() => themeStore.effectsConfig?.pwa || {
    enabled: false,
    name: 'InkFlow 博客',
    shortName: 'InkFlow',
    description: '现代化的博客系统',
    themeColor: '#3A5F5B',
    backgroundColor: '#F8F7F2',
    offlineMode: true,
    installPrompt: true,
  });
  
  // 注册 Service Worker
  const registerServiceWorker = async () => {
    if (!process.client || !pwaConfig.value.enabled) return;
    
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
        });
        
        console.log('Service Worker registered:', registration);
        
        // 检查更新
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // 新版本可用
                console.log('New version available');
                // 可以显示更新提示
              }
            });
          }
        });
        
        return registration;
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
  };
  
  // 监听安装提示
  const setupInstallPrompt = () => {
    if (!process.client || !pwaConfig.value.installPrompt) return;
    
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt.value = e;
      isInstallable.value = true;
    });
    
    window.addEventListener('appinstalled', () => {
      isInstalled.value = true;
      isInstallable.value = false;
      deferredPrompt.value = null;
      console.log('PWA installed');
    });
  };
  
  // 显示安装提示
  const promptInstall = async () => {
    if (!deferredPrompt.value) return false;
    
    deferredPrompt.value.prompt();
    const { outcome } = await deferredPrompt.value.userChoice;
    
    console.log(`User response to install prompt: ${outcome}`);
    
    deferredPrompt.value = null;
    isInstallable.value = false;
    
    return outcome === 'accepted';
  };
  
  // 检查是否已安装
  const checkIfInstalled = () => {
    if (!process.client) return;
    
    // 检查是否在独立模式运行
    if (window.matchMedia('(display-mode: standalone)').matches) {
      isInstalled.value = true;
    }
    
    // iOS Safari
    if ((navigator as any).standalone) {
      isInstalled.value = true;
    }
  };
  
  // 初始化 PWA
  const initPWA = () => {
    if (!process.client || !pwaConfig.value.enabled) return;
    
    registerServiceWorker();
    setupInstallPrompt();
    checkIfInstalled();
  };
  
  return {
    isInstalled,
    isInstallable,
    promptInstall,
    initPWA,
  };
};

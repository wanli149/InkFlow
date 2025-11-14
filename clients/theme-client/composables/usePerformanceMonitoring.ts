/**
 * 性能监控 Composable
 * 收集 Web Vitals 和其他性能指标
 */

import { useThemeStore } from '~/stores/theme';

interface PerformanceMetrics {
  lcp: number; // Largest Contentful Paint
  fid: number; // First Input Delay
  cls: number; // Cumulative Layout Shift
  ttfb: number; // Time to First Byte
  fcp: number; // First Contentful Paint
}

export const usePerformanceMonitoring = () => {
  const themeStore = useThemeStore();
  const metrics = ref<PerformanceMetrics>({
    lcp: 0,
    fid: 0,
    cls: 0,
    ttfb: 0,
    fcp: 0,
  });
  
  const monitoringConfig = computed(() => themeStore.effectsConfig?.monitoring || {
    enabled: false,
    collectWebVitals: true,
    reportEndpoint: '',
    sampleRate: 0.1,
  });
  
  const shouldReport = () => {
    if (!monitoringConfig.value.enabled) return false;
    if (!monitoringConfig.value.reportEndpoint) return false;
    
    // 采样率控制
    return Math.random() < monitoringConfig.value.sampleRate;
  };
  
  const reportMetric = async (metric: { name: string; value: number; rating?: string }) => {
    if (!shouldReport()) return;
    
    try {
      await fetch(monitoringConfig.value.reportEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...metric,
          url: window.location.href,
          timestamp: Date.now(),
          userAgent: navigator.userAgent,
        }),
      });
    } catch (error) {
      console.error('Failed to report metric:', error);
    }
  };
  
  const collectWebVitals = () => {
    if (!process.client || !monitoringConfig.value.collectWebVitals) return;
    
    // LCP - Largest Contentful Paint
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1] as any;
      metrics.value.lcp = lastEntry.renderTime || lastEntry.loadTime;
      
      reportMetric({
        name: 'LCP',
        value: metrics.value.lcp,
        rating: metrics.value.lcp < 2500 ? 'good' : metrics.value.lcp < 4000 ? 'needs-improvement' : 'poor',
      });
    });
    
    try {
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
    } catch (e) {
      // LCP not supported
    }
    
    // FID - First Input Delay
    const fidObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry: any) => {
        metrics.value.fid = entry.processingStart - entry.startTime;
        
        reportMetric({
          name: 'FID',
          value: metrics.value.fid,
          rating: metrics.value.fid < 100 ? 'good' : metrics.value.fid < 300 ? 'needs-improvement' : 'poor',
        });
      });
    });
    
    try {
      fidObserver.observe({ type: 'first-input', buffered: true });
    } catch (e) {
      // FID not supported
    }
    
    // CLS - Cumulative Layout Shift
    let clsValue = 0;
    const clsObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry: any) => {
        if (!entry.hadRecentInput) {
          clsValue += entry.value;
          metrics.value.cls = clsValue;
        }
      });
      
      reportMetric({
        name: 'CLS',
        value: metrics.value.cls,
        rating: metrics.value.cls < 0.1 ? 'good' : metrics.value.cls < 0.25 ? 'needs-improvement' : 'poor',
      });
    });
    
    try {
      clsObserver.observe({ type: 'layout-shift', buffered: true });
    } catch (e) {
      // CLS not supported
    }
    
    // TTFB - Time to First Byte
    const navigationEntry = performance.getEntriesByType('navigation')[0] as any;
    if (navigationEntry) {
      metrics.value.ttfb = navigationEntry.responseStart - navigationEntry.requestStart;
      
      reportMetric({
        name: 'TTFB',
        value: metrics.value.ttfb,
        rating: metrics.value.ttfb < 800 ? 'good' : metrics.value.ttfb < 1800 ? 'needs-improvement' : 'poor',
      });
    }
    
    // FCP - First Contentful Paint
    const fcpEntry = performance.getEntriesByName('first-contentful-paint')[0] as any;
    if (fcpEntry) {
      metrics.value.fcp = fcpEntry.startTime;
      
      reportMetric({
        name: 'FCP',
        value: metrics.value.fcp,
        rating: metrics.value.fcp < 1800 ? 'good' : metrics.value.fcp < 3000 ? 'needs-improvement' : 'poor',
      });
    }
  };
  
  const trackPageView = (path: string) => {
    if (!shouldReport()) return;
    
    reportMetric({
      name: 'PAGE_VIEW',
      value: Date.now(),
    });
  };
  
  return {
    metrics,
    collectWebVitals,
    trackPageView,
  };
};

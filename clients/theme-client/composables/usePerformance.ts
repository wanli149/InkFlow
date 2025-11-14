import { ref, readonly, onMounted, onUnmounted, type Ref } from 'vue';

export interface PerformanceMetrics {
  fcp?: number; // First Contentful Paint
  lcp?: number; // Largest Contentful Paint
  fid?: number; // First Input Delay
  cls?: number; // Cumulative Layout Shift
  ttfb?: number; // Time to First Byte
}

export function usePerformance() {
  const metrics = ref<PerformanceMetrics>({});

  const reportMetric = (name: string, value: number) => {
    // 在生产环境可以发送到分析服务
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] ${name}:`, value);
    }
    
    // 可以集成 Google Analytics 或其他分析工具
    // window.gtag?.('event', 'web_vitals', { name, value });
  };

  onMounted(() => {
    // 监听 Web Vitals
    if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
      // First Contentful Paint
      try {
        const fcpObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.name === 'first-contentful-paint') {
              metrics.value.fcp = entry.startTime;
              reportMetric('FCP', entry.startTime);
            }
          }
        });
        fcpObserver.observe({ entryTypes: ['paint'] });
      } catch (e) {
        // Ignore
      }

      // Largest Contentful Paint
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          metrics.value.lcp = lastEntry.startTime;
          reportMetric('LCP', lastEntry.startTime);
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      } catch (e) {
        // Ignore
      }

      // First Input Delay
      try {
        const fidObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const fidEntry = entry as any;
            const fid = fidEntry.processingStart - fidEntry.startTime;
            metrics.value.fid = fid;
            reportMetric('FID', fid);
          }
        });
        fidObserver.observe({ entryTypes: ['first-input'] });
      } catch (e) {
        // Ignore
      }

      // Cumulative Layout Shift
      try {
        let clsValue = 0;
        const clsObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const layoutShift = entry as any;
            if (!layoutShift.hadRecentInput) {
              clsValue += layoutShift.value;
              metrics.value.cls = clsValue;
            }
          }
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
      } catch (e) {
        // Ignore
      }

      // Time to First Byte
      try {
        const navigationEntry = performance.getEntriesByType('navigation')[0] as any;
        if (navigationEntry) {
          metrics.value.ttfb = navigationEntry.responseStart - navigationEntry.requestStart;
          reportMetric('TTFB', metrics.value.ttfb);
        }
      } catch (e) {
        // Ignore
      }
    }
  });

  return {
    metrics: readonly(metrics),
  };
}

// 图片懒加载优化
export function useLazyImage(imageRef: Ref<HTMLImageElement | null>) {
  const isLoaded = ref(false);
  const isInView = ref(false);

  onMounted(() => {
    if (!imageRef.value) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            isInView.value = true;
            const img = entry.target as HTMLImageElement;
            const src = img.dataset.src;
            
            if (src && !isLoaded.value) {
              img.src = src;
              img.onload = () => {
                isLoaded.value = true;
              };
            }
            
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '50px',
      }
    );

    observer.observe(imageRef.value);

    onUnmounted(() => {
      observer.disconnect();
    });
  });

  return {
    isLoaded,
    isInView,
  };
}

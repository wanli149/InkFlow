// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-11-06',
  devtools: { enabled: true },
  telemetry: false, // 禁用 Nuxt Telemetry
  
  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    '@vueuse/nuxt',
  ],
  
  css: [
    '~/assets/scss/main.scss',
    '~/assets/css/animations.css',
  ],
  
  // Apollo 配置已移至 plugins/apollo.ts
  // apollo: {
  //   clients: {
  //     default: {
  //       httpEndpoint: process.env['GRAPHQL_ENDPOINT'] || 'http://localhost:4000/graphql',
  //     },
  //   },
  // },
  
  runtimeConfig: {
    public: {
      graphqlEndpoint: process.env['GRAPHQL_ENDPOINT'] || 'http://localhost:4000/graphql',
      appName: 'InkFlow 璞玉主题',
      themeId: 'puyu',
      cdnDomain: process.env['CDN_DOMAIN'] || '',
      siteUrl: process.env['SITE_URL'] || 'http://localhost:3000',
    },
  },
  
  typescript: {
    strict: true,
    typeCheck: true,
  },
  
  ssr: true,
  
  // Nitro 性能优化
  nitro: {
    preset: 'node-server',
    compressPublicAssets: true,
    minify: true,
    prerender: {
      crawlLinks: true,
      routes: ['/'],
    },
  },
  
  // 应用配置
  app: {
    head: {
      htmlAttrs: {
        lang: 'zh-CN',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [
        // 预连接到 CDN 和 API
        { rel: 'preconnect', href: process.env['CDN_DOMAIN'] || '' },
        { rel: 'dns-prefetch', href: process.env['GRAPHQL_ENDPOINT'] || 'http://localhost:4000' },
      ],
    },
  },
  
  // Vite 构建优化
  vite: {
    server: {
      hmr: {
        protocol: 'ws',
        port: 24678, // Theme Client 使用 24678
      },
    },
    build: {
      cssCodeSplit: false, // 禁用 CSS 代码分割，避免 FOUC
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            if (id.includes('vue') || id.includes('@vueuse')) {
              return 'vendor-vue';
            }
            if (id.includes('@apollo') || id.includes('graphql')) {
              return 'vendor-apollo';
            }
            if (id.includes('@tiptap')) {
              return 'vendor-editor';
            }
            if (id.includes('pinia')) {
              return 'vendor-pinia';
            }
          },
        },
      },
    },
    optimizeDeps: {
      include: [
        'vue',
        'vue-router',
        '@vueuse/core',
        'pinia',
      ],
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "sass:math";',
        },
      },
    },
  },
  
  // 实验性功能
  experimental: {
    payloadExtraction: false,
    renderJsonPayloads: true,
    typedPages: true,
  },
  
  // 路由配置
  router: {
    options: {
      scrollBehaviorType: 'smooth',
    },
  },
});
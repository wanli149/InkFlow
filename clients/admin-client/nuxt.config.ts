// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-11-06',
  devtools: { enabled: true },
  telemetry: false, // 禁用 Nuxt Telemetry
  vite: {
    server: {
      hmr: {
        protocol: 'ws',
        port: 24679, // 使用不同的端口避免冲突
      },
    },
    build: {
      cssCodeSplit: false, // 禁用 CSS 代码分割，避免 FOUC
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "sass:math";',
        },
      },
    },
  },
  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@nuxtjs/apollo',
  ],
  css: ['~/assets/scss/main.scss'],
  apollo: {
    clients: {
      default: {
        httpEndpoint: 'http://localhost:4000/graphql',
        wsEndpoint: 'ws://localhost:4000/graphql',
        tokenStorage: 'cookie',
        connectToDevTools: false,
      },
    },
    autoImports: true,
    proxyCookies: true,
  },
  runtimeConfig: {
    public: {
      graphqlEndpoint: process.env.GRAPHQL_ENDPOINT || 'http://localhost:4000/graphql',
      appName: 'InkFlow Admin',
    },
  },
  typescript: {
    strict: true,
    typeCheck: true,
  },
  ssr: true,
  nitro: {
    preset: 'node-server',
  },
  app: {
    head: {
      htmlAttrs: {
        lang: 'zh-CN',
      },
    },
  },
});
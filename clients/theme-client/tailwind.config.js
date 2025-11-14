/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './components/**/*.{js,vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}',
    './nuxt.config.{js,ts}',
    './app.vue',
  ],
  theme: {
    extend: {
      colors: {
        // 璞玉主题默认颜色配置
        'puyu-primary-bg': 'var(--puyu-primary-background, #F8F7F2)',
        'puyu-secondary-bg': 'var(--puyu-secondary-background, #FFFFFF)',
        'puyu-heading': 'var(--puyu-heading-text, #1F1F1F)',
        'puyu-accent': 'var(--puyu-accent-color, #3A5F5B)',
        'puyu-border': 'var(--puyu-border-color, #EAEAEA)',
      },
      fontFamily: {
        'puyu-serif': 'var(--puyu-font-stack, Georgia, "Times New Roman", serif)',
        'puyu-sans': 'var(--puyu-font-stack, system-ui, sans-serif)',
      },
      fontSize: {
        'puyu-base': 'var(--puyu-base-font-size, 17px)',
      },
      lineHeight: {
        'puyu-base': 'var(--puyu-base-line-height, 1.8)',
      },
      maxWidth: {
        'puyu-content': 'var(--puyu-content-max-width, 720px)',
      },
      borderRadius: {
        'puyu': 'var(--puyu-border-radius, 6px)',
      },
      transitionDuration: {
        'puyu': 'var(--puyu-transition-speed, 300ms)',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};
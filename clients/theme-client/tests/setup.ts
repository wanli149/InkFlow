import { vi } from 'vitest';

// Mock Nuxt composables
vi.mock('#app', () => ({
  useRuntimeConfig: () => ({
    public: {
      apiUrl: 'http://localhost:4000/graphql',
    },
  }),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  useRoute: () => ({
    params: {},
    query: {},
  }),
  navigateTo: vi.fn(),
  defineNuxtPlugin: vi.fn(),
}));

// Mock Apollo Client
vi.mock('@nuxtjs/apollo', () => ({
  useApollo: () => ({
    query: vi.fn(),
    mutate: vi.fn(),
  }),
}));

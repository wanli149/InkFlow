import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import ThemeHeader from '~/components/ThemeHeader.vue';

describe('ThemeHeader Component', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('应该正确渲染头部组件', () => {
    const wrapper = mount(ThemeHeader, {
      global: {
        stubs: {
          NuxtLink: true,
        },
      },
    });

    expect(wrapper.exists()).toBe(true);
  });

  it('应该显示网站标题', () => {
    const wrapper = mount(ThemeHeader, {
      global: {
        stubs: {
          NuxtLink: true,
        },
      },
    });

    expect(wrapper.text()).toContain('墨流');
  });

  it('应该在用户登录时显示用户菜单', () => {
    const wrapper = mount(ThemeHeader, {
      global: {
        stubs: {
          NuxtLink: true,
        },
      },
    });

    // 测试用户菜单的存在性
    const userMenu = wrapper.find('[data-testid="user-menu"]');
    expect(userMenu.exists()).toBe(true);
  });
});

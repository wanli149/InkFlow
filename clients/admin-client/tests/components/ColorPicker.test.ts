import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ColorPicker from '../../components/ColorPicker.vue';

describe('ColorPicker Component', () => {
  it('应该正确渲染颜色选择器', () => {
    const wrapper = mount(ColorPicker, {
      props: {
        modelValue: '#F8F7F2',
        label: '主背景色',
      },
    });

    expect(wrapper.exists()).toBe(true);
    expect(wrapper.text()).toContain('主背景色');
  });

  it('应该显示当前颜色值', () => {
    const wrapper = mount(ColorPicker, {
      props: {
        modelValue: '#F8F7F2',
        label: '主背景色',
      },
    });

    const input = wrapper.find('input[type="color"]');
    expect((input.element as HTMLInputElement).value).toBe('#f8f7f2');
  });

  it('应该在颜色改变时触发 update:modelValue 事件', async () => {
    const wrapper = mount(ColorPicker, {
      props: {
        modelValue: '#F8F7F2',
        label: '主背景色',
      },
    });

    const input = wrapper.find('input[type="color"]');
    await input.setValue('#3A5F5B');

    expect(wrapper.emitted('update:modelValue')).toBeTruthy();
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['#3A5F5B']);
  });
});

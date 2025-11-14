<template>
  <button
    type="button"
    class="relative block w-full rounded-lg border-2 border-dashed border-gray-300 p-4 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors"
    @click="$emit('click')"
  >
    <component :is="iconComponent" class="mx-auto h-8 w-8 text-gray-400" />
    <span class="mt-2 block text-sm font-medium text-gray-900">{{ title }}</span>
  </button>
</template>

<script setup lang="ts">
import {
  DocumentPlusIcon,
  UserPlusIcon,
  PaintBrushIcon,
  CogIcon,
} from '@heroicons/vue/24/outline';

interface Props {
  title: string;
  icon: 'document-plus' | 'user-plus' | 'paint-brush' | 'cog';
}

defineEmits<{
  click: [];
}>();

const props = defineProps<Props>();

const iconMap = {
  'document-plus': DocumentPlusIcon,
  'user-plus': UserPlusIcon,
  'paint-brush': PaintBrushIcon,
  'cog': CogIcon,
};

const iconComponent = computed(() => iconMap[props.icon]);
</script>
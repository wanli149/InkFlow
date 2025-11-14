<template>
  <div class="flex items-center justify-between py-2">
    <div>
      <div class="text-sm font-medium text-gray-900">{{ permission.name }}</div>
      <div class="text-xs text-gray-500">{{ permission.description }}</div>
    </div>
    <button
      @click="!props.readonly && $emit('toggle')"
      :disabled="props.readonly"
      :class="[
        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
        enabled ? 'bg-blue-600' : 'bg-gray-200',
        props.readonly ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      ]"
    >
      <span
        :class="[
          'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
          enabled ? 'translate-x-6' : 'translate-x-1'
        ]"
      />
    </button>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  permission: {
    id: string;
    name: string;
    description: string;
  };
  enabled: boolean;
  readonly: boolean;
}>();

defineEmits<{
  toggle: [];
}>();
</script>

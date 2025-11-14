<template>
  <div class="bg-white overflow-hidden shadow rounded-lg">
    <div class="p-5">
      <div class="flex items-center">
        <div class="flex-shrink-0">
          <component :is="iconComponent" :class="iconClasses" aria-hidden="true" />
        </div>
        <div class="ml-5 w-0 flex-1">
          <dl>
            <dt class="text-sm font-medium text-gray-500 truncate">{{ title }}</dt>
            <dd>
              <div class="text-lg font-medium text-gray-900">{{ formattedValue }}</div>
            </dd>
          </dl>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  UsersIcon,
  DocumentTextIcon,
  StarIcon,
  ChartBarIcon,
} from '@heroicons/vue/24/outline';

interface Props {
  title: string;
  value: number;
  icon: 'users' | 'document' | 'star' | 'chart';
  color: 'blue' | 'green' | 'yellow' | 'purple';
}

const props = defineProps<Props>();

const iconMap = {
  users: UsersIcon,
  document: DocumentTextIcon,
  star: StarIcon,
  chart: ChartBarIcon,
};

const colorMap = {
  blue: 'h-8 w-8 text-blue-400',
  green: 'h-8 w-8 text-green-400',
  yellow: 'h-8 w-8 text-yellow-400',
  purple: 'h-8 w-8 text-purple-400',
};

const iconComponent = computed(() => iconMap[props.icon]);
const iconClasses = computed(() => colorMap[props.color]);

const formattedValue = computed(() => {
  return props.value.toLocaleString();
});
</script>
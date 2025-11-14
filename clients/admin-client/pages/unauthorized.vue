<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full text-center">
      <div class="mb-8">
        <ShieldExclamationIcon class="mx-auto h-24 w-24 text-red-500" />
      </div>
      <h1 class="text-3xl font-bold text-gray-900 mb-4">
        访问被拒绝
      </h1>
      <p class="text-gray-600 mb-8">
        您没有权限访问此页面。如需帮助，请联系系统管理员。
      </p>
      <div class="space-x-4">
        <button
          @click="$router.back()"
          class="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          返回上一页
        </button>
        <button
          @click="$router.push('/')"
          class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
        >
          返回首页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ShieldExclamationIcon } from '@heroicons/vue/24/outline';

definePageMeta({
  layout: false,
});
</script>

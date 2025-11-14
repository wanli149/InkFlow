<template>
  <div class="editor-test-page">
    <div class="container mx-auto px-4 py-8">
      <h1 class="text-3xl font-bold mb-8">TiptapEditor 测试页面</h1>
      
      <div class="mb-8">
        <h2 class="text-xl font-semibold mb-4">编辑器</h2>
        <TiptapEditor v-model="content" />
      </div>
      
      <div class="mb-8">
        <h2 class="text-xl font-semibold mb-4">输出内容</h2>
        <div class="p-4 bg-gray-100 rounded-lg">
          <pre>{{ content }}</pre>
        </div>
      </div>
      
      <div>
        <h2 class="text-xl font-semibold mb-4">渲染预览</h2>
        <div class="p-4 border rounded-lg prose" v-html="content"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const content = ref('<p>在这里开始编辑...</p>');

useHead({
  title: 'TiptapEditor 测试页面',
});
</script>

<style scoped lang="scss">
.editor-test-page {
  min-height: 100vh;
  background-color: #f9f9f9;
}

.container {
  max-width: 1200px;
}

.prose {
  max-width: none;
}
</style>
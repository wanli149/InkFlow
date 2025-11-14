<template>
  <div class="tiptap-editor">
    <div v-if="editor" class="editor-toolbar">
      <div class="toolbar-group">
        <button
          @click="editor.chain().focus().toggleBold().run()"
          :class="{ 'is-active': editor.isActive('bold') }"
          class="toolbar-button"
          title="粗体"
        >
          <strong>B</strong>
        </button>
        <button
          @click="editor.chain().focus().toggleItalic().run()"
          :class="{ 'is-active': editor.isActive('italic') }"
          class="toolbar-button"
          title="斜体"
        >
          <em>I</em>
        </button>
        <button
          @click="editor.chain().focus().toggleStrike().run()"
          :class="{ 'is-active': editor.isActive('strike') }"
          class="toolbar-button"
          title="删除线"
        >
          <s>S</s>
        </button>
      </div>
      
      <div class="toolbar-divider"></div>
      
      <div class="toolbar-group">
        <button
          @click="editor.chain().focus().toggleHeading({ level: 1 }).run()"
          :class="{ 'is-active': editor.isActive('heading', { level: 1 }) }"
          class="toolbar-button"
          title="一级标题"
        >
          H1
        </button>
        <button
          @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
          :class="{ 'is-active': editor.isActive('heading', { level: 2 }) }"
          class="toolbar-button"
          title="二级标题"
        >
          H2
        </button>
        <button
          @click="editor.chain().focus().toggleHeading({ level: 3 }).run()"
          :class="{ 'is-active': editor.isActive('heading', { level: 3 }) }"
          class="toolbar-button"
          title="三级标题"
        >
          H3
        </button>
      </div>
      
      <div class="toolbar-divider"></div>
      
      <div class="toolbar-group">
        <button
          @click="editor.chain().focus().toggleBulletList().run()"
          :class="{ 'is-active': editor.isActive('bulletList') }"
          class="toolbar-button"
          title="无序列表"
        >
          •
        </button>
        <button
          @click="editor.chain().focus().toggleOrderedList().run()"
          :class="{ 'is-active': editor.isActive('orderedList') }"
          class="toolbar-button"
          title="有序列表"
        >
          1.
        </button>
        <button
          @click="editor.chain().focus().toggleBlockquote().run()"
          :class="{ 'is-active': editor.isActive('blockquote') }"
          class="toolbar-button"
          title="引用"
        >
          "
        </button>
        <button
          @click="editor.chain().focus().toggleCodeBlock().run()"
          :class="{ 'is-active': editor.isActive('codeBlock') }"
          class="toolbar-button"
          title="代码块"
        >
          &lt;/&gt;
        </button>
      </div>
      
      <div class="toolbar-divider"></div>
      
      <div class="toolbar-group">
        <button
          @click="addImage"
          class="toolbar-button"
          title="插入图片"
        >
          🖼️
        </button>
        <button
          @click="addLink"
          class="toolbar-button"
          title="插入链接"
        >
          🔗
        </button>
      </div>
      
      <div class="toolbar-divider"></div>
      
      <div class="toolbar-group">
        <button
          @click="editor.chain().focus().setHorizontalRule().run()"
          class="toolbar-button"
          title="分隔线"
        >
          ―
        </button>
        <button
          @click="editor.chain().focus().undo().run()"
          class="toolbar-button"
          title="撤销"
        >
          ↶
        </button>
        <button
          @click="editor.chain().focus().redo().run()"
          class="toolbar-button"
          title="重做"
        >
          ↷
        </button>
      </div>
    </div>
    
    <editor-content v-if="editor" :editor="editor" class="editor-content" />
  </div>
</template>

<script setup lang="ts">
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import { onBeforeUnmount, watch } from 'vue';

interface Props {
  modelValue: string;
}

interface Emits {
  (e: 'update:modelValue', value: string): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const editor = useEditor({
  content: props.modelValue,
  extensions: [
    StarterKit,
    Image.configure({
      inline: true,
      allowBase64: true,
    }),
    Link.configure({
      openOnClick: false,
      HTMLAttributes: {
        class: 'editor-link',
      },
    }),
  ],
  onUpdate: ({ editor }) => {
    emit('update:modelValue', editor.getHTML());
  },
  editorProps: {
    attributes: {
      class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl focus:outline-none',
    },
  },
});

const addImage = () => {
  const url = prompt('请输入图片 URL:');
  if (url && editor.value) {
    editor.value.chain().focus().setImage({ src: url }).run();
  }
};

const addLink = () => {
  const url = prompt('请输入链接 URL:');
  if (url && editor.value) {
    editor.value.chain().focus().setLink({ href: url }).run();
  }
};

// 监听 props 变化
watch(() => props.modelValue, (value) => {
  const isSame = editor.value?.getHTML() === value;
  if (!isSame && editor.value) {
    editor.value.commands.setContent(value, false);
  }
});

onBeforeUnmount(() => {
  editor.value?.destroy();
});
</script>

<style scoped lang="scss">
.tiptap-editor {
  border: 1px solid var(--puyu-border-color);
  border-radius: var(--puyu-border-radius);
  overflow: hidden;
}

.editor-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.75rem;
  background-color: #f9f9f9;
  border-bottom: 1px solid var(--puyu-border-color);
}

.toolbar-group {
  display: flex;
  gap: 0.25rem;
}

.toolbar-divider {
  width: 1px;
  background-color: var(--puyu-border-color);
  margin: 0 0.25rem;
}

.toolbar-button {
  padding: 0.5rem 0.75rem;
  background-color: white;
  border: 1px solid var(--puyu-border-color);
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all var(--puyu-transition-speed) ease;
  
  &:hover {
    background-color: #f5f5f5;
  }
  
  &.is-active {
    background-color: var(--puyu-accent-color);
    color: white;
    border-color: var(--puyu-accent-color);
  }
}

.editor-content {
  padding: 1.5rem;
  min-height: 400px;
  
  :deep(.ProseMirror) {
    outline: none;
    
    > * + * {
      margin-top: 0.75em;
    }
    
    h1, h2, h3, h4, h5, h6 {
      line-height: 1.3;
      font-weight: 600;
      color: var(--puyu-heading-text);
    }
    
    h1 { font-size: 2rem; }
    h2 { font-size: 1.75rem; }
    h3 { font-size: 1.5rem; }
    h4 { font-size: 1.25rem; }
    h5 { font-size: 1.125rem; }
    h6 { font-size: 1rem; }
    
    code {
      background-color: #f5f5f5;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-family: 'Monaco', 'Menlo', monospace;
      font-size: 0.875em;
    }
    
    pre {
      background-color: #f5f5f5;
      padding: 1rem;
      border-radius: var(--puyu-border-radius);
      overflow-x: auto;
      
      code {
        background: none;
        padding: 0;
      }
    }
    
    blockquote {
      border-left: 4px solid var(--puyu-accent-color);
      padding-left: 1rem;
      font-style: italic;
      color: #666;
    }
    
    ul, ol {
      padding-left: 2rem;
    }
    
    hr {
      border: none;
      border-top: 1px solid var(--puyu-border-color);
      margin: 2rem 0;
    }
    
    img {
      max-width: 100%;
      height: auto;
      border-radius: var(--puyu-border-radius);
    }
    
    a {
      color: var(--puyu-accent-color);
      text-decoration: none;
      
      &:hover {
        text-decoration: underline;
      }
    }
  }
}
</style>

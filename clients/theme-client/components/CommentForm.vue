<template>
  <form @submit.prevent="handleSubmit" class="comment-form">
    <textarea
      v-model="content"
      class="comment-textarea"
      :placeholder="placeholder"
      rows="4"
      required
    ></textarea>
    <div class="form-actions">
      <button
        v-if="parentId"
        type="button"
        class="cancel-button"
        @click="$emit('cancel')"
      >
        取消
      </button>
      <button
        type="submit"
        class="submit-button"
        :disabled="submitting || !content.trim()"
      >
        {{ submitting ? '发布中...' : '发布评论' }}
      </button>
    </div>
    <p v-if="submitError" class="error-message">{{ submitError }}</p>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useMutation } from '@vue/apollo-composable';
import gql from 'graphql-tag';

interface Props {
  postId: string;
  parentId?: string | null;
  placeholder?: string;
}

interface Emits {
  (e: 'submitted'): void;
  (e: 'cancel'): void;
}

const props = withDefaults(defineProps<Props>(), {
  parentId: null,
  placeholder: '写下你的评论...',
});

const emit = defineEmits<Emits>();

const content = ref('');
const submitting = ref(false);
const submitError = ref('');

// GraphQL 创建评论 Mutation
const CREATE_COMMENT_MUTATION = gql`
  mutation CreateComment($input: CreateCommentInput!) {
    createComment(input: $input) {
      id
      content
      createdAt
    }
  }
`;

const { mutate: createComment } = useMutation(CREATE_COMMENT_MUTATION);

// 处理提交
const handleSubmit = async () => {
  if (!content.value.trim()) return;

  submitting.value = true;
  submitError.value = '';

  try {
    const result = await createComment({
      input: {
        postId: props.postId,
        parentId: props.parentId,
        content: content.value.trim(),
      },
    });

    console.log('评论创建结果:', result);

    // 检查是否有错误
    if (result?.errors && result.errors.length > 0) {
      console.error('评论创建错误:', result.errors);
      submitError.value = result.errors[0].message || '发布评论失败，请重试';
      return;
    }

    // 清空表单
    content.value = '';
    
    // 通知父组件
    emit('submitted');
  } catch (error: any) {
    console.error('评论创建异常:', error);
    submitError.value = error.message || '发布评论失败，请重试';
  } finally {
    submitting.value = false;
  }
};
</script>

<style scoped lang="scss">
.comment-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.comment-textarea {
  width: 100%;
  padding: 0.75rem;
  font-size: 0.875rem;
  line-height: 1.6;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  resize: vertical;
  font-family: inherit;
  outline: none;
  transition: border-color 0.2s;

  &:focus {
    border-color: var(--accent-color, #3A5F5B);
  }

  &::placeholder {
    color: #9ca3af;
  }
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.cancel-button,
.submit-button {
  padding: 0.5rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.cancel-button {
  background: #f3f4f6;
  color: #6b7280;

  &:hover:not(:disabled) {
    background: #e5e7eb;
  }
}

.submit-button {
  background: var(--accent-color, #3A5F5B);
  color: white;

  &:hover:not(:disabled) {
    background: var(--accent-color-dark, #2d4a47);
  }
}

.error-message {
  color: #dc2626;
  font-size: 0.75rem;
  margin: 0;
}
</style>

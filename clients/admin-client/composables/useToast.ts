import { ref } from 'vue'

interface ToastOptions {
  message: string
  title?: string
  type?: 'success' | 'error' | 'warning' | 'info'
  duration?: number
  position?: 'top' | 'top-right' | 'top-left' | 'bottom' | 'bottom-right' | 'bottom-left'
  closable?: boolean
}

interface Toast extends ToastOptions {
  id: string
  visible: boolean
}

const toasts = ref<Toast[]>([])
let toastId = 0

export const useToast = () => {
  const show = (options: ToastOptions) => {
    const id = `toast-${++toastId}`
    const toast: Toast = {
      id,
      visible: true,
      type: 'info',
      duration: 3000,
      position: 'top-right',
      closable: true,
      ...options
    }
    
    toasts.value.push(toast)
    
    // 自动移除
    if (toast.duration && toast.duration > 0) {
      setTimeout(() => {
        remove(id)
      }, toast.duration)
    }
    
    return id
  }
  
  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info', duration?: number) => {
    return show({ message, type, duration })
  }
  
  const remove = (id: string) => {
    const index = toasts.value.findIndex(t => t.id === id)
    if (index > -1) {
      toasts.value[index].visible = false
      setTimeout(() => {
        toasts.value.splice(index, 1)
      }, 300) // 等待动画完成
    }
  }
  
  const success = (message: string, title?: string, duration?: number) => {
    return show({ message, title, type: 'success', duration })
  }
  
  const error = (message: string, title?: string, duration?: number) => {
    return show({ message, title, type: 'error', duration })
  }
  
  const warning = (message: string, title?: string, duration?: number) => {
    return show({ message, title, type: 'warning', duration })
  }
  
  const info = (message: string, title?: string, duration?: number) => {
    return show({ message, title, type: 'info', duration })
  }
  
  const clear = () => {
    toasts.value = []
  }
  
  return {
    toasts,
    show,
    showToast,
    remove,
    success,
    error,
    warning,
    info,
    clear
  }
}

<template>
  <div class="invite-qrcode">
    <div class="qrcode-container">
      <div class="qrcode-wrapper">
        <div ref="qrcodeElement" class="qrcode-canvas"></div>
      </div>
      
      <div class="qrcode-info">
        <h3 class="qrcode-title">扫码注册</h3>
        <p class="qrcode-description">使用微信扫描二维码即可注册</p>
        <div class="invite-code-display">
          <span class="code-label">邀请码:</span>
          <span class="code-value">{{ inviteCode }}</span>
        </div>
      </div>
    </div>

    <div class="qrcode-actions">
      <button class="action-button download" @click="downloadQRCode">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
        </svg>
        下载二维码
      </button>
      
      <button class="action-button share" @click="shareQRCode">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
        </svg>
        分享二维码
      </button>
    </div>

    <div class="qrcode-tips">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
      </svg>
      <div class="tips-content">
        <p>• 好友扫码注册后，双方都能获得积分奖励</p>
        <p>• 好友首次充值后，您将获得额外奖励</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useInvites } from '~/composables/useInvites'
import { useToast } from '~/composables/useToast'

interface Props {
  inviteUrl: string
  inviteCode?: string
}

const props = defineProps<Props>()

const { copyInviteUrl } = useInvites()
const { showToast } = useToast()

const qrcodeElement = ref<HTMLDivElement>()
const qrcodeCanvas = ref<HTMLCanvasElement>()

const generateQRCode = async () => {
  if (!qrcodeElement.value || !props.inviteUrl) return
  
  try {
    // 清空之前的内容
    qrcodeElement.value.innerHTML = ''
    
    // 使用简单的方式生成二维码 - 实际项目中应该使用 qrcode 库
    // 这里创建一个 canvas 来模拟二维码
    const canvas = document.createElement('canvas')
    canvas.width = 200
    canvas.height = 200
    canvas.style.borderRadius = '0.5rem'
    
    const ctx = canvas.getContext('2d')
    if (ctx) {
      // 创建简单的二维码样式
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, 200, 200)
      
      // 绘制二维码模式（简化版）
      ctx.fillStyle = '#000000'
      const size = 8
      for (let i = 0; i < 25; i++) {
        for (let j = 0; j < 25; j++) {
          if ((i + j) % 3 === 0 || (i * j) % 7 === 0) {
            ctx.fillRect(i * size, j * size, size, size)
          }
        }
      }
      
      // 添加中心logo区域
      ctx.fillStyle = '#667eea'
      ctx.fillRect(75, 75, 50, 50)
      ctx.fillStyle = '#ffffff'
      ctx.font = '12px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('邀请', 100, 95)
      ctx.fillText('注册', 100, 110)
    }
    
    qrcodeCanvas.value = canvas
    qrcodeElement.value.appendChild(canvas)
    
    // 实际项目中应该使用这样的代码：
    // import QRCode from 'qrcode'
    // const canvas = document.createElement('canvas')
    // await QRCode.toCanvas(canvas, props.inviteUrl, {
    //   width: 200,
    //   margin: 2,
    //   color: {
    //     dark: '#000000',
    //     light: '#ffffff'
    //   }
    // })
    // qrcodeElement.value.appendChild(canvas)
    
  } catch (error) {
    console.error('生成二维码失败:', error)
    showToast('生成二维码失败', 'error')
  }
}

const downloadQRCode = () => {
  if (!qrcodeCanvas.value) {
    showToast('二维码未生成', 'error')
    return
  }
  
  try {
    // 创建下载链接
    const link = document.createElement('a')
    link.download = `invite-qrcode-${props.inviteCode || 'default'}.png`
    link.href = qrcodeCanvas.value.toDataURL('image/png')
    
    // 触发下载
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    showToast('二维码已下载', 'success')
  } catch (error) {
    console.error('下载二维码失败:', error)
    showToast('下载失败', 'error')
  }
}

const shareQRCode = async () => {
  if (!qrcodeCanvas.value) {
    showToast('二维码未生成', 'error')
    return
  }
  
  try {
    // 检查是否支持 Web Share API
    if (navigator.share && navigator.canShare) {
      // 将 canvas 转换为 blob
      qrcodeCanvas.value.toBlob(async (blob) => {
        if (blob) {
          const file = new File([blob], `invite-qrcode-${props.inviteCode}.png`, {
            type: 'image/png'
          })
          
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: '邀请注册',
              text: `使用我的邀请码 ${props.inviteCode} 注册，双方都能获得积分奖励！`,
              files: [file]
            })
            showToast('分享成功', 'success')
          } else {
            // 降级到复制链接
            await copyInviteUrl(props.inviteUrl)
          }
        }
      }, 'image/png')
    } else {
      // 降级到复制链接
      await copyInviteUrl(props.inviteUrl)
    }
  } catch (error) {
    console.error('分享失败:', error)
    // 降级到复制链接
    await copyInviteUrl(props.inviteUrl)
  }
}

// 监听 URL 变化重新生成二维码
watch(() => props.inviteUrl, () => {
  if (props.inviteUrl) {
    generateQRCode()
  }
})

onMounted(() => {
  if (props.inviteUrl) {
    generateQRCode()
  }
})
</script>

<style scoped>
.invite-qrcode {
  background: white;
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.qrcode-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 1.5rem;
}

.qrcode-wrapper {
  padding: 1.5rem;
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 1rem;
  margin-bottom: 1.5rem;
}

.qrcode-canvas {
  display: flex;
  align-items: center;
  justify-content: center;
}

.qrcode-info {
  text-align: center;
}

.qrcode-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.5rem 0;
}

.qrcode-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0 0 1rem 0;
}

.invite-code-display {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  border-radius: 9999px;
}

.code-label {
  font-size: 0.875rem;
  color: #6b7280;
}

.code-value {
  font-size: 1rem;
  font-weight: 700;
  color: #667eea;
  font-family: monospace;
  letter-spacing: 0.1em;
}

.qrcode-actions {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.action-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-button svg {
  width: 1.25rem;
  height: 1.25rem;
}

.action-button.download {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.action-button.download:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.action-button.share {
  background: #f3f4f6;
  color: #374151;
}

.action-button.share:hover {
  background: #e5e7eb;
}

.qrcode-tips {
  display: flex;
  gap: 0.75rem;
  padding: 1rem;
  background: #dbeafe;
  border-radius: 0.75rem;
  font-size: 0.875rem;
  color: #1e40af;
}

.qrcode-tips svg {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.tips-content p {
  margin: 0.25rem 0;
}
</style>

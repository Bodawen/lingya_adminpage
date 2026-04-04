<template>
  <div class="system-status" v-if="showStatus">
    <div class="status-bar">
      <!-- 微信小程序连接状态 -->
      <div class="status-item" :class="wechatStatus.type">
        <el-icon><Connection /></el-icon>
        <span>小程序: {{ wechatStatus.text }}</span>
      </div>
      
      <!-- 数据同步状态 -->
      <div class="status-item" :class="syncStatus.type">
        <el-icon><Refresh /></el-icon>
        <span>同步: {{ syncStatus.text }}</span>
      </div>
      
      <!-- 系统环境 -->
      <div class="status-item" :class="envStatus.type">
        <el-icon><Monitor /></el-icon>
        <span>{{ envStatus.text }}</span>
      </div>
      
      <!-- 最后更新时间 -->
      <div class="status-item info">
        <el-icon><Clock /></el-icon>
        <span>{{ lastUpdateTime }}</span>
      </div>
      
      <!-- 关闭按钮 -->
      <div class="status-close" @click="hideStatus">
        <el-icon><Close /></el-icon>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { Connection, Refresh, Monitor, Clock, Close } from '@element-plus/icons-vue'
import { detectWechatEnvironment } from '@/config/wechat'
import dayjs from 'dayjs'

// 响应式数据
const showStatus = ref(true)
const lastUpdateTime = ref('')
let updateTimer: NodeJS.Timeout | null = null

const wechatStatus = reactive({
  type: 'success',
  text: '已连接'
})

const syncStatus = reactive({
  type: 'success', 
  text: '正常'
})

const envStatus = reactive({
  type: 'info',
  text: '开发环境'
})

// 方法
const updateStatus = () => {
  const env = detectWechatEnvironment()
  
  // 更新环境状态
  if (env.isDevelopment) {
    envStatus.type = 'warning'
    envStatus.text = '开发环境'
  } else if (env.isMiniProgram) {
    envStatus.type = 'success'
    envStatus.text = '小程序环境'
  } else {
    envStatus.type = 'info'
    envStatus.text = '生产环境'
  }
  
  // 模拟检查微信连接状态
  const isConnected = Math.random() > 0.1 // 90%概率连接正常
  wechatStatus.type = isConnected ? 'success' : 'error'
  wechatStatus.text = isConnected ? '已连接' : '连接异常'
  
  // 模拟检查同步状态
  const isSyncing = Math.random() > 0.8 // 20%概率正在同步
  if (isSyncing) {
    syncStatus.type = 'warning'
    syncStatus.text = '同步中'
  } else {
    syncStatus.type = 'success'
    syncStatus.text = '正常'
  }
  
  // 更新时间
  lastUpdateTime.value = dayjs().format('HH:mm:ss')
}

const hideStatus = () => {
  // 移除隐藏功能，状态栏始终显示
  // showStatus.value = false
  // localStorage.setItem('hideSystemStatus', 'true')
}

const startAutoUpdate = () => {
  updateStatus()
  updateTimer = setInterval(updateStatus, 30000) // 每30秒更新一次
}

const stopAutoUpdate = () => {
  if (updateTimer) {
    clearInterval(updateTimer)
    updateTimer = null
  }
}

// 生命周期
onMounted(() => {
  // 状态栏始终显示，不检查localStorage
  showStatus.value = true
  startAutoUpdate()
})

onUnmounted(() => {
  stopAutoUpdate()
})
</script>

<style scoped>
.system-status {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.status-bar {
  display: flex;
  align-items: center;
  padding: 8px 20px;
  gap: 24px;
  font-size: 12px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.status-item.success {
  color: #67c23a;
  background: rgba(103, 194, 58, 0.1);
}

.status-item.warning {
  color: #e6a23c;
  background: rgba(230, 162, 60, 0.1);
}

.status-item.error {
  color: #f56c6c;
  background: rgba(245, 108, 108, 0.1);
}

.status-item.info {
  color: #909399;
  background: rgba(144, 147, 153, 0.1);
}

.status-close {
  margin-left: auto;
  padding: 4px;
  cursor: pointer;
  color: #909399;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.status-close:hover {
  color: #f56c6c;
  background: rgba(245, 108, 108, 0.1);
}

/* 状态栏现在是相对定位，不需要额外间距 */

@media (max-width: 768px) {
  .status-bar {
    flex-wrap: wrap;
    gap: 12px;
    padding: 6px 16px;
  }
  
  .status-item {
    font-size: 11px;
  }
}
</style>
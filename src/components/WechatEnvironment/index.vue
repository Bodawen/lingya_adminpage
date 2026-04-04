<template>
  <div class="wechat-environment">
    <!-- 环境信息显示 -->
    <el-alert
      v-if="showEnvironmentInfo"
      :title="environmentTitle"
      :type="environmentType"
      :closable="true"
      show-icon
      class="environment-alert"
      @close="hideEnvironmentInfo"
    >
      <template #default>
        <div class="environment-details">
          <p><strong>运行环境:</strong> {{ environmentInfo.environment }}</p>
          <p><strong>平台:</strong> {{ environmentInfo.platform }}</p>
          <p><strong>微信环境:</strong> {{ environmentInfo.isWechat ? '是' : '否' }}</p>
          <p><strong>小程序环境:</strong> {{ environmentInfo.isMiniProgram ? '是' : '否' }}</p>
          <p v-if="environmentInfo.cloudConfig"><strong>云函数配置:</strong> 已加载</p>
        </div>
      </template>
    </el-alert>

    <!-- 兼容性检查 -->
    <el-card v-if="showCompatibilityCheck" class="compatibility-card">
      <template #header>
        <span>微信小程序兼容性检查</span>
      </template>
      
      <div class="compatibility-items">
        <div
          v-for="item in compatibilityItems"
          :key="item.name"
          class="compatibility-item"
        >
          <div class="item-info">
            <span class="item-name">{{ item.name }}</span>
            <span class="item-desc">{{ item.description }}</span>
          </div>
          <div class="item-status">
            <el-tag :type="item.status === 'pass' ? 'success' : item.status === 'warning' ? 'warning' : 'danger'">
              {{ getStatusText(item.status) }}
            </el-tag>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 云函数连接状态 -->
    <el-card v-if="showCloudStatus" class="cloud-status-card">
      <template #header>
        <div class="card-header">
          <span>云函数连接状态</span>
          <el-button size="small" @click="checkCloudFunctions">
            <el-icon><Refresh /></el-icon>
            检查连接
          </el-button>
        </div>
      </template>
      
      <div class="cloud-functions">
        <div
          v-for="func in cloudFunctions"
          :key="func.name"
          class="cloud-function-item"
        >
          <div class="function-info">
            <span class="function-name">{{ func.name }}</span>
            <span class="function-desc">{{ func.description }}</span>
          </div>
          <div class="function-status">
            <el-tag :type="getCloudStatusType(func.status)">
              {{ getCloudStatusText(func.status) }}
            </el-tag>
            <span class="response-time" v-if="func.responseTime">
              {{ func.responseTime }}ms
            </span>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { detectWechatEnvironment, WECHAT_CLOUD_CONFIG } from '@/config/wechat'

interface Props {
  showEnvironmentInfo?: boolean
  showCompatibilityCheck?: boolean
  showCloudStatus?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showEnvironmentInfo: true,
  showCompatibilityCheck: false, // 默认隐藏，避免界面过于复杂
  showCloudStatus: true
})

// 控制显示状态
const showEnvInfo = ref(true)

// 响应式数据
const environmentInfo = reactive({
  isWechat: false,
  isMiniProgram: false,
  isDevelopment: false,
  environment: '',
  platform: '',
  cloudConfig: false
})

const compatibilityItems = ref([
  {
    name: 'API兼容性',
    description: '检查管理员API与小程序云函数的兼容性',
    status: 'pass'
  },
  {
    name: '数据格式',
    description: '验证数据格式是否符合小程序要求',
    status: 'pass'
  },
  {
    name: '文件上传',
    description: '检查文件上传功能与云存储的兼容性',
    status: 'warning'
  },
  {
    name: '权限验证',
    description: '验证权限系统与小程序用户系统的集成',
    status: 'pass'
  }
])

const cloudFunctions = ref([
  {
    name: 'admin-auth',
    description: '管理员认证',
    status: 'connected',
    responseTime: 120
  },
  {
    name: 'content-admin',
    description: '内容管理',
    status: 'connected',
    responseTime: 85
  },
  {
    name: 'user-admin',
    description: '用户管理',
    status: 'connected',
    responseTime: 95
  },
  {
    name: 'question-admin',
    description: '题库管理',
    status: 'disconnected',
    responseTime: null
  },
  {
    name: 'system-admin',
    description: '系统管理',
    status: 'connected',
    responseTime: 110
  }
])

// 计算属性
const environmentTitle = computed(() => {
  if (environmentInfo.isMiniProgram) {
    return '微信小程序环境'
  } else if (environmentInfo.isWechat) {
    return '微信浏览器环境'
  } else if (environmentInfo.isDevelopment) {
    return '开发环境'
  } else {
    return '生产环境'
  }
})

const environmentType = computed(() => {
  if (environmentInfo.isMiniProgram) {
    return 'success'
  } else if (environmentInfo.isWechat) {
    return 'info'
  } else if (environmentInfo.isDevelopment) {
    return 'warning'
  } else {
    return 'info'
  }
})

// 方法
const initEnvironmentInfo = () => {
  const envInfo = detectWechatEnvironment()
  
  Object.assign(environmentInfo, {
    ...envInfo,
    platform: navigator.platform,
    cloudConfig: !!WECHAT_CLOUD_CONFIG
  })
}

const checkCloudFunctions = async () => {
  ElMessage.info('正在检查云函数连接状态...')
  
  // 模拟检查过程
  for (const func of cloudFunctions.value) {
    func.status = 'checking'
    
    // 模拟网络请求
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 随机设置状态
    const statuses = ['connected', 'disconnected', 'error']
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)]
    
    func.status = randomStatus
    func.responseTime = randomStatus === 'connected' ? Math.floor(Math.random() * 200) + 50 : null
  }
  
  ElMessage.success('云函数连接状态检查完成')
}

const getStatusText = (status: string) => {
  const statusTexts = {
    pass: '通过',
    warning: '警告',
    fail: '失败'
  }
  return statusTexts[status] || status
}

const getCloudStatusType = (status: string) => {
  const statusTypes = {
    connected: 'success',
    disconnected: 'danger',
    checking: 'warning',
    error: 'danger'
  }
  return statusTypes[status] || 'info'
}

const getCloudStatusText = (status: string) => {
  const statusTexts = {
    connected: '已连接',
    disconnected: '未连接',
    checking: '检查中',
    error: '错误'
  }
  return statusTexts[status] || status
}

const hideEnvironmentInfo = () => {
  showEnvInfo.value = false
  // 可以保存到本地存储，记住用户的选择
  localStorage.setItem('hideWechatEnvInfo', 'true')
}

// 自动检查云函数状态（每5分钟）
const startAutoCheck = () => {
  setInterval(() => {
    checkCloudFunctions()
  }, 5 * 60 * 1000) // 5分钟检查一次
}

// 生命周期
onMounted(() => {
  initEnvironmentInfo()
  
  // 检查用户是否之前隐藏了环境信息
  const hideEnvInfo = localStorage.getItem('hideWechatEnvInfo')
  if (hideEnvInfo === 'true') {
    showEnvInfo.value = false
  }
  
  // 启动自动检查（仅在生产环境）
  if (!environmentInfo.isDevelopment) {
    startAutoCheck()
  }
})
</script>

<style scoped>
.wechat-environment {
  margin-bottom: 20px;
}

.environment-alert {
  margin-bottom: 20px;
}

.environment-details p {
  margin: 4px 0;
  font-size: 14px;
}

.compatibility-card,
.cloud-status-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.compatibility-items,
.cloud-functions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 12px;
}

.compatibility-item,
.cloud-function-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.item-info,
.function-info {
  flex: 1;
}

.item-name,
.function-name {
  display: block;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.item-desc,
.function-desc {
  display: block;
  font-size: 12px;
  color: #909399;
}

.item-status,
.function-status {
  display: flex;
  align-items: center;
  gap: 8px;
}

.response-time {
  font-size: 12px;
  color: #909399;
}

@media (max-width: 768px) {
  .compatibility-item,
  .cloud-function-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .item-status,
  .function-status {
    align-self: flex-end;
  }
}
</style>
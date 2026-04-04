<template>
  <div class="header-actions">
    <!-- 全屏切换 -->
    <el-tooltip content="全屏" placement="bottom">
      <el-button type="text" class="action-button" @click="toggleFullscreen">
        <el-icon>
          <FullScreen v-if="!isFullscreen" />
          <Aim v-else />
        </el-icon>
      </el-button>
    </el-tooltip>
    
    <!-- 主题切换 -->
    <el-tooltip content="切换主题" placement="bottom">
      <el-button type="text" class="action-button" @click="toggleTheme">
        <el-icon>
          <Sunny v-if="isDark" />
          <Moon v-else />
        </el-icon>
      </el-button>
    </el-tooltip>
    
    <!-- 消息通知 -->
    <el-badge :value="notificationCount" :hidden="notificationCount === 0" class="notification-badge">
      <el-button type="text" class="action-button" @click="showNotifications">
        <el-icon><Bell /></el-icon>
      </el-button>
    </el-badge>
    
    <!-- 语言切换 -->
    <el-dropdown @command="changeLanguage">
      <el-button type="text" class="action-button">
        <el-icon><Globe /></el-icon>
      </el-button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="zh-CN" :class="{ active: currentLang === 'zh-CN' }">
            简体中文
          </el-dropdown-item>
          <el-dropdown-item command="en-US" :class="{ active: currentLang === 'en-US' }">
            English
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    
    <!-- 用户菜单 -->
    <el-dropdown class="user-dropdown" @command="handleUserCommand">
      <div class="user-info">
        <el-avatar :src="userInfo?.avatar" :size="32" class="user-avatar">
          <el-icon><User /></el-icon>
        </el-avatar>
        <div v-if="!isMobile" class="user-details">
          <span class="user-name">{{ userInfo?.name || '管理员' }}</span>
          <span class="user-role">{{ getRoleName(userInfo?.role) }}</span>
        </div>
        <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
      </div>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="profile">
            <el-icon><User /></el-icon>
            个人资料
          </el-dropdown-item>
          <el-dropdown-item command="settings">
            <el-icon><Setting /></el-icon>
            系统设置
          </el-dropdown-item>
          <el-dropdown-item divided command="logout">
            <el-icon><SwitchButton /></el-icon>
            退出登录
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    
    <!-- 通知抽屉 -->
    <NotificationDrawer v-model="notificationDrawerVisible" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  FullScreen,
  Aim,
  Sunny,
  Moon,
  Bell,
  Globe,
  User,
  ArrowDown,
  Setting,
  SwitchButton
} from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import NotificationDrawer from './NotificationDrawer.vue'

const router = useRouter()
const authStore = useAuthStore()

// 响应式数据
const isFullscreen = ref(false)
const isDark = ref(false)
const notificationCount = ref(3)
const notificationDrawerVisible = ref(false)
const currentLang = ref('zh-CN')
const isMobile = ref(false)

// 计算属性
const userInfo = computed(() => authStore.adminInfo)

// 方法
const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
    isFullscreen.value = true
  } else {
    document.exitFullscreen()
    isFullscreen.value = false
  }
}

const toggleTheme = () => {
  isDark.value = !isDark.value
  document.documentElement.classList.toggle('dark', isDark.value)
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
  ElMessage.success(`已切换到${isDark.value ? '深色' : '浅色'}主题`)
}

const showNotifications = () => {
  notificationDrawerVisible.value = true
}

const changeLanguage = (lang: string) => {
  currentLang.value = lang
  localStorage.setItem('language', lang)
  ElMessage.success(`语言已切换为${lang === 'zh-CN' ? '简体中文' : 'English'}`)
}

const handleUserCommand = async (command: string) => {
  switch (command) {
    case 'profile':
      router.push('/profile')
      break
    case 'settings':
      router.push('/system/config')
      break
    case 'logout':
      await handleLogout()
      break
  }
}

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要退出登录吗？',
      '退出确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    authStore.logout()
    ElMessage.success('已退出登录')
    router.push('/login')
  } catch {
    // 用户取消
  }
}

const getRoleName = (roleCode?: string) => {
  const roleNames = {
    super_admin: '超级管理员',
    admin: '管理员',
    editor: '编辑员',
    viewer: '查看员'
  }
  return roleNames[roleCode as keyof typeof roleNames] || '用户'
}

const handleResize = () => {
  isMobile.value = window.innerWidth <= 768
}

// 监听全屏状态变化
const handleFullscreenChange = () => {
  isFullscreen.value = !!document.fullscreenElement
}

// 生命周期
onMounted(() => {
  // 恢复主题设置
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme) {
    isDark.value = savedTheme === 'dark'
    document.documentElement.classList.toggle('dark', isDark.value)
  }
  
  // 恢复语言设置
  const savedLang = localStorage.getItem('language')
  if (savedLang) {
    currentLang.value = savedLang
  }
  
  // 监听全屏变化
  document.addEventListener('fullscreenchange', handleFullscreenChange)
  
  // 监听屏幕尺寸变化
  handleResize()
  window.addEventListener('resize', handleResize)
})
</script>

<style scoped>
.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-button {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--aisn-text-secondary);
  transition: all 0.3s ease;
}

.action-button:hover {
  background: var(--aisn-bg-secondary);
  color: var(--aisn-primary);
}

.notification-badge {
  margin-right: 8px;
}

.user-dropdown {
  cursor: pointer;
  margin-left: 8px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 20px;
  transition: background-color 0.3s ease;
}

.user-info:hover {
  background: var(--aisn-bg-secondary);
}

.user-avatar {
  border: 2px solid var(--aisn-border-light);
}

.user-details {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.user-name {
  font-size: 14px;
  color: var(--aisn-text-primary);
  font-weight: 500;
  line-height: 1.2;
}

.user-role {
  font-size: 12px;
  color: var(--aisn-text-tertiary);
  line-height: 1.2;
}

.dropdown-icon {
  font-size: 12px;
  color: var(--aisn-text-tertiary);
  transition: transform 0.3s ease;
}

.user-dropdown:hover .dropdown-icon {
  transform: rotate(180deg);
}

/* 下拉菜单样式 */
:deep(.el-dropdown-menu__item.active) {
  color: var(--aisn-primary);
  background-color: rgba(255, 107, 53, 0.1);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-actions {
    gap: 4px;
  }
  
  .action-button {
    width: 36px;
    height: 36px;
  }
  
  .user-info {
    padding: 6px 8px;
  }
}
</style>
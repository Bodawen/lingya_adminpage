<template>
  <el-drawer
    v-model="visible"
    title="消息通知"
    direction="rtl"
    size="400px"
    class="notification-drawer"
  >
    <template #header>
      <div class="drawer-header">
        <span class="drawer-title">消息通知</span>
        <div class="header-actions">
          <el-button type="text" size="small" @click="markAllAsRead">
            全部已读
          </el-button>
          <el-button type="text" size="small" @click="clearAll">
            清空
          </el-button>
        </div>
      </div>
    </template>
    
    <div class="notification-content">
      <!-- 通知筛选 -->
      <div class="notification-filter">
        <el-tabs v-model="activeTab" @tab-change="handleTabChange">
          <el-tab-pane label="全部" name="all">
            <template #label>
              全部
              <el-badge
                v-if="allNotifications.length > 0"
                :value="allNotifications.length"
                :max="99"
                class="tab-badge"
              />
            </template>
          </el-tab-pane>
          <el-tab-pane label="未读" name="unread">
            <template #label>
              未读
              <el-badge
                v-if="unreadCount > 0"
                :value="unreadCount"
                :max="99"
                class="tab-badge"
              />
            </template>
          </el-tab-pane>
          <el-tab-pane label="系统" name="system">
            <template #label>
              系统
              <el-badge
                v-if="systemNotifications.length > 0"
                :value="systemNotifications.length"
                :max="99"
                class="tab-badge"
              />
            </template>
          </el-tab-pane>
        </el-tabs>
      </div>
      
      <!-- 通知列表 -->
      <div class="notification-list">
        <div
          v-for="notification in filteredNotifications"
          :key="notification.id"
          class="notification-item"
          :class="{
            unread: !notification.read,
            [`type-${notification.type}`]: true
          }"
          @click="handleNotificationClick(notification)"
        >
          <div class="notification-icon">
            <el-icon>
              <component :is="getNotificationIcon(notification.type)" />
            </el-icon>
          </div>
          
          <div class="notification-content">
            <h4 class="notification-title">{{ notification.title }}</h4>
            <p class="notification-message">{{ notification.message }}</p>
            <div class="notification-meta">
              <span class="notification-time">{{ formatTime(notification.time) }}</span>
              <el-tag
                :type="getNotificationTagType(notification.type)"
                size="small"
                class="notification-tag"
              >
                {{ getNotificationTypeText(notification.type) }}
              </el-tag>
            </div>
          </div>
          
          <div class="notification-actions">
            <el-button
              v-if="!notification.read"
              type="text"
              size="small"
              @click.stop="markAsRead(notification.id)"
            >
              标记已读
            </el-button>
            <el-button
              type="text"
              size="small"
              class="delete-button"
              @click.stop="deleteNotification(notification.id)"
            >
              删除
            </el-button>
          </div>
        </div>
        
        <!-- 空状态 -->
        <div v-if="filteredNotifications.length === 0" class="empty-notifications">
          <el-empty :description="getEmptyDescription()" />
        </div>
      </div>
      
      <!-- 加载更多 -->
      <div v-if="hasMore" class="load-more">
        <el-button :loading="loading" @click="loadMore">
          加载更多
        </el-button>
      </div>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  InfoFilled,
  SuccessFilled,
  WarningFilled,
  CircleCloseFilled,
  Bell,
  User,
  ShoppingCart,
  Document
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'

interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  category: 'system' | 'user' | 'order' | 'content'
  read: boolean
  time: Date
  data?: any
}

interface Props {
  modelValue: boolean
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 响应式数据
const activeTab = ref('all')
const loading = ref(false)
const hasMore = ref(true)

// 模拟通知数据
const allNotifications = ref<Notification[]>([
  {
    id: '1',
    title: '系统更新通知',
    message: '系统将在今晚23:00进行维护更新，预计耗时2小时',
    type: 'info',
    category: 'system',
    read: false,
    time: new Date(Date.now() - 5 * 60 * 1000)
  },
  {
    id: '2',
    title: '新用户注册',
    message: '用户"张三"已成功注册，请及时审核',
    type: 'success',
    category: 'user',
    read: false,
    time: new Date(Date.now() - 15 * 60 * 1000)
  },
  {
    id: '3',
    title: '订单异常',
    message: '订单#12345支付异常，请及时处理',
    type: 'warning',
    category: 'order',
    read: true,
    time: new Date(Date.now() - 30 * 60 * 1000)
  },
  {
    id: '4',
    title: '内容审核失败',
    message: '文章"AI在职业规划中的应用"审核未通过',
    type: 'error',
    category: 'content',
    read: false,
    time: new Date(Date.now() - 60 * 60 * 1000)
  }
])

// 计算属性
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const unreadCount = computed(() => {
  return allNotifications.value.filter(n => !n.read).length
})

const systemNotifications = computed(() => {
  return allNotifications.value.filter(n => n.category === 'system')
})

const filteredNotifications = computed(() => {
  switch (activeTab.value) {
    case 'unread':
      return allNotifications.value.filter(n => !n.read)
    case 'system':
      return systemNotifications.value
    default:
      return allNotifications.value
  }
})

// 方法
const handleTabChange = (tabName: string) => {
  activeTab.value = tabName
}

const handleNotificationClick = (notification: Notification) => {
  // 标记为已读
  if (!notification.read) {
    markAsRead(notification.id)
  }
  
  // 根据通知类型跳转到相应页面
  // 这里可以添加路由跳转逻辑
  console.log('Notification clicked:', notification)
}

const markAsRead = (id: string) => {
  const notification = allNotifications.value.find(n => n.id === id)
  if (notification) {
    notification.read = true
    ElMessage.success('已标记为已读')
  }
}

const markAllAsRead = () => {
  allNotifications.value.forEach(n => {
    n.read = true
  })
  ElMessage.success('全部消息已标记为已读')
}

const deleteNotification = async (id: string) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这条通知吗？',
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const index = allNotifications.value.findIndex(n => n.id === id)
    if (index > -1) {
      allNotifications.value.splice(index, 1)
      ElMessage.success('通知已删除')
    }
  } catch {
    // 用户取消
  }
}

const clearAll = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要清空所有通知吗？此操作不可恢复。',
      '清空确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    allNotifications.value = []
    ElMessage.success('所有通知已清空')
  } catch {
    // 用户取消
  }
}

const loadMore = () => {
  loading.value = true
  // 模拟加载更多
  setTimeout(() => {
    loading.value = false
    hasMore.value = false
    ElMessage.info('没有更多通知了')
  }, 1000)
}

const getNotificationIcon = (type: string) => {
  const iconMap = {
    info: InfoFilled,
    success: SuccessFilled,
    warning: WarningFilled,
    error: CircleCloseFilled
  }
  return iconMap[type as keyof typeof iconMap] || InfoFilled
}

const getNotificationTagType = (type: string) => {
  const tagTypeMap = {
    info: 'info',
    success: 'success',
    warning: 'warning',
    error: 'danger'
  }
  return tagTypeMap[type as keyof typeof tagTypeMap] || 'info'
}

const getNotificationTypeText = (type: string) => {
  const typeTextMap = {
    info: '信息',
    success: '成功',
    warning: '警告',
    error: '错误'
  }
  return typeTextMap[type as keyof typeof typeTextMap] || '信息'
}

const getEmptyDescription = () => {
  switch (activeTab.value) {
    case 'unread':
      return '暂无未读通知'
    case 'system':
      return '暂无系统通知'
    default:
      return '暂无通知'
  }
}

const formatTime = (time: Date) => {
  const now = dayjs()
  const target = dayjs(time)
  const diff = now.diff(target, 'minute')
  
  if (diff < 1) {
    return '刚刚'
  } else if (diff < 60) {
    return `${diff}分钟前`
  } else if (diff < 1440) {
    return `${Math.floor(diff / 60)}小时前`
  } else {
    return target.format('MM-DD HH:mm')
  }
}

// 监听抽屉打开状态
watch(visible, (newVal) => {
  if (newVal) {
    // 抽屉打开时可以加载最新通知
    console.log('Notification drawer opened')
  }
})
</script>

<style scoped>
.notification-drawer :deep(.el-drawer__header) {
  padding: 0;
  margin-bottom: 0;
}

.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid var(--aisn-border-light);
}

.drawer-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--aisn-text-primary);
}

.header-actions {
  display: flex;
  gap: 8px;
}

.notification-content {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.notification-filter {
  padding: 0 20px;
  border-bottom: 1px solid var(--aisn-border-light);
}

.notification-filter :deep(.el-tabs__header) {
  margin-bottom: 0;
}

.tab-badge {
  margin-left: 4px;
}

.notification-list {
  flex: 1;
  overflow-y: auto;
  padding: 0;
}

.notification-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--aisn-border-light);
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.notification-item:hover {
  background-color: var(--aisn-bg-secondary);
}

.notification-item.unread {
  background-color: rgba(255, 107, 53, 0.05);
  border-left: 3px solid var(--aisn-primary);
}

.notification-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.notification-item.type-info .notification-icon {
  background-color: rgba(64, 158, 255, 0.1);
  color: #409eff;
}

.notification-item.type-success .notification-icon {
  background-color: rgba(103, 194, 58, 0.1);
  color: #67c23a;
}

.notification-item.type-warning .notification-icon {
  background-color: rgba(230, 162, 60, 0.1);
  color: #e6a23c;
}

.notification-item.type-error .notification-icon {
  background-color: rgba(245, 108, 108, 0.1);
  color: #f56c6c;
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--aisn-text-primary);
  margin: 0 0 4px 0;
  line-height: 1.4;
}

.notification-message {
  font-size: 13px;
  color: var(--aisn-text-secondary);
  margin: 0 0 8px 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.notification-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.notification-time {
  font-size: 12px;
  color: var(--aisn-text-tertiary);
}

.notification-tag {
  font-size: 10px;
}

.notification-actions {
  display: flex;
  flex-direction: column;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.notification-item:hover .notification-actions {
  opacity: 1;
}

.delete-button {
  color: var(--aisn-danger);
}

.empty-notifications {
  padding: 40px 20px;
  text-align: center;
}

.load-more {
  padding: 20px;
  text-align: center;
  border-top: 1px solid var(--aisn-border-light);
}
</style>
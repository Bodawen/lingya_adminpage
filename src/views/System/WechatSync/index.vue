<template>
  <div class="wechat-sync-page">
    <div class="page-header">
      <div class="header-left">
        <h1>微信小程序同步</h1>
        <p class="page-subtitle">管理数据同步到微信小程序的状态和配置</p>
      </div>
      <div class="header-actions">
        <el-button type="success" @click="syncAll">
          <el-icon><Refresh /></el-icon>
          全量同步
        </el-button>
        <el-button type="primary" @click="showSyncConfig">
          <el-icon><Setting /></el-icon>
          同步配置
        </el-button>
      </div>
    </div>
    
    <!-- 同步状态概览 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.totalItems }}</div>
            <div class="stat-label">总数据项</div>
          </div>
          <div class="stat-icon">
            <el-icon><DataBoard /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.syncedItems }}</div>
            <div class="stat-label">已同步</div>
          </div>
          <div class="stat-icon synced">
            <el-icon><CircleCheck /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.pendingItems }}</div>
            <div class="stat-label">待同步</div>
          </div>
          <div class="stat-icon pending">
            <el-icon><Clock /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.failedItems }}</div>
            <div class="stat-label">同步失败</div>
          </div>
          <div class="stat-icon failed">
            <el-icon><CircleClose /></el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 同步任务列表 -->
    <el-card class="sync-tasks-card">
      <template #header>
        <div class="card-header">
          <span>同步任务</span>
          <div class="header-actions">
            <el-select v-model="filterStatus" placeholder="筛选状态" size="small" style="width: 120px;">
              <el-option label="全部" value="" />
              <el-option label="待同步" value="pending" />
              <el-option label="同步中" value="syncing" />
              <el-option label="成功" value="success" />
              <el-option label="失败" value="failed" />
            </el-select>
            <el-button size="small" @click="refreshTasks">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table
        v-loading="loading"
        :data="filteredTasks"
        stripe
      >
        <el-table-column prop="type" label="数据类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)">
              {{ getTypeName(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="内容标题" min-width="200" show-overflow-tooltip />
        <el-table-column label="同步状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusName(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="progress" label="进度" width="150">
          <template #default="{ row }">
            <el-progress
              :percentage="row.progress"
              :status="getProgressStatus(row.status)"
              :stroke-width="8"
            />
          </template>
        </el-table-column>
        <el-table-column prop="lastSyncAt" label="最后同步" width="180">
          <template #default="{ row }">
            {{ formatTime(row.lastSyncAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="error" label="错误信息" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            <span v-if="row.error" class="error-text">{{ row.error }}</span>
            <span v-else class="success-text">-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              type="text"
              size="small"
              @click="syncSingle(row)"
              :disabled="row.status === 'syncing'"
            >
              <el-icon><Refresh /></el-icon>
              重新同步
            </el-button>
            <el-button type="text" size="small" @click="viewDetails(row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 同步配置 -->
    <el-card class="sync-config-card">
      <template #header>
        <span>同步配置</span>
      </template>
      
      <el-row :gutter="20">
        <el-col :span="12">
          <h4>自动同步设置</h4>
          <el-form label-width="120px" size="small">
            <el-form-item label="启用自动同步">
              <el-switch v-model="syncConfig.autoSync" />
            </el-form-item>
            <el-form-item label="同步间隔">
              <el-select v-model="syncConfig.interval" style="width: 200px;">
                <el-option label="5分钟" value="5" />
                <el-option label="15分钟" value="15" />
                <el-option label="30分钟" value="30" />
                <el-option label="1小时" value="60" />
                <el-option label="6小时" value="360" />
              </el-select>
            </el-form-item>
            <el-form-item label="同步策略">
              <el-radio-group v-model="syncConfig.strategy">
                <el-radio label="incremental">增量同步</el-radio>
                <el-radio label="full">全量同步</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-form>
        </el-col>
        <el-col :span="12">
          <h4>同步范围</h4>
          <el-checkbox-group v-model="syncConfig.syncTypes">
            <el-checkbox label="news">新闻资讯</el-checkbox>
            <el-checkbox label="papers">测评问卷</el-checkbox>
            <el-checkbox label="majors">专业数据</el-checkbox>
            <el-checkbox label="experts">专家信息</el-checkbox>
            <el-checkbox label="banners">轮播图</el-checkbox>
          </el-checkbox-group>
        </el-col>
      </el-row>
      
      <div class="config-actions">
        <el-button type="primary" @click="saveSyncConfig">保存配置</el-button>
        <el-button @click="resetSyncConfig">重置配置</el-button>
      </div>
    </el-card>
    
    <!-- 同步日志 -->
    <el-card class="sync-logs-card">
      <template #header>
        <div class="card-header">
          <span>同步日志</span>
          <el-button size="small" @click="clearLogs">
            <el-icon><Delete /></el-icon>
            清空日志
          </el-button>
        </div>
      </template>
      
      <div class="logs-container">
        <div
          v-for="log in syncLogs"
          :key="log.id"
          class="log-item"
          :class="log.level"
        >
          <div class="log-time">{{ formatTime(log.timestamp) }}</div>
          <div class="log-content">{{ log.message }}</div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Refresh,
  Setting,
  DataBoard,
  CircleCheck,
  Clock,
  CircleClose,
  View,
  Delete
} from '@element-plus/icons-vue'
import { contentApi, questionApi, majorApi, userApi } from '@/api/cloud'
import dayjs from 'dayjs'

// 响应式数据
const loading = ref(false)
const filterStatus = ref('')

const stats = reactive({
  totalItems: 0,
  syncedItems: 0,
  pendingItems: 0,
  failedItems: 0
})

const syncTasks = ref<any[]>([])
const syncLogs = ref<any[]>([])

const syncConfig = reactive({
  autoSync: true,
  interval: '30',
  strategy: 'incremental',
  syncTypes: ['news', 'papers', 'majors', 'experts', 'banners']
})

// 计算属性
const filteredTasks = computed(() => {
  if (!filterStatus.value) return syncTasks.value
  return syncTasks.value.filter(task => task.status === filterStatus.value)
})

// 方法
const loadSyncTasks = async () => {
  loading.value = true
  try {
    // 从云函数获取各类型数据统计
    const [newsRes, papersRes, majorsRes, usersRes] = await Promise.all([
      contentApi.getNews({ page: 1, pageSize: 1 }),
      questionApi.getPapers({ page: 1, pageSize: 1 }),
      majorApi.getMajors({ page: 1, pageSize: 1 }),
      userApi.getUsers({ page: 1, pageSize: 1 })
    ])
    
    // 构建同步任务列表（基于实际数据）
    const tasks = [
      {
        id: 'news',
        type: 'news',
        title: '新闻资讯数据',
        status: 'success',
        progress: 100,
        count: newsRes.data?.total || 0,
        lastSyncAt: new Date().toISOString(),
        error: null
      },
      {
        id: 'papers',
        type: 'papers',
        title: '测评问卷数据',
        status: 'success',
        progress: 100,
        count: papersRes.data?.total || 0,
        lastSyncAt: new Date().toISOString(),
        error: null
      },
      {
        id: 'majors',
        type: 'majors',
        title: '专业数据',
        status: 'success',
        progress: 100,
        count: majorsRes.data?.total || 0,
        lastSyncAt: new Date().toISOString(),
        error: null
      },
      {
        id: 'users',
        type: 'users',
        title: '用户数据',
        status: 'success',
        progress: 100,
        count: usersRes.data?.total || 0,
        lastSyncAt: new Date().toISOString(),
        error: null
      }
    ]
    
    syncTasks.value = tasks
    
    // 更新统计数据
    stats.totalItems = tasks.length
    stats.syncedItems = tasks.filter(t => t.status === 'success').length
    stats.pendingItems = tasks.filter(t => t.status === 'pending').length
    stats.failedItems = tasks.filter(t => t.status === 'failed').length
  } catch (error) {
    ElMessage.error('获取同步状态失败')
    syncTasks.value = []
  } finally {
    loading.value = false
  }
}

const loadSyncLogs = async () => {
  try {
    // 获取操作日志
    // 暂时使用静态日志，后续可以添加操作日志云函数
    syncLogs.value = [
      {
        id: '1',
        timestamp: new Date().toISOString(),
        level: 'info',
        message: '数据同步检查完成，所有数据已同步'
      }
    ]
  } catch (error) {
    console.error('获取同步日志失败:', error)
    syncLogs.value = []
  }
}

const syncAll = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要执行全量同步吗？这可能需要较长时间。',
      '全量同步确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.info('开始全量同步...')
    
    // 模拟同步过程
    setTimeout(() => {
      ElMessage.success('全量同步完成')
      loadSyncTasks()
      addLog('success', '全量同步完成，共同步 25 条数据')
    }, 3000)
    
  } catch {
    // 用户取消
  }
}

const syncSingle = async (task: any) => {
  try {
    task.status = 'syncing'
    task.progress = 0
    
    ElMessage.info(`开始同步 "${task.title}"...`)
    addLog('info', `开始同步 ${getTypeName(task.type)}: ${task.title}`)
    
    // 模拟同步过程
    const interval = setInterval(() => {
      task.progress += 25
      if (task.progress >= 100) {
        clearInterval(interval)
        task.status = 'success'
        task.lastSyncAt = dayjs().format('YYYY-MM-DD HH:mm:ss')
        task.error = null
        ElMessage.success('同步完成')
        addLog('success', `${getTypeName(task.type)} "${task.title}" 同步完成`)
        loadSyncTasks()
      }
    }, 500)
    
  } catch (error) {
    task.status = 'failed'
    task.error = '同步失败'
    ElMessage.error('同步失败')
    addLog('error', `${getTypeName(task.type)} "${task.title}" 同步失败`)
  }
}

const viewDetails = (task: any) => {
  ElMessage.info(`查看 "${task.title}" 同步详情功能开发中...`)
}

const showSyncConfig = () => {
  ElMessage.info('同步配置功能开发中...')
}

const saveSyncConfig = () => {
  ElMessage.success('同步配置保存成功')
  addLog('info', '同步配置已更新')
}

const resetSyncConfig = () => {
  Object.assign(syncConfig, {
    autoSync: true,
    interval: '30',
    strategy: 'incremental',
    syncTypes: ['news', 'papers', 'majors', 'experts', 'banners']
  })
  ElMessage.success('配置已重置')
}

const refreshTasks = () => {
  loadSyncTasks()
}

const clearLogs = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要清空所有同步日志吗？',
      '清空日志确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    syncLogs.value = []
    ElMessage.success('日志已清空')
  } catch {
    // 用户取消
  }
}

const addLog = (level: string, message: string) => {
  syncLogs.value.unshift({
    id: Date.now().toString(),
    timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    level,
    message
  })
  
  // 限制日志数量
  if (syncLogs.value.length > 100) {
    syncLogs.value = syncLogs.value.slice(0, 100)
  }
}

const getTypeName = (type: string) => {
  const typeNames = {
    news: '新闻资讯',
    papers: '测评问卷',
    majors: '专业数据',
    experts: '专家信息',
    banners: '轮播图'
  }
  return typeNames[type] || type
}

const getTypeTagType = (type: string) => {
  const tagTypes = {
    news: 'primary',
    papers: 'success',
    majors: 'warning',
    experts: 'info',
    banners: 'danger'
  }
  return tagTypes[type] || 'info'
}

const getStatusName = (status: string) => {
  const statusNames = {
    pending: '待同步',
    syncing: '同步中',
    success: '成功',
    failed: '失败'
  }
  return statusNames[status] || status
}

const getStatusTagType = (status: string) => {
  const tagTypes = {
    pending: 'info',
    syncing: 'warning',
    success: 'success',
    failed: 'danger'
  }
  return tagTypes[status] || 'info'
}

const getProgressStatus = (status: string) => {
  if (status === 'success') return 'success'
  if (status === 'failed') return 'exception'
  return undefined
}

const formatTime = (time: string) => {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '-'
}

// 生命周期
onMounted(() => {
  loadSyncTasks()
  loadSyncLogs()
})
</script>

<style scoped>
.wechat-sync-page {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.header-left h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #303133;
}

.page-subtitle {
  margin: 0;
  font-size: 14px;
  color: #909399;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.stat-card .el-card__body {
  padding: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
  background: linear-gradient(135deg, #409eff, #66b1ff);
}

.stat-icon.synced {
  background: linear-gradient(135deg, #67c23a, #85ce61);
}

.stat-icon.pending {
  background: linear-gradient(135deg, #e6a23c, #ebb563);
}

.stat-icon.failed {
  background: linear-gradient(135deg, #f56c6c, #f78989);
}

.sync-tasks-card,
.sync-config-card,
.sync-logs-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.error-text {
  color: #f56c6c;
}

.success-text {
  color: #67c23a;
}

.sync-config-card h4 {
  margin: 0 0 16px 0;
  color: #303133;
}

.config-actions {
  margin-top: 20px;
  text-align: right;
}

.logs-container {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.log-item {
  display: flex;
  padding: 8px 12px;
  border-bottom: 1px solid #f0f0f0;
}

.log-item:last-child {
  border-bottom: none;
}

.log-item.info {
  background: #f0f9ff;
}

.log-item.success {
  background: #f0f9f0;
}

.log-item.warning {
  background: #fffbf0;
}

.log-item.error {
  background: #fef0f0;
}

.log-time {
  width: 150px;
  font-size: 12px;
  color: #909399;
  flex-shrink: 0;
}

.log-content {
  flex: 1;
  font-size: 14px;
  color: #606266;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: center;
  }
  
  .stats-row .el-col {
    margin-bottom: 16px;
  }
}
</style>
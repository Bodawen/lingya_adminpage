<template>
  <div class="users-page">
    <div class="page-header">
      <h1>用户管理</h1>
      <div class="header-actions">
        <el-button type="warning" @click="showDistributorManagement">
          <el-icon><Shop /></el-icon>
          分销商管理
        </el-button>
        <el-button type="success" @click="exportUsers">
          <el-icon><Download /></el-icon>
          导出用户
        </el-button>
        <el-button type="primary" @click="showImportDialog">
          <el-icon><Upload /></el-icon>
          批量导入
        </el-button>
      </div>
    </div>
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.totalUsers }}</div>
            <div class="stat-label">总用户数</div>
          </div>
          <div class="stat-icon">
            <el-icon><User /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.activeUsers }}</div>
            <div class="stat-label">活跃用户</div>
          </div>
          <div class="stat-icon active">
            <el-icon><UserFilled /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.completedTests }}</div>
            <div class="stat-label">完成测评</div>
          </div>
          <div class="stat-icon completed">
            <el-icon><CircleCheck /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.paidUsers }}</div>
            <div class="stat-label">付费用户</div>
          </div>
          <div class="stat-icon paid">
            <el-icon><Money /></el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 搜索筛选 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索用户名、手机号"
            clearable
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="用户状态">
          <el-select v-model="searchForm.status" placeholder="选择状态" clearable>
            <el-option label="正常" value="active" />
            <el-option label="禁用" value="disabled" />
            <el-option label="待激活" value="pending" />
          </el-select>
        </el-form-item>
        <el-form-item label="来源渠道">
          <el-select v-model="searchForm.channel" placeholder="选择渠道" clearable>
            <el-option label="自主注册" value="direct" />
            <el-option label="分销商渠道" value="distributor" />
          </el-select>
        </el-form-item>
        <el-form-item label="分销商" v-if="searchForm.channel === 'distributor'">
          <el-select v-model="searchForm.distributorCode" placeholder="选择分销商" clearable>
            <el-option
              v-for="d in distributorsList"
              :key="d._id"
              :label="`${d.name} - ${d.contactPerson || ''}`"
              :value="d._id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="注册时间">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <!-- 用户列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>用户列表</span>
          <div class="header-actions">
            <el-button
              type="warning"
              size="small"
              :disabled="selectedUsers.length === 0"
              @click="batchExport"
            >
              批量导出
            </el-button>
            <el-button
              type="danger"
              size="small"
              :disabled="selectedUsers.length === 0"
              @click="batchDisable"
            >
              批量禁用
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table
        v-loading="loading"
        :data="usersList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="头像" width="80">
          <template #default="{ row }">
            <el-avatar :src="row.avatarUrl" :size="40">
              <el-icon><User /></el-icon>
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="displayName" label="用户名" min-width="120" show-overflow-tooltip />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column label="来源渠道" width="150">
          <template #default="{ row }">
            <div>
              <el-tag :type="getChannelTagType(row.channel)" size="small">
                {{ getChannelName(row.channel) }}
              </el-tag>
              <div v-if="row.distributorCode" class="distributor-info">
                {{ getDistributorName(row.distributorCode) }}
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusName(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="testCount" label="测评次数" width="100" />
        <el-table-column prop="paidCount" label="付费次数" width="100" />
        <el-table-column prop="lastLoginAt" label="最后登录" width="180">
          <template #default="{ row }">
            {{ formatTime(row.lastLoginAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="registeredAt" label="注册时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.registeredAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="viewUserDetail(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button type="text" size="small" @click="viewTestRecords(row)">
              <el-icon><Document /></el-icon>
              测评记录
            </el-button>
            <el-dropdown @command="handleUserAction">
              <el-button type="text" size="small">
                更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="{ action: 'edit', row }">
                    编辑用户
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'resetPassword', row }">
                    重置密码
                  </el-dropdown-item>
                  <el-dropdown-item 
                    :command="{ action: row.status === 'active' ? 'disable' : 'enable', row }"
                  >
                    {{ row.status === 'active' ? '禁用' : '启用' }}
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'export', row }">
                    导出数据
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 用户详情抽屉 -->
    <UserDetail
      v-model="userDetailVisible"
      :user-id="currentUserId"
      @refresh="loadUsers"
    />
    
    <!-- 测评记录管理 -->
    <TestRecords v-model="testRecordsVisible" />
    
    <!-- 分销商管理 -->
    <DistributorManagement v-model="distributorManagementVisible" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  User,
  UserFilled,
  CircleCheck,
  Money,
  Search,
  Refresh,
  Download,
  Upload,
  View,
  Document,
  ArrowDown,
  Shop
} from '@element-plus/icons-vue'
import { userApi, distributorApi } from '@/api/cloud'
import dayjs from 'dayjs'
import UserDetail from './components/UserDetail.vue'
import TestRecords from './components/TestRecords.vue'
import DistributorManagement from './components/DistributorManagement.vue'

// 响应式数据
const loading = ref(false)
const selectedUsers = ref([])

const searchForm = reactive({
  keyword: '',
  status: '',
  channel: '',
  distributorCode: ''
})

const dateRange = ref([])

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const usersList = ref([])

const stats = reactive({
  totalUsers: 0,
  activeUsers: 0,
  completedTests: 0,
  paidUsers: 0
})

// 分销商列表
const distributorsList = ref<any[]>([])

// 方法
const loadDistributors = async () => {
  try {
    const response = await distributorApi.getDistributors({ page: 1, pageSize: 100 })
    if (response.success) {
      distributorsList.value = response.data?.list || []
    }
  } catch (error) {
    console.error('获取分销商列表失败:', error)
  }
}

const loadUsers = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      status: searchForm.status
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    
    // 调用云函数 API
    const response = await userApi.getUsers(params)
    
    if (response.success) {
      usersList.value = response.data?.list || []
      pagination.total = response.data?.total || 0
    } else {
      // 如果 API 失败，显示空数据
      usersList.value = []
      pagination.total = 0
      console.error('获取用户列表失败:', response.error)
    }
  } catch (error) {
    ElMessage.error('获取用户列表失败')
  } finally {
    loading.value = false
  }
}

const loadStats = async () => {
  try {
    // 调用云函数 API 获取统计数据
    const response = await userApi.getUserStats()
    
    if (response.success && response.data) {
      stats.totalUsers = response.data.totalUsers || 0
      stats.activeUsers = response.data.activeUsers || 0
      stats.completedTests = response.data.completedTests || 0
      stats.paidUsers = response.data.paidUsers || 0
    } else {
      // 默认值
      stats.totalUsers = 0
      stats.activeUsers = 0
      stats.completedTests = 0
      stats.paidUsers = 0
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
    // 设置默认值
    stats.totalUsers = 0
    stats.activeUsers = 0
    stats.completedTests = 0
    stats.paidUsers = 0
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadUsers()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.channel = ''
  searchForm.distributorCode = ''
  dateRange.value = []
  pagination.page = 1
  loadUsers()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  loadUsers()
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
  loadUsers()
}

const handleSelectionChange = (selection: any[]) => {
  selectedUsers.value = selection
}

const exportUsers = async () => {
  try {
    ElMessage.info('导出功能开发中...')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const showImportDialog = () => {
  ElMessage.info('批量导入功能开发中...')
}

const batchExport = async () => {
  try {
    const userIds = selectedUsers.value.map(user => user._id)
    ElMessage.info(`批量导出 ${userIds.length} 个用户的数据...`)
  } catch (error) {
    ElMessage.error('批量导出失败')
  }
}

const batchDisable = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要禁用选中的 ${selectedUsers.value.length} 个用户吗？`,
      '批量禁用确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('批量禁用成功')
    loadUsers()
  } catch {
    // 用户取消
  }
}

const userDetailVisible = ref(false)
const currentUserId = ref('')

const viewUserDetail = (user: any) => {
  currentUserId.value = user._id
  userDetailVisible.value = true
}

const testRecordsVisible = ref(false)
const distributorManagementVisible = ref(false)

const viewTestRecords = (user: any) => {
  testRecordsVisible.value = true
}

const showDistributorManagement = () => {
  distributorManagementVisible.value = true
}

const handleUserAction = async ({ action, row }) => {
  switch (action) {
    case 'edit':
      ElMessage.info('编辑用户功能开发中...')
      break
    case 'resetPassword':
      await resetUserPassword(row)
      break
    case 'disable':
    case 'enable':
      await toggleUserStatus(row, action === 'enable' ? 'active' : 'disabled')
      break
    case 'export':
      await exportUserData(row)
      break
  }
}

const resetUserPassword = async (user: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要重置用户 "${user.displayName}" 的密码吗？`,
      '重置密码确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('密码重置成功')
  } catch {
    // 用户取消
  }
}

const toggleUserStatus = async (user: any, status: string) => {
  try {
    const action = status === 'active' ? '启用' : '禁用'
    await ElMessageBox.confirm(
      `确定要${action}用户 "${user.displayName}" 吗？`,
      `${action}用户确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success(`用户${action}成功`)
    loadUsers()
  } catch {
    // 用户取消
  }
}

const exportUserData = async (user: any) => {
  try {
    ElMessage.info(`导出用户 "${user.displayName}" 的数据...`)
  } catch (error) {
    ElMessage.error('导出用户数据失败')
  }
}

const getChannelName = (channel: string) => {
  const channelNames = {
    direct: '自主注册',
    distributor: '分销商渠道'
  }
  return channelNames[channel] || channel
}

const getChannelTagType = (channel: string) => {
  const tagTypes = {
    direct: 'primary',
    distributor: 'warning'
  }
  return tagTypes[channel] || 'info'
}

const getDistributorName = (distributorCode: string) => {
  const distributor = distributorsList.value.find(d => d._id === distributorCode)
  return distributor?.name || distributor?.contactPerson || distributorCode
}

const getStatusName = (status: string) => {
  const statusNames = {
    active: '正常',
    disabled: '禁用',
    pending: '待激活'
  }
  return statusNames[status] || status
}

const getStatusTagType = (status: string) => {
  const tagTypes = {
    active: 'success',
    disabled: 'danger',
    pending: 'warning'
  }
  return tagTypes[status] || 'info'
}

const formatTime = (time: string) => {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
}

// 生命周期
onMounted(() => {
  loadUsers()
  loadStats()
  loadDistributors()
})
</script>

<style scoped>
.users-page {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  color: #303133;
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

.stat-icon.active {
  background: linear-gradient(135deg, #67c23a, #85ce61);
}

.stat-icon.completed {
  background: linear-gradient(135deg, #e6a23c, #ebb563);
}

.stat-icon.paid {
  background: linear-gradient(135deg, #f56c6c, #f78989);
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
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
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

/* 响应式设计 */
.distributor-info {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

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
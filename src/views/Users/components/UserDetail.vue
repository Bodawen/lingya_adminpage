<template>
  <el-drawer
    v-model="visible"
    title="用户详情"
    size="60%"
    @close="handleClose"
  >
    <div v-if="userDetail" class="user-detail">
      <!-- 用户基本信息 -->
      <el-card class="info-card">
        <template #header>
          <span>基本信息</span>
        </template>
        <div class="user-info">
          <div class="avatar-section">
            <el-avatar :src="userDetail.avatarUrl" :size="80">
              <el-icon><User /></el-icon>
            </el-avatar>
            <div class="user-status">
              <el-tag :type="getStatusTagType(userDetail.status)">
                {{ getStatusName(userDetail.status) }}
              </el-tag>
            </div>
          </div>
          <div class="info-section">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="用户名">
                {{ userDetail.displayName }}
              </el-descriptions-item>
              <el-descriptions-item label="手机号">
                {{ userDetail.phone || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="微信昵称">
                {{ userDetail.nickName || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="性别">
                {{ getGenderName(userDetail.gender) }}
              </el-descriptions-item>
              <el-descriptions-item label="来源渠道">
                <el-tag :type="getChannelTagType(userDetail.channel)">
                  {{ getChannelName(userDetail.channel) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="分销商代码">
                {{ userDetail.distributorCode || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="注册时间">
                {{ formatTime(userDetail.registeredAt) }}
              </el-descriptions-item>
              <el-descriptions-item label="最后登录">
                {{ formatTime(userDetail.lastLoginAt) }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </div>
      </el-card>

      <!-- 统计数据 -->
      <el-card class="stats-card">
        <template #header>
          <span>数据统计</span>
        </template>
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="stat-item">
              <div class="stat-value">{{ userDetail.testCount || 0 }}</div>
              <div class="stat-label">测评次数</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-item">
              <div class="stat-value">{{ userDetail.completedCount || 0 }}</div>
              <div class="stat-label">完成测评</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-item">
              <div class="stat-value">{{ userDetail.paidCount || 0 }}</div>
              <div class="stat-label">付费次数</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-item">
              <div class="stat-value">¥{{ userDetail.totalAmount || 0 }}</div>
              <div class="stat-label">总消费</div>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 测评记录 -->
      <el-card class="records-card">
        <template #header>
          <div class="card-header">
            <span>测评记录</span>
            <el-button type="primary" size="small" @click="exportTestRecords">
              导出记录
            </el-button>
          </div>
        </template>
        <el-table
          v-loading="recordsLoading"
          :data="testRecords"
          stripe
          max-height="400"
        >
          <el-table-column prop="paperTitle" label="测评名称" min-width="150" />
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'completed' ? 'success' : 'warning'">
                {{ row.status === 'completed' ? '已完成' : '进行中' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="score" label="得分" width="80" />
          <el-table-column prop="completedAt" label="完成时间" width="180">
            <template #default="{ row }">
              {{ formatTime(row.completedAt) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="{ row }">
              <el-button type="text" size="small" @click="viewTestDetail(row)">
                查看详情
              </el-button>
              <el-button type="text" size="small" @click="downloadReport(row)">
                下载报告
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="recordsPagination.page"
            v-model:page-size="recordsPagination.pageSize"
            :total="recordsPagination.total"
            :page-sizes="[10, 20, 50]"
            layout="total, sizes, prev, pager, next"
            @size-change="handleRecordsPageSizeChange"
            @current-change="handleRecordsPageChange"
          />
        </div>
      </el-card>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose" :disabled="actionLoading">关闭</el-button>
        <el-button type="primary" @click="editUser" :disabled="actionLoading">编辑用户</el-button>
        <el-button type="warning" @click="resetPassword" :loading="actionLoading" :disabled="actionLoading">重置密码</el-button>
        <el-button 
          :type="userDetail?.status === 'active' ? 'danger' : 'success'"
          @click="toggleStatus"
          :loading="actionLoading"
          :disabled="actionLoading"
        >
          {{ userDetail?.status === 'active' ? '禁用用户' : '启用用户' }}
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { User } from '@element-plus/icons-vue'
import { userApi } from '@/api/cloud'
import dayjs from 'dayjs'

interface Props {
  modelValue: boolean
  userId?: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'refresh': []
}>()

const visible = ref(false)
const actionLoading = ref(false)
const userDetail = ref<any>(null)
const testRecords = ref<any[]>([])
const recordsLoading = ref(false)

const recordsPagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val && props.userId) {
    loadUserDetail()
    loadTestRecords()
  }
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

const loadUserDetail = async () => {
  if (!props.userId) return
  
  try {
    const result = await userApi.getUserDetail(props.userId)
    if (result.success) {
      userDetail.value = result.data
    } else {
      ElMessage.error(result.error || '获取用户详情失败')
    }
  } catch (error) {
    ElMessage.error('获取用户详情失败')
  }
}

const loadTestRecords = async () => {
  if (!props.userId) return
  
  recordsLoading.value = true
  try {
    const result = await userApi.getUserTestRecords(props.userId, {
      page: recordsPagination.page,
      pageSize: recordsPagination.pageSize
    })
    if (result.success) {
      testRecords.value = result.data.list
      recordsPagination.total = result.data.total
    } else {
      ElMessage.error(result.error || '获取测评记录失败')
    }
  } catch (error) {
    ElMessage.error('获取测评记录失败')
  } finally {
    recordsLoading.value = false
  }
}

const handleRecordsPageSizeChange = (size: number) => {
  recordsPagination.pageSize = size
  recordsPagination.page = 1
  loadTestRecords()
}

const handleRecordsPageChange = (page: number) => {
  recordsPagination.page = page
  loadTestRecords()
}

const exportTestRecords = async () => {
  try {
    ElMessage.info('导出测评记录功能开发中...')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const viewTestDetail = (record: any) => {
  ElMessage.info('查看测评详情功能开发中...')
}

const downloadReport = (record: any) => {
  ElMessage.info('下载报告功能开发中...')
}

const editUser = () => {
  ElMessage.info('编辑用户功能开发中...')
}

const resetPassword = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要重置用户 "${userDetail.value?.displayName}" 的密码吗？`,
      '重置密码确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    actionLoading.value = true
    const result = await userApi.resetUserPassword(props.userId!)
    if (result.success) {
      ElMessage.success('密码重置成功')
    } else {
      ElMessage.error(result.error || '密码重置失败')
    }
  } catch {
    // 用户取消
  } finally {
    actionLoading.value = false
  }
}

const toggleStatus = async () => {
  const currentStatus = userDetail.value?.status
  const newStatus = currentStatus === 'active' ? 'disabled' : 'active'
  const action = newStatus === 'active' ? '启用' : '禁用'
  
  try {
    await ElMessageBox.confirm(
      `确定要${action}用户 "${userDetail.value?.displayName}" 吗？`,
      `${action}用户确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    actionLoading.value = true
    const result = await userApi.toggleUserStatus(props.userId!, newStatus)
    if (result.success) {
      ElMessage.success(`用户${action}成功`)
      userDetail.value.status = newStatus
      emit('refresh')
    } else {
      ElMessage.error(result.error || `用户${action}失败`)
    }
  } catch {
    // 用户取消
  } finally {
    actionLoading.value = false
  }
}

const handleClose = () => {
  visible.value = false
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

const getChannelName = (channel: string) => {
  const channelNames = {
    miniprogram: '微信小程序',
    distributor_a: '分销商A',
    distributor_b: '分销商B',
    direct: '直接注册'
  }
  return channelNames[channel] || channel
}

const getChannelTagType = (channel: string) => {
  const tagTypes = {
    miniprogram: 'success',
    distributor_a: 'warning',
    distributor_b: 'info',
    direct: 'primary'
  }
  return tagTypes[channel] || 'info'
}

const getGenderName = (gender: number) => {
  const genderNames = {
    0: '未知',
    1: '男',
    2: '女'
  }
  return genderNames[gender] || '未知'
}

const formatTime = (time: string) => {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
}
</script>

<style scoped>
.user-detail {
  padding: 0 20px;
}

.info-card,
.stats-card,
.records-card {
  margin-bottom: 20px;
}

.user-info {
  display: flex;
  gap: 20px;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.info-section {
  flex: 1;
}

.stats-card .el-row {
  text-align: center;
}

.stat-item {
  padding: 20px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.drawer-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .user-info {
    flex-direction: column;
  }
  
  .drawer-footer {
    flex-wrap: wrap;
    justify-content: center;
  }
}
</style>

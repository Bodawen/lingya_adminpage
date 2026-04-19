<template>
  <div class="test-records">
    <div class="page-header">
      <h1>测评记录管理</h1>
      <p>查看和管理用户测评记录</p>
    </div>
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ stats.totalRecords }}</div>
            <div class="stat-label">总测评记录</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ stats.completedRecords }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ stats.inProgressRecords }}</div>
            <div class="stat-label">进行中</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ stats.completionRate }}%</div>
            <div class="stat-label">完成率</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 搜索筛选 -->
    <el-card class="search-card">
      <el-form inline>
        <el-form-item label="用户">
          <el-input v-model="searchForm.userName" placeholder="搜索用户名" clearable />
        </el-form-item>
        <el-form-item label="测评">
          <el-select v-model="searchForm.paperType" placeholder="选择测评" clearable>
            <el-option label="大五人格测评" value="bigfive" />
            <el-option label="霍兰德测评" value="holland" />
            <el-option label="选科测评" value="subject" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="选择状态" clearable>
            <el-option label="已完成" value="completed" />
            <el-option label="进行中" value="in_progress" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadRecords">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <!-- 测评记录列表 -->
    <el-card v-loading="loading">
      <template #header>
        <span>测评记录列表</span>
      </template>
      <el-table :data="recordsList" stripe>
        <el-table-column prop="userName" label="用户" width="120">
          <template #default="{ row }">
            {{ row.userName || row.userInfo?.nickName || '未知用户' }}
          </template>
        </el-table-column>
        <el-table-column prop="paperName" label="测评名称" min-width="150">
          <template #default="{ row }">
            {{ getPaperName(row.paperId) }}
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.startTime || row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="endTime" label="完成时间" width="180">
          <template #default="{ row }">
            {{ row.endTime ? formatTime(row.endTime) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="duration" label="用时" width="100">
          <template #default="{ row }">
            {{ row.duration || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="viewDetail(row)">查看详情</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @size-change="loadRecords"
          @current-change="loadRecords"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { userApi, questionApi } from '@/api/cloud'

const loading = ref(false)

const stats = reactive({
  totalRecords: 0,
  completedRecords: 0,
  inProgressRecords: 0,
  completionRate: 0
})

const searchForm = reactive({
  userName: '',
  paperType: '',
  status: ''
})

const recordsList = ref<any[]>([])
const papers = ref<Record<string, string>>({})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const paperNameMap: Record<string, string> = {
  'bigfive': '大五人格测评',
  'holland': '霍兰德测评',
  'subject': '选科测评',
  'physical': '体检测评'
}

const getPaperName = (paperId: string) => {
  return papers.value[paperId] || paperNameMap[paperId] || paperId || '未知测评'
}

const formatTime = (time: string | Date) => {
  if (!time) return '-'
  const date = new Date(time)
  return date.toLocaleString('zh-CN')
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    completed: 'success',
    in_progress: 'warning',
    abandoned: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    completed: '已完成',
    in_progress: '进行中',
    abandoned: '已放弃'
  }
  return texts[status] || status
}

const loadRecords = async () => {
  loading.value = true
  try {
    // 获取用户列表，然后获取每个用户的测评记录
    const usersRes = await userApi.getUsers({
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    
    if (usersRes.success) {
      // 获取所有测评记录
      const allRecords: any[] = []
      const users = usersRes.data?.list || []
      
      for (const user of users) {
        if (user.assessmentResults) {
          for (const [paperId, result] of Object.entries(user.assessmentResults)) {
            allRecords.push({
              _id: `${user._id}_${paperId}`,
              userId: user._id,
              userName: user.nickName || user.userInfo?.nickName,
              userInfo: user.userInfo,
              paperId,
              status: (result as any).completed ? 'completed' : 'in_progress',
              startTime: (result as any).startTime || (result as any).firstAnswerTime,
              endTime: (result as any).endTime || ((result as any).completed ? (result as any).lastAnswerTime : null),
              answers: (result as any).answers
            })
          }
        }
      }
      
      // 应用筛选
      let filteredRecords = allRecords
      if (searchForm.status) {
        filteredRecords = filteredRecords.filter(r => r.status === searchForm.status)
      }
      if (searchForm.paperType) {
        filteredRecords = filteredRecords.filter(r => r.paperId === searchForm.paperType)
      }
      if (searchForm.userName) {
        filteredRecords = filteredRecords.filter(r => 
          r.userName?.toLowerCase().includes(searchForm.userName.toLowerCase())
        )
      }
      
      recordsList.value = filteredRecords
      pagination.total = usersRes.data?.total || 0
      
      // 计算统计
      stats.totalRecords = allRecords.length
      stats.completedRecords = allRecords.filter(r => r.status === 'completed').length
      stats.inProgressRecords = allRecords.filter(r => r.status === 'in_progress').length
      stats.completionRate = stats.totalRecords > 0 
        ? Number(((stats.completedRecords / stats.totalRecords) * 100).toFixed(1))
        : 0
    }
  } catch (error) {
    console.error('加载测评记录失败:', error)
    ElMessage.error('加载测评记录失败')
  } finally {
    loading.value = false
  }
}

const loadPapers = async () => {
  try {
    const res = await questionApi.getPapers({ page: 1, pageSize: 100 })
    if (res.success) {
      const list = res.data?.list || res.data || []
      list.forEach((paper: any) => {
        papers.value[paper._id] = paper.title || paper.name
      })
    }
  } catch (error) {
    console.error('加载问卷列表失败:', error)
  }
}

const viewDetail = (row: any) => {
  ElMessage.info(`查看用户 ${row.userName} 的测评记录`)
}

onMounted(() => {
  loadPapers()
  loadRecords()
})
</script>

<style scoped>
.test-records {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #303133;
}

.page-header p {
  margin: 0;
  font-size: 14px;
  color: #909399;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
  padding: 20px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.search-card {
  margin-bottom: 20px;
}

.pagination-wrapper {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>

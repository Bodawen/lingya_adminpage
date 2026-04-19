<template>
  <div class="user-analysis">
    <div class="page-header">
      <h1>用户分析</h1>
      <p>深入分析用户行为和增长趋势</p>
    </div>
    
    <!-- 用户分析特有的内容 -->
    <el-row :gutter="20" class="stats-row" v-loading="loading">
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ userStats.newUsers.toLocaleString() }}</div>
            <div class="stat-label">新增用户</div>
            <div class="stat-trend" :class="{ positive: userStats.newUsersGrowth >= 0, negative: userStats.newUsersGrowth < 0 }">
              {{ userStats.newUsersGrowth >= 0 ? '+' : '' }}{{ userStats.newUsersGrowth }}%
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ userStats.activeUsers.toLocaleString() }}</div>
            <div class="stat-label">活跃用户</div>
            <div class="stat-trend" :class="{ positive: userStats.activeUsersGrowth >= 0, negative: userStats.activeUsersGrowth < 0 }">
              {{ userStats.activeUsersGrowth >= 0 ? '+' : '' }}{{ userStats.activeUsersGrowth }}%
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ userStats.retentionRate }}%</div>
            <div class="stat-label">用户留存率</div>
            <div class="stat-trend" :class="{ positive: userStats.retentionChange >= 0, negative: userStats.retentionChange < 0 }">
              {{ userStats.retentionChange >= 0 ? '+' : '' }}{{ userStats.retentionChange }}%
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ userStats.avgSessionTime }}</div>
            <div class="stat-label">平均会话时长</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-card class="chart-card">
      <template #header>
        <div class="card-header">
          <span>用户增长趋势</span>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            @change="loadData"
            style="width: 240px"
          />
        </div>
      </template>
      <el-table :data="userTrends" stripe v-loading="loading">
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="newUsers" label="新增用户" width="100" />
        <el-table-column prop="activeUsers" label="活跃用户" width="100" />
        <el-table-column prop="retentionRate" label="留存率" width="100">
          <template #default="{ row }">{{ row.retentionRate }}%</template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { analyticsApi } from '@/api/cloud'
import dayjs from 'dayjs'

const loading = ref(false)

const userStats = reactive({
  newUsers: 0,
  newUsersGrowth: 0,
  activeUsers: 0,
  activeUsersGrowth: 0,
  retentionRate: 0,
  retentionChange: 0,
  avgSessionTime: '-'
})

const userTrends = ref<any[]>([])

const dateRange = ref<[string, string] | null>(null)

const loadData = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    } else {
      // 默认最近7天
      params.startDate = dayjs().subtract(7, 'day').format('YYYY-MM-DD')
      params.endDate = dayjs().format('YYYY-MM-DD')
    }
    
    const response = await analyticsApi.getUserAnalytics(params)
    
    if (response.success && response.data) {
      const data = response.data
      
      // 计算统计数据
      if (Array.isArray(data) && data.length > 0) {
        const totalNewUsers = data.reduce((sum: number, item: any) => sum + (item.newUsers || 0), 0)
        const totalActiveUsers = data.reduce((sum: number, item: any) => sum + (item.activeUsers || 0), 0)
        const avgRetention = data.reduce((sum: number, item: any) => sum + (item.retentionRate || 0), 0) / data.length
        
        userStats.newUsers = totalNewUsers
        userStats.activeUsers = totalActiveUsers
        userStats.retentionRate = Number(avgRetention.toFixed(1))
        userStats.newUsersGrowth = 0 // 需要历史数据对比
        userStats.activeUsersGrowth = 0
        userStats.retentionChange = 0
        
        userTrends.value = data
      }
    }
  } catch (error) {
    console.error('加载用户分析数据失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.user-analysis {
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
  margin-bottom: 4px;
}

.stat-trend {
  font-size: 12px;
  font-weight: 500;
}

.stat-trend.positive {
  color: #67c23a;
}

.stat-trend.negative {
  color: #f56c6c;
}

.chart-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

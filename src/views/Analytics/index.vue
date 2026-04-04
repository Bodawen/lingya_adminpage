<template>
  <div class="analytics-page">
    <div class="page-header">
      <div class="header-left">
        <h1>数据分析</h1>
        <p class="page-subtitle">全面展示用户、测评和业务数据分析</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="refreshData" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
      </div>
    </div>

    <!-- 核心指标 -->
    <el-row :gutter="20" class="metrics-row">
      <el-col :span="6">
        <el-card class="metric-card">
          <div class="metric-content">
            <div class="metric-icon users">
              <el-icon><User /></el-icon>
            </div>
            <div class="metric-info">
              <div class="metric-value">{{ formatNumber(metrics.totalUsers) }}</div>
              <div class="metric-label">总用户数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="metric-card">
          <div class="metric-content">
            <div class="metric-icon active">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="metric-info">
              <div class="metric-value">{{ formatNumber(metrics.activeUsers) }}</div>
              <div class="metric-label">活跃用户</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="metric-card">
          <div class="metric-content">
            <div class="metric-icon revenue">
              <el-icon><Money /></el-icon>
            </div>
            <div class="metric-info">
              <div class="metric-value">¥{{ formatMoney(metrics.totalRevenue) }}</div>
              <div class="metric-label">总收入</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="metric-card">
          <div class="metric-content">
            <div class="metric-icon tests">
              <el-icon><Document /></el-icon>
            </div>
            <div class="metric-info">
              <div class="metric-value">{{ formatNumber(metrics.totalTests) }}</div>
              <div class="metric-label">测评完成数</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 详细数据表格 -->
    <el-card title="详细数据" class="data-table-card">
      <el-tabs v-model="activeDataTab" type="card">
        <el-tab-pane label="用户分析" name="users">
          <el-table :data="userAnalytics" stripe v-loading="loading">
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="newUsers" label="新增用户" width="100" />
            <el-table-column prop="activeUsers" label="活跃用户" width="100" />
            <el-table-column prop="retentionRate" label="留存率" width="100">
              <template #default="{ row }">{{ row.retentionRate }}%</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <el-tab-pane label="测评分析" name="tests">
          <el-table :data="testAnalytics" stripe v-loading="loading">
            <el-table-column prop="testType" label="测评类型" width="150" />
            <el-table-column prop="completions" label="完成次数" width="100" />
            <el-table-column prop="completionRate" label="完成率" width="100">
              <template #default="{ row }">{{ row.completionRate }}%</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        
        <el-tab-pane label="收入分析" name="revenue">
          <el-table :data="revenueAnalytics" stripe v-loading="loading">
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="orders" label="订单数" width="100" />
            <el-table-column prop="revenue" label="收入金额" width="120">
              <template #default="{ row }">¥{{ formatMoney(row.revenue) }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Refresh,
  User,
  TrendCharts,
  Money,
  Document
} from '@element-plus/icons-vue'
import { userApi, orderApi, questionApi, reportApi, analyticsApi } from '@/api/cloud'
import dayjs from 'dayjs'

const loading = ref(false)
const activeDataTab = ref('users')

// 核心指标
const metrics = reactive({
  totalUsers: 0,
  activeUsers: 0,
  totalRevenue: 0,
  totalTests: 0
})

// 用户分析数据
const userAnalytics = ref<any[]>([])

// 测评分析数据
const testAnalytics = ref<any[]>([])

// 收入分析数据
const revenueAnalytics = ref<any[]>([])

const refreshData = async () => {
  ElMessage.info('正在刷新数据...')
  await loadAnalyticsData()
  ElMessage.success('数据刷新完成')
}

const loadAnalyticsData = async () => {
  loading.value = true
  try {
    // 并行获取所有数据
    const [dashboardData, userAnalyticsData, testAnalyticsData, revenueAnalyticsData] = await Promise.all([
      analyticsApi.getDashboardData(),
      analyticsApi.getUserAnalytics({ startDate: getDateDaysAgo(7), endDate: getToday() }),
      analyticsApi.getTestAnalytics(),
      analyticsApi.getRevenueAnalytics({ startDate: getDateDaysAgo(7), endDate: getToday() })
    ])
    
    // 更新核心指标
    if (dashboardData.success && dashboardData.data) {
      const data = dashboardData.data
      metrics.totalUsers = data.users?.total || 0
      metrics.activeUsers = data.users?.today || 0
      metrics.totalTests = data.attempts?.completed || 0
      metrics.totalRevenue = data.orders?.total * 50 || 0 // 假设每个订单50元
    }
    
    // 更新用户分析数据
    if (userAnalyticsData.success && userAnalyticsData.data) {
      userAnalytics.value = userAnalyticsData.data
    } else {
      userAnalytics.value = []
    }
    
    // 更新测评分析数据
    if (testAnalyticsData.success && testAnalyticsData.data) {
      testAnalytics.value = testAnalyticsData.data
    } else {
      // 如果没有数据，显示默认提示
      testAnalytics.value = [
        { testType: '大五人格测评', completions: 0, completionRate: 0 },
        { testType: '霍兰德测评', completions: 0, completionRate: 0 },
        { testType: '选科测评', completions: 0, completionRate: 0 }
      ]
    }
    
    // 更新收入分析数据
    if (revenueAnalyticsData.success && revenueAnalyticsData.data) {
      revenueAnalytics.value = revenueAnalyticsData.data
    } else {
      revenueAnalytics.value = []
    }

  } catch (error) {
    console.error('加载分析数据失败:', error)
    ElMessage.error('数据加载失败')
  } finally {
    loading.value = false
  }
}

// 辅助函数：获取今天的日期字符串
const getToday = () => {
  return dayjs().format('YYYY-MM-DD')
}

// 辅助函数：获取n天前的日期字符串
const getDateDaysAgo = (days: number) => {
  return dayjs().subtract(days, 'day').format('YYYY-MM-DD')
}

const formatNumber = (num: number) => {
  return num.toLocaleString()
}

const formatMoney = (amount: number) => {
  return amount.toFixed(2)
}

onMounted(() => {
  loadAnalyticsData()
})
</script>

<style scoped>
.analytics-page {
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
  align-items: center;
}

.metrics-row {
  margin-bottom: 20px;
}

.metric-card {
  height: 120px;
}

.metric-content {
  display: flex;
  align-items: center;
  height: 100%;
  gap: 16px;
}

.metric-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.metric-icon.users {
  background: linear-gradient(135deg, #409eff, #66b1ff);
}

.metric-icon.active {
  background: linear-gradient(135deg, #67c23a, #85ce61);
}

.metric-icon.revenue {
  background: linear-gradient(135deg, #e6a23c, #ebb563);
}

.metric-icon.tests {
  background: linear-gradient(135deg, #f56c6c, #f78989);
}

.metric-info {
  flex: 1;
}

.metric-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.metric-label {
  font-size: 14px;
  color: #909399;
}

.data-table-card {
  margin-bottom: 20px;
}
</style>

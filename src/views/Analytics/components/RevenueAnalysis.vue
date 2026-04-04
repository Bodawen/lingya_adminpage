<template>
  <div class="revenue-analysis">
    <div class="page-header">
      <h1>收入分析</h1>
      <p>分析收入趋势和盈利情况</p>
    </div>
    
    <!-- 收入分析特有的内容 -->
    <el-row :gutter="20" class="stats-row" v-loading="loading">
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">¥{{ revenueStats.totalRevenue.toLocaleString() }}</div>
            <div class="stat-label">总收入</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">¥{{ revenueStats.monthlyRevenue.toLocaleString() }}</div>
            <div class="stat-label">本月收入</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">¥{{ revenueStats.avgOrderValue }}</div>
            <div class="stat-label">平均订单价值</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ revenueStats.totalOrders }}</div>
            <div class="stat-label">总订单数</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-card class="chart-card">
      <template #header>
        <div class="card-header">
          <span>收入趋势分析</span>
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
      <el-table :data="revenueTrends" stripe v-loading="loading">
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="orders" label="订单数" width="100" />
        <el-table-column prop="revenue" label="收入" width="120">
          <template #default="{ row }">¥{{ row.revenue.toLocaleString() }}</template>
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

const revenueStats = reactive({
  totalRevenue: 0,
  monthlyRevenue: 0,
  avgOrderValue: 0,
  totalOrders: 0
})

const revenueTrends = ref<any[]>([])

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
    
    const response = await analyticsApi.getRevenueAnalytics(params)
    
    if (response.success && response.data) {
      const data = response.data
      
      if (Array.isArray(data) && data.length > 0) {
        // 计算总数据
        const totalRevenue = data.reduce((sum: number, item: any) => sum + (item.revenue || 0), 0)
        const totalOrders = data.reduce((sum: number, item: any) => sum + (item.orders || 0), 0)
        const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0
        
        // 本月收入（假设是显示期间内的收入）
        const monthlyRevenue = totalRevenue
        
        revenueStats.totalRevenue = totalRevenue
        revenueStats.monthlyRevenue = monthlyRevenue
        revenueStats.avgOrderValue = avgOrderValue
        revenueStats.totalOrders = totalOrders
        
        revenueTrends.value = data
      }
    }
  } catch (error) {
    console.error('加载收入分析数据失败:', error)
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
.revenue-analysis {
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

.chart-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

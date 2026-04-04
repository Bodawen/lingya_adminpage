<template>
  <div class="test-analysis">
    <div class="page-header">
      <h1>测评分析</h1>
      <p>分析测评完成情况和用户偏好</p>
    </div>
    
    <!-- 测评分析特有的内容 -->
    <el-row :gutter="20" class="stats-row" v-loading="loading">
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ testStats.totalTests.toLocaleString() }}</div>
            <div class="stat-label">总测评次数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ testStats.completionRate }}%</div>
            <div class="stat-label">完成率</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ testStats.avgTime }}</div>
            <div class="stat-label">平均用时</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ testStats.popularTest }}</div>
            <div class="stat-label">最受欢迎测评</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-card class="chart-card">
      <template #header>
        <span>测评类型分布</span>
      </template>
      <el-table :data="testDetails" stripe v-loading="loading">
        <el-table-column prop="testType" label="测评类型" min-width="150" />
        <el-table-column prop="completions" label="完成次数" width="100" />
        <el-table-column prop="total" label="总次数" width="100" />
        <el-table-column prop="completionRate" label="完成率" width="100">
          <template #default="{ row }">{{ row.completionRate }}%</template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { analyticsApi } from '@/api/cloud'

const loading = ref(false)

const testStats = reactive({
  totalTests: 0,
  completionRate: 0,
  avgTime: '-',
  popularTest: '-'
})

const testDetails = ref<any[]>([])

const loadData = async () => {
  loading.value = true
  try {
    const response = await analyticsApi.getTestAnalytics()
    
    if (response.success && response.data) {
      const data = response.data
      
      if (Array.isArray(data) && data.length > 0) {
        // 计算总数据
        const totalTests = data.reduce((sum: number, item: any) => sum + (item.total || 0), 0)
        const totalCompletions = data.reduce((sum: number, item: any) => sum + (item.completions || 0), 0)
        const avgCompletionRate = totalTests > 0 ? Math.round((totalCompletions / totalTests) * 100) : 0
        
        // 找出最受欢迎的测评
        const popular = data.reduce((max: any, item: any) => 
          (item.completions > (max?.completions || 0) ? item : max), data[0])
        
        testStats.totalTests = totalTests
        testStats.completionRate = avgCompletionRate
        testStats.popularTest = popular?.testType || '-'
        
        testDetails.value = data
      }
    }
  } catch (error) {
    console.error('加载测评分析数据失败:', error)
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
.test-analysis {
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
</style>

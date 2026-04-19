<template>
  <div class="comprehensive-reports-page">
    <div class="page-header">
      <div class="header-left">
        <h1>综合报告管理</h1>
        <p class="page-subtitle">查看和管理用户的AI生成综合报告</p>
      </div>
      <div class="header-actions">
        <el-button type="warning" @click="exportReports">
          <el-icon><Download /></el-icon>
          导出报告
        </el-button>
      </div>
    </div>
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.totalReports }}</div>
            <div class="stat-label">总报告数</div>
          </div>
          <div class="stat-icon">
            <el-icon><Document /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.todayReports }}</div>
            <div class="stat-label">今日生成</div>
          </div>
          <div class="stat-icon today">
            <el-icon><Calendar /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.avgDimensions }}</div>
            <div class="stat-label">平均维度数</div>
          </div>
          <div class="stat-icon dimensions">
            <el-icon><DataAnalysis /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.avgScore }}</div>
            <div class="stat-label">平均得分</div>
          </div>
          <div class="stat-icon score">
            <el-icon><TrendCharts /></el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 搜索筛选 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="用户">
          <el-input
            v-model="searchForm.userName"
            placeholder="搜索用户名或ID"
            clearable
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="测评模块">
          <el-select v-model="searchForm.subModuleId" placeholder="选择模块" clearable>
            <el-option label="大五人格测评" value="big_five_personality" />
            <el-option label="霍兰德测评" value="holland" />
            <el-option label="多元智能测评" value="multiple_intelligence" />
          </el-select>
        </el-form-item>
        <el-form-item label="生成时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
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
    
    <!-- 报告列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>报告列表</span>
          <div class="header-actions">
            <el-button
              type="danger"
              size="small"
              :disabled="selectedReports.length === 0"
              @click="batchDelete"
            >
              批量删除
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table
        v-loading="loading"
        :data="reportsList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="userName" label="用户" min-width="120" />
        <el-table-column prop="subModuleName" label="测评模块" min-width="150" />
        <el-table-column label="维度得分" min-width="300">
          <template #default="{ row }">
            <div class="dimension-scores">
              <el-tag
                v-for="ds in row.dimensionScores"
                :key="ds.dimensionId"
                class="score-tag"
                type="info"
              >
                {{ ds.dimensionName }}: {{ ds.score }}分
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="generatedAt" label="生成时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.generatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="viewReport(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button type="text" size="small" @click="downloadReport(row)">
              <el-icon><Download /></el-icon>
              下载
            </el-button>
            <el-button type="text" size="small" class="danger-text" @click="deleteReport(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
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
    
    <!-- 报告详情对话框 -->
    <el-dialog
      v-model="detailVisible"
      title="报告详情"
      width="80%"
      :close-on-click-modal="false"
    >
      <div v-if="currentReport" class="report-detail">
        <!-- 报告头部 -->
        <div class="report-header">
          <h2>{{ currentReport.subModuleName }}</h2>
          <div class="report-meta">
            <span>用户：{{ currentReport.userName }}</span>
            <span>生成时间：{{ formatTime(currentReport.generatedAt) }}</span>
          </div>
        </div>
        
        <!-- 维度得分 -->
        <div class="dimension-scores-section">
          <h3>维度得分</h3>
          <el-row :gutter="16">
            <el-col
              v-for="ds in currentReport.dimensionScores"
              :key="ds.dimensionId"
              :span="6"
            >
              <div class="dimension-score-card">
                <div class="dimension-name">{{ ds.dimensionName }}</div>
                <div class="dimension-score">{{ ds.score }}<span class="unit">分</span></div>
              </div>
            </el-col>
          </el-row>
        </div>
        
        <!-- 报告内容 -->
        <div class="report-content-section">
          <h3>报告内容</h3>
          <div class="report-content" v-html="currentReport.reportContent"></div>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="primary" @click="downloadReport(currentReport)">
          <el-icon><Download /></el-icon>
          下载报告
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Download,
  Document,
  Calendar,
  DataAnalysis,
  TrendCharts,
  User,
  Search,
  Refresh,
  View,
  Delete
} from '@element-plus/icons-vue'
import { reportApi } from '@/api/cloud'
import dayjs from 'dayjs'

// 响应式数据
const loading = ref(false)
const detailVisible = ref(false)
const currentReport = ref<any>(null)
const selectedReports = ref<any[]>([])

const searchForm = reactive({
  userName: '',
  subModuleId: '',
  dateRange: []
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const reportsList = ref([])

const stats = reactive({
  totalReports: 0,
  todayReports: 0,
  avgDimensions: 0,
  avgScore: 0
})

// 方法
const loadReports = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      userName: searchForm.userName,
      subModuleId: searchForm.subModuleId
    }
    
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }
    
    const response = await reportApi.getComprehensiveReports(params)
    
    if (response.success) {
      reportsList.value = response.data?.list || []
      pagination.total = response.data?.total || 0
    } else {
      reportsList.value = []
      pagination.total = 0
    }
  } catch (error) {
    ElMessage.error('获取报告列表失败')
    reportsList.value = []
  } finally {
    loading.value = false
  }
}

const loadStats = async () => {
  try {
    const response = await reportApi.getReportStats()
    if (response.success && response.data) {
      stats.totalReports = response.data.totalReports || 0
      stats.todayReports = response.data.todayReports || 0
      stats.avgDimensions = response.data.avgDimensions || 0
      stats.avgScore = response.data.avgScore || 0
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadReports()
}

const handleReset = () => {
  searchForm.userName = ''
  searchForm.subModuleId = ''
  searchForm.dateRange = []
  pagination.page = 1
  loadReports()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  loadReports()
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
  loadReports()
}

const handleSelectionChange = (selection: any[]) => {
  selectedReports.value = selection
}

const viewReport = (report: any) => {
  currentReport.value = report
  detailVisible.value = true
}

const downloadReport = async (report: any) => {
  try {
    ElMessage.info(`下载报告 "${report.subModuleName}"...`)
    // 实现下载逻辑
  } catch (error) {
    ElMessage.error('下载报告失败')
  }
}

const deleteReport = async (report: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户 "${report.userName}" 的 "${report.subModuleName}" 报告吗？此操作不可恢复。`,
      '删除报告确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const response = await reportApi.deleteComprehensiveReport(report._id)
    if (response.success) {
      ElMessage.success('报告删除成功')
      loadReports()
      loadStats()
    } else {
      ElMessage.error(response.message || '删除报告失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除报告失败')
    }
  }
}

const batchDelete = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedReports.value.length} 个报告吗？此操作不可恢复。`,
      '批量删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const reportIds = selectedReports.value.map(r => r._id)
    const response = await reportApi.batchDeleteComprehensiveReports(reportIds)
    if (response.success) {
      ElMessage.success('批量删除成功')
      loadReports()
      loadStats()
    } else {
      ElMessage.error(response.message || '批量删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量删除失败')
    }
  }
}

const exportReports = async () => {
  try {
    ElMessage.info('导出报告功能开发中...')
  } catch (error) {
    ElMessage.error('导出报告失败')
  }
}

const formatTime = (time: string) => {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
}

// 生命周期
onMounted(() => {
  loadReports()
  loadStats()
})
</script>

<style scoped>
.comprehensive-reports-page {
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
}

.stat-card :deep(.el-card__body) {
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

.stat-icon.today {
  background: linear-gradient(135deg, #67c23a, #85ce61);
}

.stat-icon.dimensions {
  background: linear-gradient(135deg, #e6a23c, #ebb563);
}

.stat-icon.score {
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

.dimension-scores {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.score-tag {
  margin: 0;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.danger-text {
  color: #f56c6c;
}

/* 报告详情样式 */
.report-detail {
  padding: 20px;
}

.report-header {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.report-header h2 {
  margin: 0 0 12px 0;
  font-size: 24px;
  color: #303133;
}

.report-meta {
  display: flex;
  gap: 24px;
  font-size: 14px;
  color: #909399;
}

.dimension-scores-section {
  margin-bottom: 30px;
}

.dimension-scores-section h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  color: #303133;
}

.dimension-score-card {
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
  text-align: center;
}

.dimension-name {
  font-size: 14px;
  color: #606266;
  margin-bottom: 12px;
}

.dimension-score {
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
}

.dimension-score .unit {
  font-size: 16px;
  margin-left: 4px;
}

.report-content-section h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  color: #303133;
}

.report-content {
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
  line-height: 1.8;
  color: #606266;
}

.report-content :deep(h2) {
  font-size: 18px;
  margin: 20px 0 12px 0;
  color: #303133;
}

.report-content :deep(h3) {
  font-size: 16px;
  margin: 16px 0 8px 0;
  color: #606266;
}

.report-content :deep(p) {
  margin: 8px 0;
  text-indent: 2em;
}

.report-content :deep(ul) {
  padding-left: 24px;
  margin: 8px 0;
}

.report-content :deep(li) {
  margin: 4px 0;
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
  
  .dimension-scores {
    flex-direction: column;
  }
}
</style>

<template>
  <div class="dimensions-page">
    <div class="page-header">
      <div class="header-left">
        <h1>维度管理</h1>
        <p class="page-subtitle">管理测评维度和权重配置</p>
      </div>
      <div class="header-actions">
        <el-button type="success" @click="showImportDialog">
          <el-icon><Upload /></el-icon>
          导入维度
        </el-button>
        <el-button type="primary" @click="showCreateDialog">
          <el-icon><Plus /></el-icon>
          新建维度
        </el-button>
      </div>
    </div>
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.totalDimensions }}</div>
            <div class="stat-label">总维度数</div>
          </div>
          <div class="stat-icon">
            <el-icon><DataAnalysis /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.activeDimensions }}</div>
            <div class="stat-label">启用维度</div>
          </div>
          <div class="stat-icon active">
            <el-icon><CircleCheck /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.usedDimensions }}</div>
            <div class="stat-label">已使用</div>
          </div>
          <div class="stat-icon used">
            <el-icon><Connection /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.avgWeight.toFixed(1) }}%</div>
            <div class="stat-label">平均权重</div>
          </div>
          <div class="stat-icon weight">
            <el-icon><TrendCharts /></el-icon>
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
            placeholder="搜索维度名称或描述"
            clearable
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="选择状态" clearable>
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="disabled" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="searchForm.category" placeholder="选择分类" clearable>
            <el-option label="职业维度" value="career" />
            <el-option label="性格维度" value="personality" />
            <el-option label="兴趣维度" value="interest" />
            <el-option label="能力维度" value="ability" />
          </el-select>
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
    
    <!-- 维度列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>维度列表</span>
          <div class="header-actions">
            <el-button
              type="warning"
              size="small"
              :disabled="selectedDimensions.length === 0"
              @click="batchExport"
            >
              批量导出
            </el-button>
            <el-button
              type="danger"
              size="small"
              :disabled="selectedDimensions.length === 0"
              @click="batchDelete"
            >
              批量删除
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table
        v-loading="loading"
        :data="dimensionsList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="name" label="维度名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column label="分类" width="100">
          <template #default="{ row }">
            <el-tag :type="getCategoryTagType(row.category)">
              {{ getCategoryName(row.category) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="weight" label="权重" width="100">
          <template #default="{ row }">
            {{ row.weight }}%
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
              {{ row.status === 'active' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="usageCount" label="使用次数" width="100" />
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="editDimension(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="text" size="small" @click="viewUsage(row)">
              <el-icon><View /></el-icon>
              查看使用
            </el-button>
            <el-dropdown @command="handleDimensionAction">
              <el-button type="text" size="small">
                更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="{ action: 'duplicate', row }">
                    复制维度
                  </el-dropdown-item>
                  <el-dropdown-item 
                    :command="{ action: row.status === 'active' ? 'disable' : 'enable', row }"
                  >
                    {{ row.status === 'active' ? '禁用' : '启用' }}
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'export', row }">
                    导出维度
                  </el-dropdown-item>
                  <el-dropdown-item 
                    :command="{ action: 'delete', row }"
                    class="danger-item"
                  >
                    删除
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
    
    <!-- 创建/编辑维度对话框 -->
    <DimensionEditor
      v-model="editorVisible"
      :dimension-data="currentDimension"
      :is-edit="isEdit"
      @success="handleEditorSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Upload,
  DataAnalysis,
  CircleCheck,
  Connection,
  TrendCharts,
  Search,
  Refresh,
  Edit,
  View,
  ArrowDown
} from '@element-plus/icons-vue'
import { questionApi } from '@/api/cloud'
import dayjs from 'dayjs'
import DimensionEditor from './components/DimensionEditor.vue'

// 响应式数据
const loading = ref(false)
const editorVisible = ref(false)
const isEdit = ref(false)
const currentDimension = ref(null)
const selectedDimensions = ref<any[]>([])

const searchForm = reactive({
  keyword: '',
  status: '',
  category: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const dimensionsList = ref<any[]>([])

const stats = reactive({
  totalDimensions: 0,
  activeDimensions: 0,
  usedDimensions: 0,
  avgWeight: 0
})

// 方法
const loadDimensions = async () => {
  loading.value = true
  try {
    // 调用云函数 API 获取维度数据
    const response = await questionApi.getDimensions()
    
    let dimensions = response.data || []
    
    // 前端过滤
    if (searchForm.keyword) {
      dimensions = dimensions.filter((d: any) => 
        d.name?.includes(searchForm.keyword) || d.code?.includes(searchForm.keyword)
      )
    }
    if (searchForm.status) {
      dimensions = dimensions.filter((d: any) => d.status === searchForm.status)
    }
    if (searchForm.category) {
      dimensions = dimensions.filter((d: any) => d.category === searchForm.category)
    }
    
    // 前端分页
    pagination.total = dimensions.length
    const start = (pagination.page - 1) * pagination.pageSize
    dimensionsList.value = dimensions.slice(start, start + pagination.pageSize)
  } catch (error) {
    ElMessage.error('获取维度列表失败')
    dimensionsList.value = []
  } finally {
    loading.value = false
  }
}

const loadStats = async () => {
  try {
    // 调用云函数获取统计
    const response = await questionApi.getDimensions()
    if (response.success) {
      const dimensions = response.data || []
      stats.totalDimensions = dimensions.length
      stats.activeDimensions = dimensions.filter((d: any) => d.status === 'active').length
      stats.usedDimensions = dimensions.filter((d: any) => d.isUsed).length
      stats.avgWeight = dimensions.length > 0 
        ? dimensions.reduce((sum: number, d: any) => sum + (d.weight || 0), 0) / dimensions.length 
        : 0
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadDimensions()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.category = ''
  pagination.page = 1
  loadDimensions()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  loadDimensions()
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
  loadDimensions()
}

const handleSelectionChange = (selection: any[]) => {
  selectedDimensions.value = selection
}

const showCreateDialog = () => {
  isEdit.value = false
  currentDimension.value = null
  editorVisible.value = true
}

const showImportDialog = () => {
  ElMessage.info('导入维度功能开发中...')
}

const editDimension = (dimension: any) => {
  isEdit.value = true
  currentDimension.value = dimension
  editorVisible.value = true
}

const viewUsage = (dimension: any) => {
  ElMessage.info(`查看维度 "${dimension.name}" 的使用情况功能开发中...`)
}

const handleDimensionAction = async ({ action, row }: { action: string; row: any }) => {
  switch (action) {
    case 'duplicate':
      await duplicateDimension(row)
      break
    case 'enable':
    case 'disable':
      await toggleDimensionStatus(row, action === 'enable' ? 'active' : 'disabled')
      break
    case 'export':
      await exportDimension(row)
      break
    case 'delete':
      await deleteDimension(row)
      break
  }
}

const duplicateDimension = async (dimension: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要复制维度 "${dimension.name}" 吗？`,
      '复制维度确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    const response = await questionApi.createDimension({
      ...dimension,
      name: `${dimension.name} (副本)`,
      code: `${dimension.code}-copy`
    })
    if (response.success) {
      ElMessage.success('维度复制成功')
      loadDimensions()
    } else {
      ElMessage.error(response.message || '维度复制失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('维度复制失败')
    }
  }
}

const toggleDimensionStatus = async (dimension: any, status: string) => {
  const action = status === 'active' ? '启用' : '禁用'
  try {
    await ElMessageBox.confirm(
      `确定要${action}维度 "${dimension.name}" 吗？`,
      `${action}维度确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await questionApi.updateDimension(dimension._id, { status })
    if (response.success) {
      ElMessage.success(`维度${action}成功`)
      loadDimensions()
    } else {
      ElMessage.error(response.message || `维度${action}失败`)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`维度${action}失败`)
    }
  }
}

const exportDimension = async (dimension: any) => {
  try {
    ElMessage.info(`导出维度 "${dimension.name}"...`)
  } catch (error) {
    ElMessage.error('导出维度失败')
  }
}

const deleteDimension = async (dimension: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除维度 "${dimension.name}" 吗？此操作不可恢复。`,
      '删除维度确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await questionApi.deleteDimension(dimension._id)
    if (response.success) {
      ElMessage.success('维度删除成功')
      loadDimensions()
      loadStats()
    } else {
      ElMessage.error(response.message || '维度删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('维度删除失败')
    }
  }
}

const batchExport = async () => {
  try {
    const dimensionIds = selectedDimensions.value.map(dim => dim._id)
    ElMessage.info(`批量导出 ${dimensionIds.length} 个维度...`)
  } catch (error) {
    ElMessage.error('批量导出失败')
  }
}

const batchDelete = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedDimensions.value.length} 个维度吗？此操作不可恢复。`,
      '批量删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // 批量删除每个选中的维度
    const deletePromises = selectedDimensions.value.map(dim => 
      questionApi.deleteDimension(dim._id)
    )
    const results = await Promise.all(deletePromises)
    const failedCount = results.filter(r => !r.success).length
    
    if (failedCount === 0) {
      ElMessage.success('批量删除成功')
    } else {
      ElMessage.warning(`成功删除 ${results.length - failedCount} 个，失败 ${failedCount} 个`)
    }
    loadDimensions()
    loadStats()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量删除失败')
    }
  }
}

const handleEditorSuccess = () => {
  loadDimensions()
  loadStats()
}

const getCategoryName = (category: string) => {
  const categoryNames: Record<string, string> = {
    career: '职业维度',
    personality: '性格维度',
    interest: '兴趣维度',
    ability: '能力维度'
  }
  return categoryNames[category] || category
}

const getCategoryTagType = (category: string) => {
  const tagTypes: Record<string, string> = {
    career: 'primary',
    personality: 'success',
    interest: 'warning',
    ability: 'info'
  }
  return tagTypes[category] || 'info'
}

const formatTime = (time: string) => {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
}

// 生命周期
onMounted(() => {
  loadDimensions()
  loadStats()
})
</script>

<style scoped>
.dimensions-page {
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

.stat-icon.active {
  background: linear-gradient(135deg, #67c23a, #85ce61);
}

.stat-icon.used {
  background: linear-gradient(135deg, #e6a23c, #ebb563);
}

.stat-icon.weight {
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

.danger-item {
  color: #f56c6c;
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
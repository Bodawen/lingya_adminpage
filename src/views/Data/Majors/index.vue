<template>
  <div class="majors-page">
    <div class="page-header">
      <div class="header-left">
        <h1>专业数据管理</h1>
        <p class="page-subtitle">管理专业信息、介绍和相关数据</p>
      </div>
      <div class="header-actions">
        <el-button type="success" @click="showImportDialog">
          <el-icon><Upload /></el-icon>
          导入专业数据
        </el-button>
        <el-button type="primary" @click="showCreateDialog">
          <el-icon><Plus /></el-icon>
          新建专业
        </el-button>
      </div>
    </div>
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.totalMajors }}</div>
            <div class="stat-label">总专业数</div>
          </div>
          <div class="stat-icon">
            <el-icon><School /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.activeMajors }}</div>
            <div class="stat-label">启用专业</div>
          </div>
          <div class="stat-icon active">
            <el-icon><CircleCheck /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.categories }}</div>
            <div class="stat-label">专业类别</div>
          </div>
          <div class="stat-icon categories">
            <el-icon><Grid /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.recommendedMajors }}</div>
            <div class="stat-label">推荐专业</div>
          </div>
          <div class="stat-icon recommended">
            <el-icon><Star /></el-icon>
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
            placeholder="搜索专业名称或代码"
            clearable
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="专业类别">
          <el-select v-model="searchForm.category" placeholder="选择类别" clearable>
            <el-option label="工学" value="engineering" />
            <el-option label="理学" value="science" />
            <el-option label="文学" value="literature" />
            <el-option label="经济学" value="economics" />
            <el-option label="管理学" value="management" />
            <el-option label="医学" value="medicine" />
            <el-option label="艺术学" value="arts" />
            <el-option label="法学" value="law" />
          </el-select>
        </el-form-item>
        <el-form-item label="学历层次">
          <el-select v-model="searchForm.level" placeholder="选择层次" clearable>
            <el-option label="本科" value="undergraduate" />
            <el-option label="硕士" value="master" />
            <el-option label="博士" value="doctor" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="选择状态" clearable>
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="disabled" />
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
    
    <!-- 专业列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>专业列表</span>
          <div class="header-actions">
            <el-button
              type="warning"
              size="small"
              :disabled="selectedMajors.length === 0"
              @click="batchExport"
            >
              批量导出
            </el-button>
            <el-button
              type="success"
              size="small"
              :disabled="selectedMajors.length === 0"
              @click="batchUpdate"
            >
              批量更新
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table
        v-loading="loading"
        :data="majorsList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="code" label="专业代码" width="120" />
        <el-table-column prop="name" label="专业名称" min-width="200" show-overflow-tooltip />
        <el-table-column label="类别" width="100">
          <template #default="{ row }">
            <el-tag :type="getCategoryTagType(row.category)">
              {{ getCategoryName(row.category) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="学历层次" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelTagType(row.level)" size="small">
              {{ getLevelName(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
              {{ row.status === 'active' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="推荐" width="80">
          <template #default="{ row }">
            <el-switch
              v-model="row.isRecommended"
              @change="toggleRecommended(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="employmentRate" label="就业率" width="100">
          <template #default="{ row }">
            {{ row.employmentRate ? row.employmentRate + '%' : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="avgSalary" label="平均薪资" width="120">
          <template #default="{ row }">
            {{ row.avgSalary ? '¥' + row.avgSalary : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="updatedAt" label="更新时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.updatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="viewMajorDetail(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button type="text" size="small" @click="editMajor(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-dropdown @command="handleMajorAction">
              <el-button type="text" size="small">
                更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="{ action: 'duplicate', row }">
                    复制专业
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'viewDimensions', row }">
                    查看维度
                  </el-dropdown-item>
                  <el-dropdown-item 
                    :command="{ action: row.status === 'active' ? 'disable' : 'enable', row }"
                  >
                    {{ row.status === 'active' ? '禁用' : '启用' }}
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
    
    <!-- 专业编辑器 -->
    <MajorEditor
      v-model="editorVisible"
      :major-data="currentMajor"
      :is-edit="isEdit"
      @success="handleEditorSuccess"
    />
    
    <!-- 专业详情 -->
    <MajorDetail
      v-model="detailVisible"
      :major-id="currentMajorId"
    />
    
    <!-- 导入对话框 -->
    <ImportDialog
      v-model="importDialogVisible"
      @success="handleImportSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Upload,
  School,
  CircleCheck,
  Grid,
  Star,
  Search,
  Refresh,
  View,
  Edit,
  ArrowDown
} from '@element-plus/icons-vue'
import { majorApi } from '@/api/cloud'
import dayjs from 'dayjs'
import MajorEditor from './components/MajorEditor.vue'
import MajorDetail from './components/MajorDetail.vue'
import ImportDialog from './components/ImportDialog.vue'

// 响应式数据
const loading = ref(false)
const editorVisible = ref(false)
const detailVisible = ref(false)
const importDialogVisible = ref(false)
const isEdit = ref(false)
const currentMajor = ref<any>(null)
const currentMajorId = ref('')
const selectedMajors = ref<any[]>([])

const searchForm = reactive({
  keyword: '',
  category: '',
  level: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const majorsList = ref([])

const stats = reactive({
  totalMajors: 0,
  activeMajors: 0,
  categories: 0,
  recommendedMajors: 0
})

// 方法
const loadMajors = async () => {
  loading.value = true
  try {
    const response = await majorApi.getMajors({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      category: searchForm.category
    })
    
    if (response.success) {
      majorsList.value = response.data?.list || []
      pagination.total = response.data?.total || 0
    } else {
      console.error('获取专业列表失败:', response.message)
      majorsList.value = []
      pagination.total = 0
    }
  } catch (error) {
    console.error('获取专业列表失败:', error)
    ElMessage.error('获取专业列表失败')
    majorsList.value = []
  } finally {
    loading.value = false
  }
}

const loadStats = async () => {
  try {
    const response = await majorApi.getMajorStats()
    if (response.success && response.data) {
      stats.totalMajors = response.data.totalMajors || 0
      stats.activeMajors = response.data.activeMajors || 0
      stats.categories = response.data.categories || 0
      stats.recommendedMajors = response.data.recommendedMajors || 0
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadMajors()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.category = ''
  searchForm.level = ''
  searchForm.status = ''
  pagination.page = 1
  loadMajors()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  loadMajors()
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
  loadMajors()
}

const handleSelectionChange = (selection: any[]) => {
  selectedMajors.value = selection
}

const showCreateDialog = () => {
  isEdit.value = false
  currentMajor.value = null
  editorVisible.value = true
}

const showImportDialog = () => {
  importDialogVisible.value = true
}

const viewMajorDetail = (major: any) => {
  currentMajorId.value = major._id
  detailVisible.value = true
}

const editMajor = (major: any) => {
  isEdit.value = true
  currentMajor.value = major
  editorVisible.value = true
}

const toggleRecommended = async (major: any) => {
  try {
    const response = await majorApi.updateMajor(major._id, { isRecommended: major.isRecommended })
    if (response.success) {
      ElMessage.success(`专业推荐状态${major.isRecommended ? '启用' : '禁用'}成功`)
    } else {
      major.isRecommended = !major.isRecommended
      ElMessage.error(response.message || '更新推荐状态失败')
    }
  } catch (error) {
    major.isRecommended = !major.isRecommended
    ElMessage.error('更新推荐状态失败')
  }
}

const handleMajorAction = async ({ action, row }: { action: string; row: any }) => {
  switch (action) {
    case 'duplicate':
      await duplicateMajor(row)
      break
    case 'viewDimensions':
      viewMajorDimensions(row)
      break
    case 'enable':
    case 'disable':
      await toggleMajorStatus(row, action === 'enable' ? 'active' : 'disabled')
      break
    case 'delete':
      await deleteMajor(row)
      break
  }
}

const duplicateMajor = async (major: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要复制专业 "${major.name}" 吗？`,
      '复制专业确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    const response = await majorApi.createMajor({
      ...major,
      name: `${major.name} (副本)`,
      code: `${major.code}-copy`
    })
    if (response.success) {
      ElMessage.success('专业复制成功')
      loadMajors()
    } else {
      ElMessage.error(response.message || '专业复制失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('专业复制失败')
    }
  }
}

const viewMajorDimensions = (major: any) => {
  ElMessage.info(`查看专业 "${major.name}" 的维度配置功能开发中...`)
}

const toggleMajorStatus = async (major: any, status: string) => {
  const action = status === 'active' ? '启用' : '禁用'
  try {
    await ElMessageBox.confirm(
      `确定要${action}专业 "${major.name}" 吗？`,
      `${action}专业确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await majorApi.updateMajor(major._id, { status })
    if (response.success) {
      ElMessage.success(`专业${action}成功`)
      loadMajors()
    } else {
      ElMessage.error(response.message || `专业${action}失败`)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`专业${action}失败`)
    }
  }
}

const deleteMajor = async (major: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除专业 "${major.name}" 吗？此操作不可恢复。`,
      '删除专业确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await majorApi.deleteMajor(major._id)
    if (response.success) {
      ElMessage.success('专业删除成功')
      loadMajors()
      loadStats()
    } else {
      ElMessage.error(response.message || '专业删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('专业删除失败')
    }
  }
}

const batchExport = async () => {
  try {
    const majorIds = selectedMajors.value.map(major => major._id)
    ElMessage.info(`批量导出 ${majorIds.length} 个专业...`)
  } catch (error) {
    ElMessage.error('批量导出失败')
  }
}

const batchUpdate = async () => {
  try {
    ElMessage.info(`批量更新 ${selectedMajors.value.length} 个专业功能开发中...`)
  } catch (error) {
    ElMessage.error('批量更新失败')
  }
}

const handleEditorSuccess = () => {
  loadMajors()
  loadStats()
}

const handleImportSuccess = () => {
  loadMajors()
  loadStats()
}

const getCategoryName = (category: string) => {
  const categoryNames: Record<string, string> = {
    engineering: '工学',
    science: '理学',
    literature: '文学',
    economics: '经济学',
    management: '管理学',
    medicine: '医学',
    arts: '艺术学',
    law: '法学'
  }
  return categoryNames[category] || category
}

const getCategoryTagType = (category: string) => {
  const tagTypes: Record<string, string> = {
    engineering: 'primary',
    science: 'success',
    literature: 'warning',
    economics: 'info',
    management: 'danger',
    medicine: '',
    arts: 'success',
    law: 'warning'
  }
  return tagTypes[category] || 'info'
}

const getLevelName = (level: string) => {
  const levelNames: Record<string, string> = {
    undergraduate: '本科',
    master: '硕士',
    doctor: '博士'
  }
  return levelNames[level] || level
}

const getLevelTagType = (level: string) => {
  const tagTypes: Record<string, string> = {
    undergraduate: 'primary',
    master: 'success',
    doctor: 'warning'
  }
  return tagTypes[level] || 'info'
}

const formatTime = (time: string) => {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
}

// 生命周期
onMounted(() => {
  loadMajors()
  loadStats()
})
</script>

<style scoped>
.majors-page {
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

.stat-icon.categories {
  background: linear-gradient(135deg, #e6a23c, #ebb563);
}

.stat-icon.recommended {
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
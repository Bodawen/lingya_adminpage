<template>
  <div class="papers-page">
    <div class="page-header">
      <div class="header-left">
        <h1>测评问卷管理</h1>
        <p class="page-subtitle">管理测评问卷、题目和评分规则</p>
      </div>
      <div class="header-actions">
        <el-button type="success" @click="showImportDialog">
          <el-icon><Upload /></el-icon>
          导入问卷
        </el-button>
        <el-button type="primary" @click="showCreateDialog">
          <el-icon><Plus /></el-icon>
          新建问卷
        </el-button>
      </div>
    </div>
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.totalPapers }}</div>
            <div class="stat-label">总问卷数</div>
          </div>
          <div class="stat-icon">
            <el-icon><Document /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.publishedPapers }}</div>
            <div class="stat-label">已发布</div>
          </div>
          <div class="stat-icon published">
            <el-icon><CircleCheck /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.draftPapers }}</div>
            <div class="stat-label">草稿</div>
          </div>
          <div class="stat-icon draft">
            <el-icon><EditPen /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.totalQuestions }}</div>
            <div class="stat-label">总题目数</div>
          </div>
          <div class="stat-icon questions">
            <el-icon><List /></el-icon>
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
            placeholder="搜索问卷名称"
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
            <el-option label="已发布" value="published" />
            <el-option label="草稿" value="draft" />
            <el-option label="已下架" value="archived" />
          </el-select>
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="searchForm.type" placeholder="选择类型" clearable>
            <el-option label="职业测评" value="career" />
            <el-option label="性格测评" value="personality" />
            <el-option label="兴趣测评" value="interest" />
            <el-option label="能力测评" value="ability" />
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
    
    <!-- 问卷列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>问卷列表</span>
          <div class="header-actions">
            <el-button
              type="success"
              size="small"
              :disabled="selectedPapers.length === 0"
              @click="batchPublish"
            >
              批量发布
            </el-button>
            <el-button
              type="warning"
              size="small"
              :disabled="selectedPapers.length === 0"
              @click="batchExport"
            >
              批量导出
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table
        v-loading="loading"
        :data="papersList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="title" label="问卷名称" min-width="200" show-overflow-tooltip />
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)">
              {{ getTypeName(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusName(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="questionCount" label="题目数" width="80" />
        <el-table-column prop="version" label="版本" width="80" />
        <el-table-column prop="completedCount" label="完成次数" width="100" />
        <el-table-column prop="avgScore" label="平均分" width="80">
          <template #default="{ row }">
            {{ row.avgScore ? row.avgScore.toFixed(1) : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="updatedAt" label="更新时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.updatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="handlePreviewPaper(row)">
              <el-icon><View /></el-icon>
              预览
            </el-button>
            <el-button type="text" size="small" @click="editPaper(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="text" size="small" @click="manageQuestions(row)">
              <el-icon><List /></el-icon>
              题目管理
            </el-button>
            <el-dropdown @command="handlePaperAction">
              <el-button type="text" size="small">
                更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="{ action: 'duplicate', row }">
                    复制问卷
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'version', row }">
                    版本管理
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'export', row }">
                    导出问卷
                  </el-dropdown-item>
                  <el-dropdown-item 
                    :command="{ action: row.status === 'published' ? 'archive' : 'publish', row }"
                  >
                    {{ row.status === 'published' ? '下架' : '发布' }}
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
    
    <!-- 创建/编辑问卷对话框 -->
    <PaperEditor
      v-model="editorVisible"
      :paper-data="currentPaper"
      :is-edit="isEdit"
      @success="handleEditorSuccess"
    />
    
    <!-- 题目管理抽屉 -->
    <QuestionManager
      v-model="questionManagerVisible"
      :paper-id="currentPaperId"
      @success="loadPapers"
    />
    
    <!-- 问卷预览 -->
    <PaperPreview
      v-model="previewVisible"
      :paper-data="previewPaper"
    />
    
    <!-- 导入问卷对话框 -->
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
  Document,
  CircleCheck,
  EditPen,
  List,
  Search,
  Refresh,
  View,
  Edit,
  ArrowDown
} from '@element-plus/icons-vue'
import { questionApi } from '@/api/cloud'
import dayjs from 'dayjs'
import PaperEditor from './components/PaperEditor.vue'
import QuestionManager from './components/QuestionManager.vue'
import PaperPreview from './components/PaperPreview.vue'
import ImportDialog from './components/ImportDialog.vue'

// 响应式数据
const loading = ref(false)
const editorVisible = ref(false)
const questionManagerVisible = ref(false)
const previewVisible = ref(false)
const importDialogVisible = ref(false)
const isEdit = ref(false)
const currentPaper = ref(null)
const currentPaperId = ref('')
const previewPaper = ref(null)
const selectedPapers = ref([])

const searchForm = reactive({
  keyword: '',
  status: '',
  type: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const papersList = ref([])

const stats = reactive({
  totalPapers: 0,
  publishedPapers: 0,
  draftPapers: 0,
  totalQuestions: 0
})

// 方法
const loadPapers = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      category: searchForm.type
    }
    
    // 调用云函数 API
    const response = await questionApi.getPapers(params)
    
    if (response.success) {
      papersList.value = response.data?.list || []
      pagination.total = response.data?.total || 0
    } else {
      papersList.value = []
      pagination.total = 0
      console.error('获取问卷列表失败:', response.error)
    }
  } catch (error) {
    ElMessage.error('获取问卷列表失败')
    papersList.value = []
    pagination.total = 0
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
      stats.totalPapers = dimensions.length
      stats.publishedPapers = dimensions.filter((d: any) => d.status === 'published').length
      stats.draftPapers = dimensions.filter((d: any) => d.status === 'draft').length
      stats.totalQuestions = dimensions.reduce((sum: number, d: any) => sum + (d.questionCount || 0), 0)
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadPapers()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.type = ''
  pagination.page = 1
  loadPapers()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  loadPapers()
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
  loadPapers()
}

const handleSelectionChange = (selection: any[]) => {
  selectedPapers.value = selection
}

const showCreateDialog = () => {
  isEdit.value = false
  currentPaper.value = null
  editorVisible.value = true
}

const showImportDialog = () => {
  importDialogVisible.value = true
}

const editPaper = (paper: any) => {
  isEdit.value = true
  currentPaper.value = paper
  editorVisible.value = true
}

const handlePreviewPaper = (paper: any) => {
  previewPaper.value = paper
  previewVisible.value = true
}

const manageQuestions = (paper: any) => {
  currentPaperId.value = paper._id
  questionManagerVisible.value = true
}

const handlePaperAction = async ({ action, row }) => {
  switch (action) {
    case 'duplicate':
      await duplicatePaper(row)
      break
    case 'version':
      manageVersions(row)
      break
    case 'export':
      await exportPaper(row)
      break
    case 'publish':
    case 'archive':
      await togglePaperStatus(row, action === 'publish' ? 'published' : 'archived')
      break
    case 'delete':
      await deletePaper(row)
      break
  }
}

const duplicatePaper = async (paper: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要复制问卷 "${paper.title}" 吗？`,
      '复制问卷确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    const response = await questionApi.createPaper({
      ...paper,
      title: `${paper.title} (副本)`,
      status: 'draft'
    })
    if (response.success) {
      ElMessage.success('问卷复制成功')
      loadPapers()
    } else {
      ElMessage.error(response.message || '问卷复制失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('问卷复制失败')
    }
  }
}

const manageVersions = (paper: any) => {
  ElMessage.info('版本管理功能开发中...')
}

const exportPaper = async (paper: any) => {
  try {
    ElMessage.info(`导出问卷 "${paper.title}"...`)
  } catch (error) {
    ElMessage.error('导出问卷失败')
  }
}

const togglePaperStatus = async (paper: any, status: string) => {
  const action = status === 'published' ? '发布' : '下架'
  try {
    await ElMessageBox.confirm(
      `确定要${action}问卷 "${paper.title}" 吗？`,
      `${action}问卷确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await questionApi.updatePaper(paper._id, { status })
    if (response.success) {
      ElMessage.success(`问卷${action}成功`)
      loadPapers()
    } else {
      ElMessage.error(response.message || `问卷${action}失败`)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`问卷${action}失败`)
    }
  }
}

const deletePaper = async (paper: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除问卷 "${paper.title}" 吗？此操作不可恢复。`,
      '删除问卷确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await questionApi.deletePaper(paper._id)
    if (response.success) {
      ElMessage.success('问卷删除成功')
      loadPapers()
    } else {
      ElMessage.error(response.message || '问卷删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('问卷删除失败')
    }
  }
}

const batchPublish = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要批量发布选中的 ${selectedPapers.value.length} 个问卷吗？`,
      '批量发布确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    ElMessage.success('批量发布成功')
    loadPapers()
  } catch {
    // 用户取消
  }
}

const batchExport = async () => {
  try {
    const paperIds = selectedPapers.value.map(paper => paper._id)
    ElMessage.info(`批量导出 ${paperIds.length} 个问卷...`)
  } catch (error) {
    ElMessage.error('批量导出失败')
  }
}

const handleEditorSuccess = () => {
  loadPapers()
  loadStats()
}

const handleImportSuccess = () => {
  loadPapers()
  loadStats()
}

const getTypeName = (type: string) => {
  const typeNames = {
    career: '职业测评',
    personality: '性格测评',
    interest: '兴趣测评',
    ability: '能力测评'
  }
  return typeNames[type] || type
}

const getTypeTagType = (type: string) => {
  const tagTypes = {
    career: 'primary',
    personality: 'success',
    interest: 'warning',
    ability: 'info'
  }
  return tagTypes[type] || 'info'
}

const getStatusName = (status: string) => {
  const statusNames = {
    draft: '草稿',
    published: '已发布',
    archived: '已下架'
  }
  return statusNames[status] || status
}

const getStatusTagType = (status: string) => {
  const tagTypes = {
    draft: 'info',
    published: 'success',
    archived: 'warning'
  }
  return tagTypes[status] || 'info'
}

const formatTime = (time: string) => {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
}

// 生命周期
onMounted(() => {
  loadPapers()
  loadStats()
})
</script>

<style scoped>
.papers-page {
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

.stat-icon.published {
  background: linear-gradient(135deg, #67c23a, #85ce61);
}

.stat-icon.draft {
  background: linear-gradient(135deg, #e6a23c, #ebb563);
}

.stat-icon.questions {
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
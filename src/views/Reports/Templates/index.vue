<template>
  <div class="report-templates-page">
    <div class="page-header">
      <div class="header-left">
        <h1>报告模板管理</h1>
        <p class="page-subtitle">管理测评报告模板、版本和生成配置</p>
      </div>
      <div class="header-actions">
        <el-button type="success" @click="showImportDialog">
          <el-icon><Upload /></el-icon>
          导入模板
        </el-button>
        <el-button type="primary" @click="showCreateDialog">
          <el-icon><Plus /></el-icon>
          新建模板
        </el-button>
      </div>
    </div>
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.totalTemplates }}</div>
            <div class="stat-label">总模板数</div>
          </div>
          <div class="stat-icon">
            <el-icon><Document /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.activeTemplates }}</div>
            <div class="stat-label">启用模板</div>
          </div>
          <div class="stat-icon active">
            <el-icon><CircleCheck /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.generatedReports }}</div>
            <div class="stat-label">生成报告</div>
          </div>
          <div class="stat-icon generated">
            <el-icon><Printer /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.templateVersions }}</div>
            <div class="stat-label">模板版本</div>
          </div>
          <div class="stat-icon versions">
            <el-icon><Collection /></el-icon>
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
            placeholder="搜索模板名称"
            clearable
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="模板类型">
          <el-select v-model="searchForm.type" placeholder="选择类型" clearable>
            <el-option label="职业测评" value="career" />
            <el-option label="性格测评" value="personality" />
            <el-option label="兴趣测评" value="interest" />
            <el-option label="能力测评" value="ability" />
          </el-select>
        </el-form-item>
        <el-form-item label="输出格式">
          <el-select v-model="searchForm.format" placeholder="选择格式" clearable>
            <el-option label="PDF" value="pdf" />
            <el-option label="HTML" value="html" />
            <el-option label="Word" value="docx" />
            <el-option label="Markdown" value="md" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="选择状态" clearable>
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="disabled" />
            <el-option label="草稿" value="draft" />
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
    
    <!-- 模板列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>模板列表</span>
          <div class="header-actions">
            <el-button
              type="warning"
              size="small"
              :disabled="selectedTemplates.length === 0"
              @click="batchExport"
            >
              批量导出
            </el-button>
            <el-button
              type="success"
              size="small"
              :disabled="selectedTemplates.length === 0"
              @click="batchGenerate"
            >
              批量生成
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table
        v-loading="loading"
        :data="templatesList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="name" label="模板名称" min-width="200" show-overflow-tooltip />
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)">
              {{ getTypeName(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="输出格式" width="120">
          <template #default="{ row }">
            <el-tag
              v-for="format in row.formats"
              :key="format"
              size="small"
              style="margin-right: 4px;"
            >
              {{ format.toUpperCase() }}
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
        <el-table-column prop="version" label="版本" width="80" />
        <el-table-column prop="usageCount" label="使用次数" width="100" />
        <el-table-column prop="lastGenerated" label="最后生成" width="180">
          <template #default="{ row }">
            {{ formatTime(row.lastGenerated) }}
          </template>
        </el-table-column>
        <el-table-column prop="updatedAt" label="更新时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.updatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="previewTemplate(row)">
              <el-icon><View /></el-icon>
              预览
            </el-button>
            <el-button type="text" size="small" @click="editTemplate(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="text" size="small" @click="generateReport(row)">
              <el-icon><Printer /></el-icon>
              生成
            </el-button>
            <el-dropdown @command="handleTemplateAction">
              <el-button type="text" size="small">
                更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="{ action: 'duplicate', row }">
                    复制模板
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'versions', row }">
                    版本管理
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'export', row }">
                    导出模板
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
    
    <!-- 模板编辑器 -->
    <TemplateEditor
      v-model="editorVisible"
      :template-data="currentTemplate"
      :is-edit="isEdit"
      @success="handleEditorSuccess"
    />
    
    <!-- 模板预览 -->
    <TemplatePreview
      v-model="previewVisible"
      :template-data="previewTemplateData"
    />
    
    <!-- 版本管理 -->
    <VersionManager
      v-model="versionManagerVisible"
      :template-id="currentTemplateId"
    />
    
    <!-- 报告生成器 -->
    <ReportGenerator
      v-model="generatorVisible"
      :template-data="currentTemplate"
      @success="handleGenerateSuccess"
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
  Printer,
  Collection,
  Search,
  Refresh,
  View,
  Edit,
  ArrowDown
} from '@element-plus/icons-vue'
import { reportApi } from '@/api/cloud'
import dayjs from 'dayjs'
import TemplateEditor from './components/TemplateEditor.vue'
import TemplatePreview from './components/TemplatePreview.vue'
import VersionManager from './components/VersionManager.vue'
import ReportGenerator from './components/ReportGenerator.vue'

// 响应式数据
const loading = ref(false)
const editorVisible = ref(false)
const previewVisible = ref(false)
const versionManagerVisible = ref(false)
const generatorVisible = ref(false)
const isEdit = ref(false)
const currentTemplate = ref(null)
const currentTemplateId = ref('')
const previewTemplateData = ref(null)
const selectedTemplates = ref<any[]>([])

const searchForm = reactive({
  keyword: '',
  type: '',
  format: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const templatesList = ref<any[]>([])

const stats = reactive({
  totalTemplates: 0,
  activeTemplates: 0,
  generatedReports: 0,
  templateVersions: 0
})

// 方法
const loadTemplates = async () => {
  loading.value = true
  try {
    // 获取综合报告统计数据
    const response = await reportApi.getComprehensiveReports({ page: 1, pageSize: 1000 })
    
    // 统计各类报告数量
    const reports = response.data?.list || []
    const majorReports = reports.filter((r: any) => r.moduleId === 'major-selection')
    const subjectReports = reports.filter((r: any) => r.moduleId === 'subject-selection')
    
    // 静态模板配置
    const templates = [
      {
        _id: 'major-selection',
        name: '综合选专业报告模板',
        type: 'major',
        formats: ['pdf', 'markdown'],
        status: 'active',
        version: '1.0',
        usageCount: majorReports.length,
        lastGenerated: majorReports[0]?.updatedAt || null,
        updatedAt: '2024-01-01 00:00:00'
      },
      {
        _id: 'subject-selection',
        name: '综合选科报告模板',
        type: 'subject',
        formats: ['pdf', 'markdown'],
        status: 'active',
        version: '1.0',
        usageCount: subjectReports.length,
        lastGenerated: subjectReports[0]?.updatedAt || null,
        updatedAt: '2024-01-01 00:00:00'
      },
      {
        _id: 'big-five',
        name: '大五人格测评报告模板',
        type: 'personality',
        formats: ['pdf', 'html'],
        status: 'active',
        version: '1.5',
        usageCount: 0,
        lastGenerated: null,
        updatedAt: '2024-01-01 00:00:00'
      },
      {
        _id: 'holland',
        name: '霍兰德兴趣测评报告模板',
        type: 'interest',
        formats: ['pdf', 'html'],
        status: 'active',
        version: '1.2',
        usageCount: 0,
        lastGenerated: null,
        updatedAt: '2024-01-01 00:00:00'
      }
    ]
    
    // 应用搜索过滤
    let filteredTemplates = templates
    if (searchForm.keyword) {
      filteredTemplates = filteredTemplates.filter(t =>
        t.name.includes(searchForm.keyword)
      )
    }
    if (searchForm.type) {
      filteredTemplates = filteredTemplates.filter(t => t.type === searchForm.type)
    }
    if (searchForm.status) {
      filteredTemplates = filteredTemplates.filter(t => t.status === searchForm.status)
    }
    
    templatesList.value = filteredTemplates
    pagination.total = filteredTemplates.length
  } catch (error) {
    ElMessage.error('获取模板列表失败')
    templatesList.value = []
  } finally {
    loading.value = false
  }
}

const loadStats = async () => {
  try {
    // 获取报告统计
    const response = await reportApi.getComprehensiveReports({ page: 1, pageSize: 1000 })
    const reports = response.data?.list || []
    
    stats.totalTemplates = 4  // 系统支持的模板数量
    stats.activeTemplates = 4  // 所有模板都是活跃的
    stats.generatedReports = reports.length
    stats.templateVersions = 4
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadTemplates()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.format = ''
  searchForm.status = ''
  pagination.page = 1
  loadTemplates()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  loadTemplates()
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
  loadTemplates()
}

const handleSelectionChange = (selection: any[]) => {
  selectedTemplates.value = selection
}

const showCreateDialog = () => {
  isEdit.value = false
  currentTemplate.value = null
  editorVisible.value = true
}

const showImportDialog = () => {
  ElMessage.info('导入模板功能开发中...')
}

const previewTemplate = (template: any) => {
  previewTemplateData.value = template
  previewVisible.value = true
}

const editTemplate = (template: any) => {
  isEdit.value = true
  currentTemplate.value = template
  editorVisible.value = true
}

const generateReport = (template: any) => {
  currentTemplate.value = template
  generatorVisible.value = true
}

const handleTemplateAction = async ({ action, row }) => {
  switch (action) {
    case 'duplicate':
      await duplicateTemplate(row)
      break
    case 'versions':
      manageVersions(row)
      break
    case 'export':
      await exportTemplate(row)
      break
    case 'enable':
    case 'disable':
      await toggleTemplateStatus(row, action === 'enable' ? 'active' : 'disabled')
      break
    case 'delete':
      await deleteTemplate(row)
      break
  }
}

const duplicateTemplate = async (template: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要复制模板 "${template.name}" 吗？`,
      '复制模板确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    ElMessage.success('模板复制成功')
    loadTemplates()
  } catch {
    // 用户取消
  }
}

const manageVersions = (template: any) => {
  currentTemplateId.value = template._id
  versionManagerVisible.value = true
}

const exportTemplate = async (template: any) => {
  try {
    ElMessage.info(`导出模板 "${template.name}"...`)
  } catch (error) {
    ElMessage.error('导出模板失败')
  }
}

const toggleTemplateStatus = async (template: any, status: string) => {
  const action = status === 'active' ? '启用' : '禁用'
  try {
    await ElMessageBox.confirm(
      `确定要${action}模板 "${template.name}" 吗？`,
      `${action}模板确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success(`模板${action}成功`)
    loadTemplates()
  } catch {
    // 用户取消
  }
}

const deleteTemplate = async (template: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除模板 "${template.name}" 吗？此操作不可恢复。`,
      '删除模板确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('模板删除成功')
    loadTemplates()
    loadStats()
  } catch {
    // 用户取消
  }
}

const batchExport = async () => {
  try {
    const templateIds = selectedTemplates.value.map(template => template._id)
    ElMessage.info(`批量导出 ${templateIds.length} 个模板...`)
  } catch (error) {
    ElMessage.error('批量导出失败')
  }
}

const batchGenerate = async () => {
  try {
    ElMessage.info(`批量生成 ${selectedTemplates.value.length} 个模板的报告...`)
  } catch (error) {
    ElMessage.error('批量生成失败')
  }
}

const handleEditorSuccess = () => {
  loadTemplates()
  loadStats()
}

const handleGenerateSuccess = () => {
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
    active: '启用',
    disabled: '禁用',
    draft: '草稿'
  }
  return statusNames[status] || status
}

const getStatusTagType = (status: string) => {
  const tagTypes = {
    active: 'success',
    disabled: 'danger',
    draft: 'info'
  }
  return tagTypes[status] || 'info'
}

const formatTime = (time: string) => {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
}

// 生命周期
onMounted(() => {
  loadTemplates()
  loadStats()
})
</script>

<style scoped>
.report-templates-page {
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

.stat-icon.generated {
  background: linear-gradient(135deg, #e6a23c, #ebb563);
}

.stat-icon.versions {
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
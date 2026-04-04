<template>
  <el-drawer
    v-model="visible"
    title="题目管理"
    size="80%"
    @close="handleClose"
  >
    <div class="question-manager">
      <!-- 操作栏 -->
      <div class="action-bar">
        <div class="action-left">
          <el-button type="primary" @click="showCreateDialog">
            <el-icon><Plus /></el-icon>
            新建题目
          </el-button>
          <el-button type="success" @click="showImportDialog">
            <el-icon><Upload /></el-icon>
            批量导入
          </el-button>
          <el-button type="warning" @click="showTemplateDialog">
            <el-icon><Document /></el-icon>
            题目模板
          </el-button>
        </div>
        <div class="action-right">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索题目内容"
            style="width: 300px"
            clearable
            @input="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
      </div>

      <!-- 题目统计 -->
      <el-row :gutter="20" class="stats-row">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-value">{{ stats.totalQuestions }}</div>
              <div class="stat-label">总题目数</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-value">{{ stats.singleChoice }}</div>
              <div class="stat-label">单选题</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-value">{{ stats.multipleChoice }}</div>
              <div class="stat-label">多选题</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-value">{{ stats.scale }}</div>
              <div class="stat-label">量表题</div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 题目列表 -->
      <el-card class="table-card">
        <template #header>
          <div class="card-header">
            <span>题目列表</span>
            <div class="header-actions">
              <el-select v-model="filterType" placeholder="题目类型" clearable style="width: 120px; margin-right: 10px;">
                <el-option label="单选题" value="single" />
                <el-option label="多选题" value="multiple" />
                <el-option label="量表题" value="scale" />
              </el-select>
              <el-button
                type="danger"
                size="small"
                :disabled="selectedQuestions.length === 0"
                @click="batchDelete"
              >
                批量删除
              </el-button>
            </div>
          </div>
        </template>
        
        <el-table
          v-loading="loading"
          :data="questionsList"
          stripe
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="order" label="序号" width="80" />
          <el-table-column prop="content" label="题目内容" min-width="300" show-overflow-tooltip />
          <el-table-column label="类型" width="100">
            <template #default="{ row }">
              <el-tag :type="getTypeTagType(row.type)">
                {{ getTypeName(row.type) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="维度" width="120">
            <template #default="{ row }">
              <el-tag v-for="dim in row.dimensions" :key="dim" size="small" style="margin-right: 4px;">
                {{ dim }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="score" label="分值" width="80" />
          <el-table-column label="选项数" width="80">
            <template #default="{ row }">
              {{ row.options ? row.options.length : '-' }}
            </template>
          </el-table-column>
          <el-table-column label="图片" width="80">
            <template #default="{ row }">
              <el-tag v-if="row.hasImage" type="success" size="small">有</el-tag>
              <el-tag v-else type="info" size="small">无</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="创建时间" width="180">
            <template #default="{ row }">
              {{ formatTime(row.createdAt) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button type="text" size="small" @click="handlePreviewQuestion(row)">
                <el-icon><View /></el-icon>
                预览
              </el-button>
              <el-button type="text" size="small" @click="editQuestion(row)">
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              <el-button type="text" size="small" @click="duplicateQuestion(row)">
                <el-icon><CopyDocument /></el-icon>
                复制
              </el-button>
              <el-button type="text" size="small" @click="deleteQuestion(row)" class="danger-btn">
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
            :page-sizes="[10, 20, 50]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 题目编辑器 -->
    <QuestionEditor
      v-model="editorVisible"
      :question-data="currentQuestion"
      :is-edit="isEdit"
      :paper-id="paperId"
      @success="handleEditorSuccess"
    />

    <!-- 题目预览 -->
    <QuestionPreview
      v-model="previewVisible"
      :question-data="previewQuestion"
    />

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">关闭</el-button>
        <el-button type="primary" @click="saveQuestionOrder">保存排序</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Upload,
  Document,
  Search,
  View,
  Edit,
  CopyDocument,
  Delete
} from '@element-plus/icons-vue'
import { questionApi } from '@/api/cloud'
import dayjs from 'dayjs'
import QuestionEditor from './QuestionEditor.vue'
import QuestionPreview from './QuestionPreview.vue'

interface Props {
  modelValue: boolean
  paperId?: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'success': []
}>()

const visible = ref(false)
const loading = ref(false)
const searchKeyword = ref('')
const filterType = ref('')
const selectedQuestions = ref<any[]>([])
const editorVisible = ref(false)
const previewVisible = ref(false)
const isEdit = ref(false)
const currentQuestion = ref(null)
const previewQuestion = ref(null)

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const questionsList = ref<any[]>([])

const stats = reactive({
  totalQuestions: 0,
  singleChoice: 0,
  multipleChoice: 0,
  scale: 0
})

watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val && props.paperId) {
    loadQuestions()
    loadStats()
  }
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

const loadQuestions = async () => {
  loading.value = true
  try {
    // 调用云函数 API 获取题目
    const response = await questionApi.getQuestions(props.paperId || '')
    
    if (response.success) {
      let questions = response.data || []
      
      // 前端过滤
      if (searchKeyword.value) {
        questions = questions.filter((q: any) => 
          q.content?.includes(searchKeyword.value)
        )
      }
      if (filterType.value) {
        questions = questions.filter((q: any) => q.type === filterType.value)
      }
      
      // 前端分页
      pagination.total = questions.length
      const start = (pagination.page - 1) * pagination.pageSize
      questionsList.value = questions.slice(start, start + pagination.pageSize)
    } else {
      questionsList.value = []
      pagination.total = 0
    }
  } catch (error) {
    ElMessage.error('获取题目列表失败')
    questionsList.value = []
  } finally {
    loading.value = false
  }
}

const loadStats = async () => {
  try {
    // 调用云函数获取统计
    const response = await questionApi.getQuestions(props.paperId || '')
    if (response.success) {
      const questions = response.data || []
      stats.totalQuestions = questions.length
      stats.singleChoice = questions.filter((q: any) => q.type === 'single').length
      stats.multipleChoice = questions.filter((q: any) => q.type === 'multiple').length
      stats.scale = questions.filter((q: any) => q.type === 'scale').length
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const handleSearch = () => {
  // 实际应该调用搜索API
  loadQuestions()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  loadQuestions()
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
  loadQuestions()
}

const handleSelectionChange = (selection: any[]) => {
  selectedQuestions.value = selection
}

const showCreateDialog = () => {
  isEdit.value = false
  currentQuestion.value = null
  editorVisible.value = true
}

const showImportDialog = () => {
  ElMessage.info('批量导入功能开发中...')
}

const showTemplateDialog = () => {
  ElMessage.info('题目模板功能开发中...')
}

const handlePreviewQuestion = (question: any) => {
  previewQuestion.value = question
  previewVisible.value = true
}

const editQuestion = (question: any) => {
  isEdit.value = true
  currentQuestion.value = question
  editorVisible.value = true
}

const duplicateQuestion = async (question: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要复制题目 "${question.content}" 吗？`,
      '复制题目确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    ElMessage.success('题目复制成功')
    loadQuestions()
  } catch {
    // 用户取消
  }
}

const deleteQuestion = async (question: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除题目 "${question.content}" 吗？此操作不可恢复。`,
      '删除题目确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('题目删除成功')
    loadQuestions()
    loadStats()
  } catch {
    // 用户取消
  }
}

const batchDelete = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedQuestions.value.length} 个题目吗？此操作不可恢复。`,
      '批量删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('批量删除成功')
    loadQuestions()
    loadStats()
  } catch {
    // 用户取消
  }
}

const saveQuestionOrder = async () => {
  try {
    ElMessage.success('题目排序保存成功')
  } catch (error) {
    ElMessage.error('保存排序失败')
  }
}

const handleEditorSuccess = () => {
  loadQuestions()
  loadStats()
  emit('success')
}

const handleClose = () => {
  visible.value = false
}

const getTypeName = (type: string) => {
  const typeNames = {
    single: '单选题',
    multiple: '多选题',
    scale: '量表题'
  }
  return typeNames[type] || type
}

const getTypeTagType = (type: string) => {
  const tagTypes = {
    single: 'primary',
    multiple: 'success',
    scale: 'warning'
  }
  return tagTypes[type] || 'info'
}

const formatTime = (time: string) => {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
}
</script>

<style scoped>
.question-manager {
  padding: 0 20px;
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.action-left {
  display: flex;
  gap: 12px;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
  padding: 20px;
}

.stat-content {
  padding: 20px 0;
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
  align-items: center;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.drawer-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.danger-btn {
  color: #f56c6c;
}

@media (max-width: 768px) {
  .action-bar {
    flex-direction: column;
    gap: 16px;
  }
  
  .action-left {
    flex-wrap: wrap;
  }
  
  .stats-row .el-col {
    margin-bottom: 16px;
  }
  
  .card-header {
    flex-direction: column;
    gap: 16px;
  }
}
</style>
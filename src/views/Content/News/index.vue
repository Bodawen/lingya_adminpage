<template>
  <div class="news-page">
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">新闻资讯管理</h1>
        <p class="page-subtitle">管理小程序首页展示的新闻内容</p>
      </div>
      <div class="header-right">
        <el-button type="warning" @click="handleInitNews" :loading="initLoading">
          <el-icon><Refresh /></el-icon>
          初始化数据
        </el-button>
        <el-button type="primary" @click="showCreateDialog">
          <el-icon><Plus /></el-icon>
          新建新闻
        </el-button>
      </div>
    </div>
    
    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon published">
          <el-icon><Document /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.published }}</div>
          <div class="stat-label">已发布</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon draft">
          <el-icon><EditPen /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.draft }}</div>
          <div class="stat-label">草稿</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon total">
          <el-icon><DataAnalysis /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">总数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon miniprogram">
          <el-icon><Monitor /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.miniProgram }}</div>
          <div class="stat-label">小程序展示</div>
        </div>
      </div>
    </div>
    
    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索标题或内容"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="选择状态" clearable>
            <el-option label="已发布" value="published" />
            <el-option label="草稿" value="draft" />
            <el-option label="已下架" value="archived" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="searchForm.category" placeholder="选择分类" clearable>
            <el-option label="通用" value="general" />
            <el-option label="专业指导" value="guidance" />
            <el-option label="升学资讯" value="education" />
            <el-option label="职业规划" value="career" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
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
   
    <!-- 新闻列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>新闻列表</span>
          <div class="header-actions">
            <el-button
              type="success"
              size="small"
              :disabled="selectedNews.length === 0"
              @click="batchPublish"
            >
              批量发布
            </el-button>
            <el-button
              type="warning"
              size="small"
              :disabled="selectedNews.length === 0"
              @click="batchSync"
            >
              同步到小程序
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table
        v-loading="loading"
        :data="newsList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="封面" width="100">
          <template #default="{ row }">
            <el-image
              v-if="row.coverImage"
              :src="row.coverImage"
              :preview-src-list="[row.coverImage]"
              class="cover-image"
              fit="cover"
            />
            <div v-else class="no-cover">
              <el-icon><Picture /></el-icon>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column label="分类" width="100">
          <template #default="{ row }">
            <el-tag :type="getCategoryTagType(row.category)">
              {{ getCategoryName(row.category) }}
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
        <el-table-column label="小程序展示" width="120">
          <template #default="{ row }">
            <el-switch
              v-model="row.showInMiniProgram"
              @change="toggleMiniProgramShow(row)"
            />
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
        <el-table-column prop="viewCount" label="阅读量" width="100" />
        <el-table-column prop="author" label="作者" width="120" />
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="previewNews(row)">
              <el-icon><View /></el-icon>
              预览
            </el-button>
            <el-button type="text" size="small" @click="editNews(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-dropdown @command="handleNewsAction">
              <el-button type="text" size="small">
                更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    :command="{ action: 'publish', row }"
                    :disabled="row.status === 'published'"
                  >
                    发布
                  </el-dropdown-item>
                  <el-dropdown-item
                    :command="{ action: 'archive', row }"
                    :disabled="row.status === 'archived'"
                  >
                    下架
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'sync', row }">
                    同步到小程序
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
    
    <!-- 简化的编辑对话框 -->
    <el-dialog v-model="editorVisible" title="新闻编辑" width="800px">
      <el-form label-width="100px">
        <el-form-item label="标题">
          <el-input placeholder="请输入新闻标题" />
        </el-form-item>
        <el-form-item label="内容">
          <el-input type="textarea" :rows="6" placeholder="请输入新闻内容" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editorVisible = false">取消</el-button>
        <el-button type="primary">保存</el-button>
      </template>
    </el-dialog>
    
    <!-- 简化的预览对话框 -->
    <el-dialog v-model="previewVisible" title="新闻预览" width="600px">
      <div v-if="currentPreviewNews">
        <h3>{{ currentPreviewNews.title }}</h3>
        <p>{{ currentPreviewNews.content }}</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Search,
  Refresh,
  Document,
  EditPen,
  DataAnalysis,
  Monitor,
  Picture,
  View,
  Edit,
  ArrowDown
} from '@element-plus/icons-vue'
import { contentApi } from '@/api/cloud'
import dayjs from 'dayjs'

// 响应式数据
const loading = ref(false)
const editorVisible = ref(false)
const previewVisible = ref(false)
const isEdit = ref(false)
const currentNews = ref(null)
const currentPreviewNews = ref<any>(null)

const searchForm = reactive({
  keyword: '',
  status: '',
  category: ''
})

const dateRange = ref([])

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const newsList = ref([])
const selectedNews = ref<any[]>([])

const stats = reactive({
  total: 0,
  published: 0,
  draft: 0,
  miniProgram: 0
})

// 方法
const loadNews = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      status: searchForm.status
    }
    
    const result = await contentApi.getNews(params)
    if (result.success) {
      newsList.value = result.data?.list || []
      pagination.total = result.data?.total || 0
    } else {
      ElMessage.error(result.error || '获取新闻列表失败')
    }
  } catch (error) {
    ElMessage.error('获取新闻列表失败')
  } finally {
    loading.value = false
  }
}

const loadStats = async () => {
  try {
    // 从云函数获取统计
    const result = await contentApi.getNewsStats()
    if (result.success && result.data) {
      stats.total = result.data.total || 0
      stats.published = result.data.published || 0
      stats.draft = result.data.draft || 0
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 初始化新闻数据
const initLoading = ref(false)

const handleInitNews = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要初始化新闻数据吗？这将从默认数据导入8条新闻到数据库。',
      '初始化确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )

    initLoading.value = true
    const result = await contentApi.initNews()
    
    if (result.success) {
      ElMessage.success(result.message || `成功初始化 ${result.data?.success || 0} 条新闻`)
      loadNews()
      loadStats()
    } else {
      ElMessage.error(result.error || '初始化失败')
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('初始化失败')
    }
  } finally {
    initLoading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadNews()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.category = ''
  dateRange.value = []
  pagination.page = 1
  loadNews()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  loadNews()
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
  loadNews()
}

const handleSelectionChange = (selection: any[]) => {
  selectedNews.value = selection
}

const showCreateDialog = () => {
  isEdit.value = false
  currentNews.value = null
  editorVisible.value = true
}

const editNews = (news: any) => {
  isEdit.value = true
  currentNews.value = news
  editorVisible.value = true
}

const previewNews = (news: any) => {
  currentPreviewNews.value = news
  previewVisible.value = true
}

const handleEditorSuccess = () => {
  loadNews()
  loadStats()
}

const toggleMiniProgramShow = async (news: any) => {
  try {
    const result = await contentApi.updateNews(news._id, {
      showInMiniProgram: news.showInMiniProgram
    })
    
    if (result.success) {
      ElMessage.success('设置更新成功')
    } else {
      news.showInMiniProgram = !news.showInMiniProgram
      ElMessage.error(result.error || '设置更新失败')
    }
  } catch (error) {
    news.showInMiniProgram = !news.showInMiniProgram
    ElMessage.error('设置更新失败')
  }
}

const toggleRecommended = async (news: any) => {
  try {
    const result = await contentApi.updateNews(news._id, {
      isRecommended: news.isRecommended
    })
    
    if (result.success) {
      ElMessage.success('推荐设置更新成功')
    } else {
      news.isRecommended = !news.isRecommended
      ElMessage.error(result.error || '推荐设置更新失败')
    }
  } catch (error) {
    news.isRecommended = !news.isRecommended
    ElMessage.error('推荐设置更新失败')
  }
}

const handleNewsAction = async ({ action, row }: { action: string; row: any }) => {
  switch (action) {
    case 'publish':
      await publishNews(row, 'published')
      break
    case 'archive':
      await publishNews(row, 'archived')
      break
    case 'sync':
      await syncToMiniProgram([row._id])
      break
    case 'delete':
      await deleteNews(row)
      break
  }
}

const publishNews = async (news: any, status: string) => {
  try {
    const result = await contentApi.updateNews(news._id, {
      status
    })
    
    if (result.success) {
      ElMessage.success(result.message)
      loadNews()
      loadStats()
    } else {
      ElMessage.error(result.error || '操作失败')
    }
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const deleteNews = async (news: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除新闻 "${news.title}" 吗？此操作不可恢复。`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const result = await contentApi.deleteNews(news._id)
    if (result.success) {
      ElMessage.success('新闻删除成功')
      loadNews()
      loadStats()
    } else {
      ElMessage.error(result.error || '删除失败')
    }
  } catch {
    // 用户取消
  }
}

const batchPublish = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要批量发布选中的 ${selectedNews.value.length} 条新闻吗？`,
      '批量发布确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    const promises = selectedNews.value.map(news =>
      contentApi.publishNews({ newsId: news._id, status: 'published' })
    )
    
    const results = await Promise.all(promises)
    const successCount = results.filter((r: any) => r.success).length
    
    ElMessage.success(`成功发布 ${successCount} 条新闻`)
    loadNews()
    loadStats()
  } catch {
    // 用户取消
  }
}

const batchSync = async () => {
  try {
    const newsIds = selectedNews.value.map(news => news._id)
    await syncToMiniProgram(newsIds)
  } catch (error) {
    ElMessage.error('批量同步失败')
  }
}

const syncToMiniProgram = async (newsIds: string[]) => {
  try {
    const result = await contentApi.syncToMiniProgram('news', newsIds)
    
    if (result.success) {
      const successCount = (result.data || []).filter((r: any) => r.success).length
      ElMessage.success(`成功同步 ${successCount} 条新闻到小程序`)
      loadNews()
    } else {
      ElMessage.error(result.error || '同步失败')
    }
  } catch (error) {
    ElMessage.error('同步失败')
  }
}

const getCategoryName = (category: string) => {
  const categoryNames: Record<string, string> = {
    general: '通用',
    guidance: '专业指导',
    education: '升学资讯',
    career: '职业规划'
  }
  return categoryNames[category] || category
}

const getCategoryTagType = (category: string) => {
  const tagTypes: Record<string, string> = {
    general: 'info',
    guidance: 'success',
    education: 'warning',
    career: 'danger'
  }
  return tagTypes[category] || 'info'
}

const getStatusName = (status: string) => {
  const statusNames: Record<string, string> = {
    draft: '草稿',
    published: '已发布',
    archived: '已下架'
  }
  return statusNames[status] || status
}

const getStatusTagType = (status: string) => {
  const tagTypes: Record<string, string> = {
    draft: 'info',
    published: 'success',
    archived: 'warning'
  }
  return tagTypes[status] || 'info'
}

const formatTime = (time: string) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm')
}

// 生命周期
onMounted(() => {
  loadNews()
  loadStats()
})
</script><style 
scoped>
.news-page {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--aisn-text-primary);
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 14px;
  color: var(--aisn-text-secondary);
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
}

.stat-icon.published {
  background: linear-gradient(135deg, #67c23a, #85ce61);
}

.stat-icon.draft {
  background: linear-gradient(135deg, #e6a23c, #ebb563);
}

.stat-icon.total {
  background: linear-gradient(135deg, #409eff, #66b1ff);
}

.stat-icon.miniprogram {
  background: linear-gradient(135deg, #ff6b35, #ff8a5b);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: var(--aisn-text-primary);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: var(--aisn-text-secondary);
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

.cover-image {
  width: 60px;
  height: 40px;
  border-radius: 4px;
}

.no-cover {
  width: 60px;
  height: 40px;
  background: var(--aisn-bg-secondary);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--aisn-text-tertiary);
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.danger-item {
  color: var(--aisn-danger);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .header-right {
    width: 100%;
  }
  
  .header-right .el-button {
    width: 100%;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
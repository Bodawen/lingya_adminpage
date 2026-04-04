<template>
  <div class="media-page">
    <div class="page-header">
      <h1>媒体管理</h1>
      <div class="header-actions">
        <el-button type="primary" @click="showUploadDialog">
          <el-icon><Upload /></el-icon>
          上传文件
        </el-button>
        <el-button @click="showCreateFolderDialog">
          <el-icon><FolderAdd /></el-icon>
          新建文件夹
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ stats.totalFiles }}</div>
            <div class="stat-label">总文件数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ formatFileSize(stats.totalSize) }}</div>
            <div class="stat-label">总存储空间</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ stats.imagesCount }}</div>
            <div class="stat-label">图片文件</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ stats.documentsCount }}</div>
            <div class="stat-label">文档文件</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 工具栏 -->
    <el-card class="toolbar-card">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item @click="navigateToFolder('')">根目录</el-breadcrumb-item>
            <el-breadcrumb-item 
              v-for="folder in breadcrumbs" 
              :key="folder.id"
              @click="navigateToFolder(folder.id)"
            >
              {{ folder.name }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="toolbar-right">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索文件..."
            clearable
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-select v-model="fileTypeFilter" placeholder="文件类型" clearable>
            <el-option label="图片" value="image" />
            <el-option label="文档" value="document" />
            <el-option label="视频" value="video" />
            <el-option label="音频" value="audio" />
          </el-select>
          <el-button-group>
            <el-button 
              :type="viewMode === 'grid' ? 'primary' : ''" 
              @click="viewMode = 'grid'"
            >
              <el-icon><Grid /></el-icon>
            </el-button>
            <el-button 
              :type="viewMode === 'list' ? 'primary' : ''" 
              @click="viewMode = 'list'"
            >
              <el-icon><List /></el-icon>
            </el-button>
          </el-button-group>
        </div>
      </div>
    </el-card>

    <!-- 文件列表 -->
    <el-card class="content-card">
      <div v-if="selectedFiles.length > 0" class="batch-actions">
        <span>已选择 {{ selectedFiles.length }} 个文件</span>
        <div class="actions">
          <el-button size="small" @click="batchMove">移动</el-button>
          <el-button size="small" type="danger" @click="batchDelete">删除</el-button>
        </div>
      </div>

      <!-- 网格视图 -->
      <div v-if="viewMode === 'grid'" class="grid-view">
        <div 
          v-for="item in mediaList" 
          :key="item.id"
          class="media-item"
          :class="{ selected: selectedFiles.includes(item.id) }"
          @click="toggleSelection(item.id)"
          @dblclick="handleItemDoubleClick(item)"
        >
          <div class="item-checkbox">
            <el-checkbox 
              :model-value="selectedFiles.includes(item.id)"
              @change="toggleSelection(item.id)"
            />
          </div>
          <div class="item-preview">
            <img v-if="item.type === 'image'" :src="item.thumbnailUrl" :alt="item.name" />
            <div v-else class="file-icon">
              <el-icon><Document /></el-icon>
            </div>
          </div>
          <div class="item-info">
            <div class="item-name" :title="item.name">{{ item.name }}</div>
            <div class="item-meta">{{ formatFileSize(item.size) }}</div>
          </div>
          <div class="item-actions">
            <el-dropdown @command="handleItemAction">
              <el-button type="text" size="small">
                <el-icon><MoreFilled /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="{ action: 'preview', item }">预览</el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'download', item }">下载</el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'rename', item }">重命名</el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'move', item }">移动</el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'delete', item }" class="danger-item">删除</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>

      <!-- 列表视图 -->
      <el-table v-else v-loading="loading" :data="mediaList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column label="文件名" min-width="200">
          <template #default="{ row }">
            <div class="file-info">
              <img v-if="row.type === 'image'" :src="row.thumbnailUrl" class="file-thumbnail" />
              <el-icon v-else class="file-icon"><Document /></el-icon>
              <span class="file-name">{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getFileTypeTagType(row.type)">{{ getFileTypeName(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="size" label="大小" width="120">
          <template #default="{ row }">{{ formatFileSize(row.size) }}</template>
        </el-table-column>
        <el-table-column prop="createdAt" label="上传时间" width="180">
          <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="previewFile(row)">预览</el-button>
            <el-button type="text" size="small" @click="downloadFile(row)">下载</el-button>
            <el-button type="text" size="small" @click="deleteFile(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[20, 50, 100, 200]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 上传对话框 -->
    <el-dialog v-model="uploadDialogVisible" title="上传文件" width="600px">
      <el-upload
        ref="uploadRef"
        class="upload-demo"
        drag
        :action="uploadAction"
        :headers="uploadHeaders"
        :on-success="handleUploadSuccess"
        :on-error="handleUploadError"
        :before-upload="beforeUpload"
        multiple
        :file-list="uploadFileList"
      >
        <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持jpg/png/gif/pdf/doc/docx文件，且不超过10MB
          </div>
        </template>
      </el-upload>
      <template #footer>
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmUpload">确定</el-button>
      </template>
    </el-dialog>

    <!-- 创建文件夹对话框 -->
    <el-dialog v-model="createFolderDialogVisible" title="新建文件夹" width="400px">
      <el-form :model="folderForm" label-width="80px">
        <el-form-item label="文件夹名">
          <el-input v-model="folderForm.name" placeholder="请输入文件夹名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createFolderDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmCreateFolder">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Upload, 
  FolderAdd, 
  Search, 
  Grid, 
  List, 
  Document, 
  MoreFilled,
  UploadFilled
} from '@element-plus/icons-vue'
import { mediaApi } from '@/api/cloud'
import { useAuthStore } from '@/stores/auth'
import dayjs from 'dayjs'

// 响应式数据
const loading = ref(false)
const viewMode = ref('grid')
const searchKeyword = ref('')
const fileTypeFilter = ref('')
const selectedFiles = ref<string[]>([])
const uploadDialogVisible = ref(false)
const createFolderDialogVisible = ref(false)
const currentFolderId = ref('')

const stats = reactive({
  totalFiles: 0,
  totalSize: 0,
  imagesCount: 0,
  documentsCount: 0
})

const mediaList = ref<any[]>([])
const breadcrumbs = ref<any[]>([])
const uploadFileList = ref([])

const folderForm = reactive({
  name: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const authStore = useAuthStore()

// 上传配置
const uploadAction = ref('/api/admin-upload')
const uploadHeaders = ref({
  'Authorization': `Bearer ${authStore.token}`
})

// 加载媒体列表
const loadMediaList = async () => {
  loading.value = true
  try {
    const response = await mediaApi.getMediaList({
      folderId: currentFolderId.value || undefined,
      type: fileTypeFilter.value || undefined,
      keyword: searchKeyword.value || undefined
    })
    
    if (response.success) {
      mediaList.value = response.data?.list || []
      
      // 计算统计
      stats.totalFiles = mediaList.value.length
      stats.imagesCount = mediaList.value.filter((f: any) => f.type === 'image').length
      stats.documentsCount = mediaList.value.filter((f: any) => f.type === 'document').length
      stats.totalSize = mediaList.value.reduce((sum: number, f: any) => sum + (f.size || 0), 0)
      
      pagination.total = mediaList.value.length
    } else {
      mediaList.value = []
    }
  } catch (error) {
    ElMessage.error('加载媒体列表失败')
    mediaList.value = []
  } finally {
    loading.value = false
  }
}

// 格式化文件大小
const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 格式化时间
const formatTime = (time: string) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm')
}

// 获取文件类型标签类型
const getFileTypeTagType = (type: string) => {
  const typeMap: Record<string, string> = {
    image: 'success',
    document: 'info',
    video: 'warning',
    audio: 'danger'
  }
  return typeMap[type] || 'info'
}

// 获取文件类型名称
const getFileTypeName = (type: string) => {
  const nameMap: Record<string, string> = {
    image: '图片',
    document: '文档',
    video: '视频',
    audio: '音频'
  }
  return nameMap[type] || type
}

// 切换选择
const toggleSelection = (fileId: string) => {
  const index = selectedFiles.value.indexOf(fileId)
  if (index > -1) {
    selectedFiles.value.splice(index, 1)
  } else {
    selectedFiles.value.push(fileId)
  }
}

// 处理选择变化
const handleSelectionChange = (selection: any[]) => {
  selectedFiles.value = selection.map(item => item.id)
}

// 显示上传对话框
const showUploadDialog = () => {
  uploadDialogVisible.value = true
  uploadFileList.value = []
}

// 显示创建文件夹对话框
const showCreateFolderDialog = () => {
  createFolderDialogVisible.value = true
  folderForm.name = ''
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  loadMediaList()
}

// 分页处理
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  loadMediaList()
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
  loadMediaList()
}

// 上传前检查
const beforeUpload = (file: File) => {
  const isValidType = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type)
  const isLt10M = file.size / 1024 / 1024 < 10

  if (!isValidType) {
    ElMessage.error('文件格式不支持')
    return false
  }
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过10MB')
    return false
  }
  return true
}

// 上传成功
const handleUploadSuccess = (response: any, file: any) => {
  if (response.success) {
    ElMessage.success('上传成功')
    loadMediaList()
  } else {
    ElMessage.error(response.message || '上传失败')
  }
}

// 上传失败
const handleUploadError = (error: any) => {
  ElMessage.error('上传失败')
}

// 确认上传
const confirmUpload = () => {
  uploadDialogVisible.value = false
}

// 确认创建文件夹
const confirmCreateFolder = async () => {
  if (!folderForm.name.trim()) {
    ElMessage.error('请输入文件夹名称')
    return
  }

  try {
    const response = await mediaApi.createFolder(folderForm.name, currentFolderId.value || undefined)
    if (response.success) {
      ElMessage.success('创建成功')
      createFolderDialogVisible.value = false
      loadMediaList()
    } else {
      ElMessage.error(response.message || '创建失败')
    }
  } catch (error) {
    ElMessage.error('创建失败')
  }
}

// 预览文件
const previewFile = (file: any) => {
  if (file.type === 'image') {
    // 图片预览
    window.open(file.url, '_blank')
  } else {
    ElMessage.info('该文件类型不支持预览')
  }
}

// 下载文件
const downloadFile = (file: any) => {
  const link = document.createElement('a')
  link.href = file.url
  link.download = file.name
  link.click()
}

// 删除文件
const deleteFile = async (file: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除文件 "${file.name}" 吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await mediaApi.deleteMedia(file._id || file.id)
    if (response.success) {
      ElMessage.success('删除成功')
      loadMediaList()
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 批量删除
const batchDelete = async () => {
  if (selectedFiles.value.length === 0) return
  
  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedFiles.value.length} 个文件吗？`, '批量删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    // 批量删除每个文件
    const deletePromises = selectedFiles.value.map(fileId => 
      mediaApi.deleteMedia(fileId)
    )
    const results = await Promise.all(deletePromises)
    const failedCount = results.filter(r => !r.success).length
    
    if (failedCount === 0) {
      ElMessage.success('删除成功')
    } else {
      ElMessage.warning(`成功删除 ${results.length - failedCount} 个，失败 ${failedCount} 个`)
    }
    selectedFiles.value = []
    loadMediaList()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量删除失败')
    }
  }
}

// 批量移动
const batchMove = () => {
  ElMessage.info('批量移动功能开发中...')
}

// 处理项目操作
const handleItemAction = ({ action, item }: { action: string, item: any }) => {
  switch (action) {
    case 'preview':
      previewFile(item)
      break
    case 'download':
      downloadFile(item)
      break
    case 'rename':
      ElMessage.info('重命名功能开发中...')
      break
    case 'move':
      ElMessage.info('移动功能开发中...')
      break
    case 'delete':
      deleteFile(item)
      break
  }
}

// 处理项目双击
const handleItemDoubleClick = (item: any) => {
  if (item.type === 'folder') {
    navigateToFolder(item.id)
  } else {
    previewFile(item)
  }
}

// 导航到文件夹
const navigateToFolder = (folderId: string) => {
  currentFolderId.value = folderId
  loadMediaList()
  // 更新面包屑导航
  // TODO: 实现面包屑导航逻辑
}

// 生命周期
onMounted(() => {
  loadMediaList()
})
</script>

<style scoped>
.media-page {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 12px;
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
}

.toolbar-card {
  margin-bottom: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.toolbar-right {
  display: flex;
  gap: 12px;
  align-items: center;
}

.content-card {
  margin-bottom: 20px;
}

.batch-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
  margin-bottom: 16px;
}

.batch-actions .actions {
  display: flex;
  gap: 8px;
}

.grid-view {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  padding: 16px 0;
}

.media-item {
  position: relative;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.media-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.media-item.selected {
  border-color: #409eff;
  background: #f0f9ff;
}

.item-checkbox {
  position: absolute;
  top: 8px;
  left: 8px;
}

.item-preview {
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
}

.item-preview img {
  max-width: 100%;
  max-height: 100%;
  border-radius: 4px;
}

.file-icon {
  font-size: 48px;
  color: #909399;
}

.item-info {
  text-align: center;
}

.item-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-meta {
  font-size: 12px;
  color: #909399;
}

.item-actions {
  position: absolute;
  top: 8px;
  right: 8px;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.file-thumbnail {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  object-fit: cover;
}

.file-name {
  font-size: 14px;
  color: #303133;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.danger-item {
  color: #f56c6c;
}

:deep(.el-breadcrumb__item) {
  cursor: pointer;
}

:deep(.el-breadcrumb__item:hover .el-breadcrumb__inner) {
  color: #409eff;
}
</style>
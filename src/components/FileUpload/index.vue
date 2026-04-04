<template>
  <div class="file-upload">
    <el-upload
      ref="uploadRef"
      :class="uploadClass"
      :action="uploadAction"
      :headers="uploadHeaders"
      :on-success="handleSuccess"
      :on-error="handleError"
      :before-upload="beforeUpload"
      :on-remove="handleRemove"
      :file-list="fileList"
      :multiple="multiple"
      :accept="accept"
      :drag="drag"
      :show-file-list="showFileList"
      :limit="limit"
      :on-exceed="handleExceed"
    >
      <slot>
        <div v-if="drag" class="upload-dragger">
          <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
          <div class="el-upload__text">
            将文件拖到此处，或<em>点击上传</em>
          </div>
          <div class="el-upload__tip">
            {{ uploadTip }}
          </div>
        </div>
        <el-button v-else type="primary">
          <el-icon><Upload /></el-icon>
          选择文件
        </el-button>
      </slot>
    </el-upload>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Upload, UploadFilled } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'

interface Props {
  modelValue?: any[]
  multiple?: boolean
  accept?: string
  maxSize?: number // MB
  limit?: number
  drag?: boolean
  showFileList?: boolean
  uploadTip?: string
  fileType?: 'image' | 'document' | 'all'
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => [],
  multiple: false,
  accept: '',
  maxSize: 10,
  limit: 1,
  drag: false,
  showFileList: true,
  uploadTip: '支持常见文件格式，单个文件不超过10MB',
  fileType: 'all'
})

const emit = defineEmits<{
  'update:modelValue': [value: any[]]
  'success': [response: any, file: any]
  'error': [error: any, file: any]
}>()

const authStore = useAuthStore()
const uploadRef = ref()

// 计算属性
const fileList = computed({
  get: () => props.modelValue || [],
  set: (value) => emit('update:modelValue', value)
})

const uploadAction = computed(() => '/api/admin-upload')

const uploadHeaders = computed(() => ({
  'Authorization': `Bearer ${authStore.token}`
}))

const uploadClass = computed(() => ({
  'upload-drag': props.drag,
  'upload-button': !props.drag
}))

const acceptTypes = computed(() => {
  if (props.accept) return props.accept
  
  switch (props.fileType) {
    case 'image':
      return 'image/*'
    case 'document':
      return '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx'
    default:
      return ''
  }
})

// 方法
const beforeUpload = (file: File) => {
  // 文件类型检查
  if (props.fileType === 'image' && !file.type.startsWith('image/')) {
    ElMessage.error('只能上传图片文件')
    return false
  }
  
  if (props.fileType === 'document') {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ]
    
    if (!allowedTypes.includes(file.type)) {
      ElMessage.error('只能上传文档文件')
      return false
    }
  }
  
  // 文件大小检查
  const isLtMaxSize = file.size / 1024 / 1024 < props.maxSize
  if (!isLtMaxSize) {
    ElMessage.error(`文件大小不能超过 ${props.maxSize}MB`)
    return false
  }
  
  return true
}

const handleSuccess = (response: any, file: any) => {
  if (response.success) {
    ElMessage.success('上传成功')
    emit('success', response, file)
  } else {
    ElMessage.error(response.message || '上传失败')
    emit('error', response, file)
  }
}

const handleError = (error: any, file: any) => {
  ElMessage.error('上传失败')
  emit('error', error, file)
}

const handleRemove = (file: any) => {
  const newFileList = fileList.value.filter(item => item.uid !== file.uid)
  emit('update:modelValue', newFileList)
}

const handleExceed = () => {
  ElMessage.warning(`最多只能上传 ${props.limit} 个文件`)
}

// 暴露方法
const clearFiles = () => {
  uploadRef.value?.clearFiles()
}

const submit = () => {
  uploadRef.value?.submit()
}

defineExpose({
  clearFiles,
  submit
})
</script>

<style scoped>
.file-upload {
  width: 100%;
}

.upload-dragger {
  padding: 40px;
  text-align: center;
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  transition: border-color 0.3s ease;
}

.upload-dragger:hover {
  border-color: #409eff;
}

.el-icon--upload {
  font-size: 67px;
  color: #c0c4cc;
  margin-bottom: 16px;
}

.el-upload__text {
  color: #606266;
  font-size: 14px;
  margin-bottom: 8px;
}

.el-upload__text em {
  color: #409eff;
  font-style: normal;
}

.el-upload__tip {
  color: #909399;
  font-size: 12px;
}

:deep(.el-upload-dragger) {
  border: none;
  background: transparent;
}
</style>
<template>
  <el-dialog
    v-model="visible"
    title="导入问卷"
    width="600px"
    @close="handleClose"
  >
    <div class="import-dialog">
      <el-tabs v-model="activeTab">
        <!-- Excel导入 -->
        <el-tab-pane label="Excel导入" name="excel">
          <div class="import-section">
            <el-alert
              title="导入说明"
              type="info"
              :closable="false"
              style="margin-bottom: 20px;"
            >
              <template #default>
                <p>1. 请下载并使用标准模板进行问卷编辑</p>
                <p>2. 支持的题目类型：单选题、多选题、量表题</p>
                <p>3. 文件大小不超过10MB，支持.xlsx格式</p>
              </template>
            </el-alert>
            
            <div class="template-section">
              <el-button type="primary" @click="downloadTemplate">
                <el-icon><Download /></el-icon>
                下载模板
              </el-button>
            </div>
            
            <el-upload
              class="upload-section"
              drag
              :action="uploadAction"
              :before-upload="beforeUpload"
              :on-success="handleUploadSuccess"
              :on-error="handleUploadError"
              :file-list="fileList"
              accept=".xlsx,.xls"
            >
              <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
              <div class="el-upload__text">
                将Excel文件拖到此处，或<em>点击上传</em>
              </div>
              <template #tip>
                <div class="el-upload__tip">
                  只能上传xlsx/xls文件，且不超过10MB
                </div>
              </template>
            </el-upload>
          </div>
        </el-tab-pane>
        
        <!-- JSON导入 -->
        <el-tab-pane label="JSON导入" name="json">
          <div class="import-section">
            <el-alert
              title="JSON格式说明"
              type="info"
              :closable="false"
              style="margin-bottom: 20px;"
            >
              <template #default>
                <p>请粘贴符合标准格式的JSON数据</p>
              </template>
            </el-alert>
            
            <el-input
              v-model="jsonData"
              type="textarea"
              :rows="15"
              placeholder="请粘贴JSON格式的问卷数据..."
            />
            
            <div class="json-actions">
              <el-button @click="validateJson">验证格式</el-button>
              <el-button type="primary" @click="importFromJson">导入数据</el-button>
            </div>
          </div>
        </el-tab-pane>
        
        <!-- 在线问卷导入 -->
        <el-tab-pane label="在线导入" name="online">
          <div class="import-section">
            <el-alert
              title="在线问卷导入"
              type="info"
              :closable="false"
              style="margin-bottom: 20px;"
            >
              <template #default>
                <p>从其他平台导入问卷数据</p>
              </template>
            </el-alert>
            
            <el-form :model="onlineForm" label-width="100px">
              <el-form-item label="平台类型">
                <el-select v-model="onlineForm.platform" placeholder="选择平台">
                  <el-option label="问卷星" value="wjx" />
                  <el-option label="腾讯问卷" value="tencent" />
                  <el-option label="金数据" value="jinshuju" />
                </el-select>
              </el-form-item>
              <el-form-item label="问卷链接">
                <el-input
                  v-model="onlineForm.url"
                  placeholder="请输入问卷链接"
                />
              </el-form-item>
              <el-form-item label="访问密码">
                <el-input
                  v-model="onlineForm.password"
                  placeholder="如有访问密码请输入"
                />
              </el-form-item>
            </el-form>
            
            <div class="online-actions">
              <el-button type="primary" @click="importFromOnline">
                开始导入
              </el-button>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, UploadFilled } from '@element-plus/icons-vue'

interface Props {
  modelValue: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'success': []
}>()

const visible = ref(false)
const activeTab = ref('excel')
const jsonData = ref('')
const fileList = ref([])
const uploadAction = '/api/upload/excel'

const onlineForm = reactive({
  platform: '',
  url: '',
  password: ''
})

watch(() => props.modelValue, (val) => {
  visible.value = val
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

const downloadTemplate = () => {
  // 创建模板下载链接
  const link = document.createElement('a')
  link.href = '/templates/questionnaire-template.xlsx'
  link.download = '问卷导入模板.xlsx'
  link.click()
  ElMessage.success('模板下载中...')
}

const beforeUpload = (file: File) => {
  const isExcel = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
                  file.type === 'application/vnd.ms-excel'
  const isLt10M = file.size / 1024 / 1024 < 10

  if (!isExcel) {
    ElMessage.error('只能上传Excel文件!')
    return false
  }
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过 10MB!')
    return false
  }
  return true
}

const handleUploadSuccess = (response: any) => {
  ElMessage.success('文件上传成功，正在解析...')
  
  // 模拟解析过程
  setTimeout(() => {
    ElMessage.success('问卷导入成功！')
    emit('success')
    handleClose()
  }, 2000)
}

const handleUploadError = (error: any) => {
  ElMessage.error('文件上传失败，请重试')
}

const validateJson = () => {
  try {
    JSON.parse(jsonData.value)
    ElMessage.success('JSON格式验证通过')
  } catch (error) {
    ElMessage.error('JSON格式错误，请检查')
  }
}

const importFromJson = () => {
  try {
    const data = JSON.parse(jsonData.value)
    
    // 验证数据结构
    if (!data.title || !data.questions) {
      ElMessage.error('JSON数据结构不完整')
      return
    }
    
    ElMessage.success('JSON数据导入成功！')
    emit('success')
    handleClose()
  } catch (error) {
    ElMessage.error('JSON格式错误，请检查')
  }
}

const importFromOnline = () => {
  if (!onlineForm.platform || !onlineForm.url) {
    ElMessage.error('请选择平台并输入问卷链接')
    return
  }
  
  ElMessage.info('在线导入功能开发中...')
}

const handleClose = () => {
  visible.value = false
  activeTab.value = 'excel'
  jsonData.value = ''
  fileList.value = []
  Object.assign(onlineForm, {
    platform: '',
    url: '',
    password: ''
  })
}
</script>

<style scoped>
.import-dialog {
  min-height: 400px;
}

.import-section {
  padding: 20px 0;
}

.template-section {
  margin-bottom: 20px;
  text-align: center;
}

.upload-section {
  margin-top: 20px;
}

.json-actions {
  margin-top: 20px;
  text-align: right;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.online-actions {
  margin-top: 20px;
  text-align: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

:deep(.el-upload-dragger) {
  width: 100%;
}

:deep(.el-alert__content) {
  line-height: 1.6;
}

:deep(.el-alert__content p) {
  margin: 4px 0;
}
</style>
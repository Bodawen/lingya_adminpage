<template>
  <el-dialog
    v-model="visible"
    title="导入专业数据"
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
                <p>1. 请下载并使用标准模板进行专业数据编辑</p>
                <p>2. 支持批量导入专业基本信息、就业数据等</p>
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
        
        <!-- 在线同步 -->
        <el-tab-pane label="在线同步" name="sync">
          <div class="import-section">
            <el-alert
              title="在线数据同步"
              type="info"
              :closable="false"
              style="margin-bottom: 20px;"
            >
              <template #default>
                <p>从教育部或其他权威数据源同步最新专业信息</p>
              </template>
            </el-alert>
            
            <el-form :model="syncForm" label-width="100px">
              <el-form-item label="数据源">
                <el-select v-model="syncForm.source" placeholder="选择数据源">
                  <el-option label="教育部专业目录" value="moe" />
                  <el-option label="高校招生网" value="gaokao" />
                  <el-option label="就业统计局" value="employment" />
                </el-select>
              </el-form-item>
              <el-form-item label="同步范围">
                <el-checkbox-group v-model="syncForm.scope">
                  <el-checkbox label="basic">基本信息</el-checkbox>
                  <el-checkbox label="employment">就业数据</el-checkbox>
                  <el-checkbox label="universities">相关院校</el-checkbox>
                  <el-checkbox label="courses">课程信息</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <el-form-item label="更新策略">
                <el-radio-group v-model="syncForm.strategy">
                  <el-radio label="merge">合并更新</el-radio>
                  <el-radio label="overwrite">覆盖更新</el-radio>
                  <el-radio label="append">仅新增</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-form>
            
            <div class="sync-actions">
              <el-button type="primary" @click="startSync">
                开始同步
              </el-button>
            </div>
          </div>
        </el-tab-pane>
        
        <!-- 批量更新 -->
        <el-tab-pane label="批量更新" name="update">
          <div class="import-section">
            <el-alert
              title="批量更新专业数据"
              type="info"
              :closable="false"
              style="margin-bottom: 20px;"
            >
              <template #default>
                <p>批量更新现有专业的特定字段</p>
              </template>
            </el-alert>
            
            <el-form :model="updateForm" label-width="100px">
              <el-form-item label="更新字段">
                <el-checkbox-group v-model="updateForm.fields">
                  <el-checkbox label="employmentRate">就业率</el-checkbox>
                  <el-checkbox label="avgSalary">平均薪资</el-checkbox>
                  <el-checkbox label="courses">主要课程</el-checkbox>
                  <el-checkbox label="careerDirections">就业方向</el-checkbox>
                  <el-checkbox label="relatedUniversities">相关院校</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <el-form-item label="筛选条件">
                <el-select v-model="updateForm.category" placeholder="专业类别" style="width: 200px; margin-right: 10px;">
                  <el-option label="工学" value="engineering" />
                  <el-option label="理学" value="science" />
                  <el-option label="文学" value="literature" />
                  <el-option label="经济学" value="economics" />
                </el-select>
                <el-select v-model="updateForm.level" placeholder="学历层次" style="width: 200px;">
                  <el-option label="本科" value="undergraduate" />
                  <el-option label="硕士" value="master" />
                  <el-option label="博士" value="doctor" />
                </el-select>
              </el-form-item>
            </el-form>
            
            <el-upload
              class="upload-section"
              drag
              :action="uploadAction"
              :before-upload="beforeUpload"
              accept=".xlsx,.xls"
            >
              <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
              <div class="el-upload__text">
                上传更新数据文件
              </div>
            </el-upload>
            
            <div class="update-actions">
              <el-button type="primary" @click="startBatchUpdate">
                开始批量更新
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
const fileList = ref([])
const uploadAction = '/api/upload/excel'

const syncForm = reactive({
  source: '',
  scope: [],
  strategy: 'merge'
})

const updateForm = reactive({
  fields: [],
  category: '',
  level: ''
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
  link.href = '/templates/major-import-template.xlsx'
  link.download = '专业数据导入模板.xlsx'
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
    ElMessage.success('专业数据导入成功！')
    emit('success')
    handleClose()
  }, 2000)
}

const handleUploadError = (error: any) => {
  ElMessage.error('文件上传失败，请重试')
}

const startSync = () => {
  if (!syncForm.source || syncForm.scope.length === 0) {
    ElMessage.error('请选择数据源和同步范围')
    return
  }
  
  ElMessage.info('开始同步数据...')
  
  // 模拟同步过程
  setTimeout(() => {
    ElMessage.success('数据同步成功！')
    emit('success')
    handleClose()
  }, 3000)
}

const startBatchUpdate = () => {
  if (updateForm.fields.length === 0) {
    ElMessage.error('请选择要更新的字段')
    return
  }
  
  ElMessage.info('开始批量更新...')
  
  // 模拟更新过程
  setTimeout(() => {
    ElMessage.success('批量更新成功！')
    emit('success')
    handleClose()
  }, 2000)
}

const handleClose = () => {
  visible.value = false
  activeTab.value = 'excel'
  fileList.value = []
  Object.assign(syncForm, {
    source: '',
    scope: [],
    strategy: 'merge'
  })
  Object.assign(updateForm, {
    fields: [],
    category: '',
    level: ''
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

.sync-actions,
.update-actions {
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
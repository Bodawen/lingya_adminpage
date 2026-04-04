<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑报告模板' : '新建报告模板'"
    width="90%"
    top="5vh"
    @close="handleClose"
  >
    <div class="template-editor">
      <el-row :gutter="20">
        <!-- 左侧配置面板 -->
        <el-col :span="8">
          <el-card class="config-panel">
            <template #header>
              <span>模板配置</span>
            </template>
            
            <el-form
              ref="formRef"
              :model="form"
              :rules="rules"
              label-width="100px"
              size="small"
            >
              <el-form-item label="模板名称" prop="name">
                <el-input
                  v-model="form.name"
                  placeholder="请输入模板名称"
                  maxlength="100"
                />
              </el-form-item>
              
              <el-form-item label="模板类型" prop="type">
                <el-select v-model="form.type" placeholder="选择类型" style="width: 100%">
                  <el-option label="职业测评" value="career" />
                  <el-option label="性格测评" value="personality" />
                  <el-option label="兴趣测评" value="interest" />
                  <el-option label="能力测评" value="ability" />
                </el-select>
              </el-form-item>
              
              <el-form-item label="输出格式" prop="formats">
                <el-checkbox-group v-model="form.formats">
                  <el-checkbox label="pdf">PDF</el-checkbox>
                  <el-checkbox label="html">HTML</el-checkbox>
                  <el-checkbox label="docx">Word</el-checkbox>
                  <el-checkbox label="md">Markdown</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              
              <el-form-item label="模板描述">
                <el-input
                  v-model="form.description"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入模板描述"
                  maxlength="200"
                />
              </el-form-item>
              
              <el-divider content-position="left">页面设置</el-divider>
              
              <el-form-item label="页面尺寸">
                <el-select v-model="form.pageSize" style="width: 100%">
                  <el-option label="A4" value="A4" />
                  <el-option label="A3" value="A3" />
                  <el-option label="Letter" value="Letter" />
                </el-select>
              </el-form-item>
              
              <el-form-item label="页面方向">
                <el-radio-group v-model="form.orientation">
                  <el-radio label="portrait">纵向</el-radio>
                  <el-radio label="landscape">横向</el-radio>
                </el-radio-group>
              </el-form-item>
              
              <el-form-item label="页边距">
                <el-row :gutter="10">
                  <el-col :span="12">
                    <el-input-number
                      v-model="form.margins.top"
                      :min="0"
                      :max="50"
                      size="small"
                      placeholder="上"
                    />
                  </el-col>
                  <el-col :span="12">
                    <el-input-number
                      v-model="form.margins.bottom"
                      :min="0"
                      :max="50"
                      size="small"
                      placeholder="下"
                    />
                  </el-col>
                </el-row>
                <el-row :gutter="10" style="margin-top: 8px;">
                  <el-col :span="12">
                    <el-input-number
                      v-model="form.margins.left"
                      :min="0"
                      :max="50"
                      size="small"
                      placeholder="左"
                    />
                  </el-col>
                  <el-col :span="12">
                    <el-input-number
                      v-model="form.margins.right"
                      :min="0"
                      :max="50"
                      size="small"
                      placeholder="右"
                    />
                  </el-col>
                </el-row>
              </el-form-item>
              
              <el-divider content-position="left">品牌设置</el-divider>
              
              <el-form-item label="Logo">
                <el-upload
                  class="logo-uploader"
                  :action="uploadAction"
                  :show-file-list="false"
                  :on-success="handleLogoSuccess"
                  :before-upload="beforeLogoUpload"
                >
                  <img v-if="form.logo" :src="form.logo" class="logo-image" />
                  <el-icon v-else class="logo-uploader-icon"><Plus /></el-icon>
                </el-upload>
              </el-form-item>
              
              <el-form-item label="机构名称">
                <el-input
                  v-model="form.organizationName"
                  placeholder="请输入机构名称"
                />
              </el-form-item>
              
              <el-form-item label="联系信息">
                <el-input
                  v-model="form.contactInfo"
                  type="textarea"
                  :rows="2"
                  placeholder="联系电话、网址等"
                />
              </el-form-item>
            </el-form>
          </el-card>
        </el-col>
        
        <!-- 右侧内容编辑器 -->
        <el-col :span="16">
          <el-card class="content-editor">
            <template #header>
              <div class="editor-header">
                <span>模板内容</span>
                <div class="editor-actions">
                  <el-button size="small" @click="addSection">
                    <el-icon><Plus /></el-icon>
                    添加章节
                  </el-button>
                  <el-button size="small" @click="previewTemplate">
                    <el-icon><View /></el-icon>
                    预览
                  </el-button>
                </div>
              </div>
            </template>
            
            <div class="sections-container">
              <div
                v-for="(section, index) in form.sections"
                :key="section.id"
                class="section-item"
              >
                <div class="section-header">
                  <el-input
                    v-model="section.title"
                    placeholder="章节标题"
                    size="small"
                    style="flex: 1; margin-right: 10px;"
                  />
                  <el-select
                    v-model="section.type"
                    size="small"
                    style="width: 120px; margin-right: 10px;"
                  >
                    <el-option label="文本" value="text" />
                    <el-option label="图表" value="chart" />
                    <el-option label="表格" value="table" />
                    <el-option label="图片" value="image" />
                  </el-select>
                  <el-button
                    size="small"
                    type="danger"
                    @click="removeSection(index)"
                    :disabled="form.sections.length <= 1"
                  >
                    删除
                  </el-button>
                </div>
                
                <div class="section-content">
                  <!-- 文本内容 -->
                  <div v-if="section.type === 'text'" class="text-editor">
                    <el-input
                      v-model="section.content"
                      type="textarea"
                      :rows="6"
                      placeholder="请输入文本内容，支持变量：{{userName}}, {{testDate}}, {{score}} 等"
                    />
                    <div class="variable-hints">
                      <el-text type="info" size="small">
                        可用变量：{{userName}}, {{testDate}}, {{score}}, {{dimensions}}, {{recommendations}}
                      </el-text>
                    </div>
                  </div>
                  
                  <!-- 图表配置 -->
                  <div v-else-if="section.type === 'chart'" class="chart-config">
                    <el-form-item label="图表类型" size="small">
                      <el-select v-model="section.chartType" style="width: 100%">
                        <el-option label="雷达图" value="radar" />
                        <el-option label="柱状图" value="bar" />
                        <el-option label="饼图" value="pie" />
                        <el-option label="折线图" value="line" />
                      </el-select>
                    </el-form-item>
                    <el-form-item label="数据源" size="small">
                      <el-select v-model="section.dataSource" style="width: 100%">
                        <el-option label="维度分数" value="dimensions" />
                        <el-option label="题目分数" value="questions" />
                        <el-option label="分类统计" value="categories" />
                      </el-select>
                    </el-form-item>
                  </div>
                  
                  <!-- 表格配置 -->
                  <div v-else-if="section.type === 'table'" class="table-config">
                    <el-form-item label="表格标题" size="small">
                      <el-input v-model="section.tableTitle" />
                    </el-form-item>
                    <el-form-item label="列配置" size="small">
                      <el-input
                        v-model="section.columns"
                        placeholder="列名1,列名2,列名3"
                      />
                    </el-form-item>
                  </div>
                  
                  <!-- 图片配置 -->
                  <div v-else-if="section.type === 'image'" class="image-config">
                    <el-upload
                      class="image-uploader"
                      :action="uploadAction"
                      :show-file-list="false"
                      :on-success="(response) => handleImageSuccess(response, section)"
                      :before-upload="beforeImageUpload"
                    >
                      <img v-if="section.imageUrl" :src="section.imageUrl" class="uploaded-image" />
                      <el-icon v-else class="image-uploader-icon"><Plus /></el-icon>
                    </el-upload>
                  </div>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="info" @click="saveDraft">保存草稿</el-button>
        <el-button type="primary" @click="saveTemplate">保存并启用</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, View } from '@element-plus/icons-vue'

interface Props {
  modelValue: boolean
  templateData?: any
  isEdit: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'success': []
}>()

const visible = ref(false)
const formRef = ref()
const uploadAction = '/api/upload'

const form = reactive({
  name: '',
  type: '',
  formats: ['pdf'],
  description: '',
  pageSize: 'A4',
  orientation: 'portrait',
  margins: {
    top: 20,
    bottom: 20,
    left: 20,
    right: 20
  },
  logo: '',
  organizationName: '',
  contactInfo: '',
  sections: [
    {
      id: Date.now(),
      title: '测评结果概述',
      type: 'text',
      content: '尊敬的{{userName}}，您好！\n\n感谢您参与我们的{{testType}}测评。根据您在{{testDate}}完成的测评，我们为您生成了这份个性化报告。'
    }
  ]
})

const rules = {
  name: [
    { required: true, message: '请输入模板名称', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择模板类型', trigger: 'change' }
  ],
  formats: [
    { required: true, message: '请选择输出格式', trigger: 'change' }
  ]
}

watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val && props.templateData && props.isEdit) {
    // 编辑模式，填充数据
    Object.assign(form, props.templateData)
  } else if (val && !props.isEdit) {
    // 新建模式，重置表单
    resetForm()
  }
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

const resetForm = () => {
  Object.assign(form, {
    name: '',
    type: '',
    formats: ['pdf'],
    description: '',
    pageSize: 'A4',
    orientation: 'portrait',
    margins: {
      top: 20,
      bottom: 20,
      left: 20,
      right: 20
    },
    logo: '',
    organizationName: '',
    contactInfo: '',
    sections: [
      {
        id: Date.now(),
        title: '测评结果概述',
        type: 'text',
        content: '尊敬的{{userName}}，您好！\n\n感谢您参与我们的{{testType}}测评。根据您在{{testDate}}完成的测评，我们为您生成了这份个性化报告。'
      }
    ]
  })
}

const addSection = () => {
  form.sections.push({
    id: Date.now(),
    title: '新章节',
    type: 'text',
    content: ''
  })
}

const removeSection = (index: number) => {
  if (form.sections.length > 1) {
    form.sections.splice(index, 1)
  }
}

const handleLogoSuccess = (response: any) => {
  form.logo = response.url
  ElMessage.success('Logo上传成功')
}

const beforeLogoUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  return true
}

const handleImageSuccess = (response: any, section: any) => {
  section.imageUrl = response.url
  ElMessage.success('图片上传成功')
}

const beforeImageUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB!')
    return false
  }
  return true
}

const previewTemplate = () => {
  ElMessage.info('模板预览功能开发中...')
}

const saveDraft = async () => {
  try {
    await formRef.value.validate()
    
    const templateData = {
      ...form,
      status: 'draft'
    }
    
    ElMessage.success('模板草稿保存成功')
    emit('success')
    handleClose()
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const saveTemplate = async () => {
  try {
    await formRef.value.validate()
    
    if (form.sections.length === 0) {
      ElMessage.error('请至少添加一个章节')
      return
    }
    
    const templateData = {
      ...form,
      status: 'active'
    }
    
    if (props.isEdit) {
      ElMessage.success('模板更新成功')
    } else {
      ElMessage.success('模板创建成功')
    }
    
    emit('success')
    handleClose()
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const handleClose = () => {
  visible.value = false
  formRef.value?.resetFields()
}
</script>

<style scoped>
.template-editor {
  height: 80vh;
  overflow: hidden;
}

.config-panel,
.content-editor {
  height: 100%;
}

.config-panel .el-card__body,
.content-editor .el-card__body {
  height: calc(100% - 60px);
  overflow-y: auto;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.editor-actions {
  display: flex;
  gap: 8px;
}

.logo-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: border-color 0.3s;
  width: 100px;
  height: 60px;
}

.logo-uploader:hover {
  border-color: #409eff;
}

.logo-uploader-icon {
  font-size: 20px;
  color: #8c939d;
  width: 100px;
  height: 60px;
  text-align: center;
  line-height: 60px;
}

.logo-image {
  width: 100px;
  height: 60px;
  display: block;
  object-fit: contain;
}

.sections-container {
  max-height: 600px;
  overflow-y: auto;
}

.section-item {
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 16px;
}

.section-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.section-content {
  min-height: 100px;
}

.text-editor {
  position: relative;
}

.variable-hints {
  margin-top: 8px;
}

.chart-config,
.table-config {
  padding: 16px;
  background: #f8f9fa;
  border-radius: 4px;
}

.image-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: border-color 0.3s;
  width: 200px;
  height: 150px;
}

.image-uploader:hover {
  border-color: #409eff;
}

.image-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 200px;
  height: 150px;
  text-align: center;
  line-height: 150px;
}

.uploaded-image {
  width: 200px;
  height: 150px;
  display: block;
  object-fit: cover;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 1200px) {
  .template-editor .el-row {
    flex-direction: column;
  }
  
  .template-editor .el-col {
    width: 100%;
    margin-bottom: 20px;
  }
}
</style>
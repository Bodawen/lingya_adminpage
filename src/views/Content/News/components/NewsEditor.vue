<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑新闻' : '新建新闻'"
    width="1000px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="formRules"
      label-width="100px"
    >
      <el-row :gutter="20">
        <el-col :span="16">
          <el-form-item label="新闻标题" prop="title">
            <el-input
              v-model="form.title"
              placeholder="请输入新闻标题"
              maxlength="100"
              show-word-limit
            />
          </el-form-item>
          
          <el-form-item label="内容摘要" prop="summary">
            <el-input
              v-model="form.summary"
              type="textarea"
              :rows="3"
              placeholder="请输入内容摘要，不填写将自动截取正文前200字"
              maxlength="500"
              show-word-limit
            />
          </el-form-item>
          
          <el-form-item label="正文内容" prop="content">
            <div class="editor-container">
              <RichTextEditor
                v-model="form.content"
                :height="400"
                @upload="handleImageUpload"
              />
            </div>
          </el-form-item>
        </el-col>
        
        <el-col :span="8">
          <el-form-item label="封面图片">
            <div class="cover-upload">
              <el-upload
                :show-file-list="false"
                :on-success="handleCoverUpload"
                :before-upload="beforeCoverUpload"
                action="/api/upload"
                accept="image/*"
              >
                <div v-if="form.coverImage" class="cover-preview">
                  <el-image
                    :src="form.coverImage"
                    fit="cover"
                    class="cover-image"
                  />
                  <div class="cover-overlay">
                    <el-icon><Camera /></el-icon>
                    <span>更换封面</span>
                  </div>
                </div>
                <div v-else class="cover-placeholder">
                  <el-icon><Plus /></el-icon>
                  <span>上传封面</span>
                </div>
              </el-upload>
              <div class="cover-tips">
                <p>建议尺寸：16:9</p>
                <p>支持格式：JPG、PNG</p>
                <p>文件大小：不超过2MB</p>
              </div>
            </div>
          </el-form-item>
          
          <el-form-item label="新闻分类" prop="category">
            <el-select v-model="form.category" placeholder="选择分类">
              <el-option label="通用" value="general" />
              <el-option label="专业指导" value="guidance" />
              <el-option label="升学资讯" value="education" />
              <el-option label="职业规划" value="career" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="标签">
            <el-select
              v-model="form.tags"
              multiple
              filterable
              allow-create
              placeholder="选择或输入标签"
            >
              <el-option
                v-for="tag in commonTags"
                :key="tag"
                :label="tag"
                :value="tag"
              />
            </el-select>
          </el-form-item>
          
          <el-form-item label="发布时间">
            <el-date-picker
              v-model="form.publishTime"
              type="datetime"
              placeholder="选择发布时间"
              format="YYYY-MM-DD HH:mm"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>
          
          <el-form-item label="小程序展示">
            <el-switch v-model="form.showInMiniProgram" />
            <div class="form-tip">
              开启后将在小程序首页新闻列表中显示
            </div>
          </el-form-item>
          
          <el-form-item label="推荐新闻">
            <el-switch v-model="form.isRecommended" />
            <div class="form-tip">
              推荐新闻将优先展示
            </div>
          </el-form-item>
          
          <el-form-item label="排序权重">
            <el-input-number
              v-model="form.order"
              :min="0"
              :max="999"
              placeholder="数值越大越靠前"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button @click="saveDraft" :loading="saving">保存草稿</el-button>
        <el-button type="primary" @click="saveAndPublish" :loading="publishing">
          {{ isEdit ? '更新并发布' : '发布' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Camera, Plus } from '@element-plus/icons-vue'
import { contentApi, mediaApi } from '@/api/cloud'
import RichTextEditor from '@/components/RichTextEditor/index.vue'
import type { FormInstance, FormRules, UploadProps } from 'element-plus'

interface Props {
  modelValue: boolean
  newsData?: any
  isEdit: boolean
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'success'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 响应式数据
const formRef = ref<FormInstance>()
const saving = ref(false)
const publishing = ref(false)

const form = reactive({
  title: '',
  content: '',
  summary: '',
  coverImage: '',
  category: 'general',
  tags: [],
  publishTime: '',
  showInMiniProgram: true,
  isRecommended: false,
  order: 0
})

const commonTags = [
  '职业规划',
  '专业选择',
  '升学指导',
  '就业前景',
  '技能提升',
  '行业分析',
  '教育资讯',
  '考试指南'
]

// 计算属性
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// 表单验证规则
const formRules: FormRules = {
  title: [
    { required: true, message: '请输入新闻标题', trigger: 'blur' },
    { min: 5, max: 100, message: '标题长度在 5 到 100 个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入正文内容', trigger: 'blur' },
    { min: 50, message: '正文内容不能少于 50 个字符', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择新闻分类', trigger: 'change' }
  ]
}

// 方法
const initForm = () => {
  if (props.isEdit && props.newsData) {
    Object.assign(form, {
      title: props.newsData.title || '',
      content: props.newsData.content || '',
      summary: props.newsData.summary || '',
      coverImage: props.newsData.coverImage || '',
      category: props.newsData.category || 'general',
      tags: props.newsData.tags || [],
      publishTime: props.newsData.publishTime || '',
      showInMiniProgram: props.newsData.showInMiniProgram ?? true,
      isRecommended: props.newsData.isRecommended || false,
      order: props.newsData.order || 0
    })
  } else {
    // 重置表单
    Object.assign(form, {
      title: '',
      content: '',
      summary: '',
      coverImage: '',
      category: 'general',
      tags: [],
      publishTime: '',
      showInMiniProgram: true,
      isRecommended: false,
      order: 0
    })
  }
}

const handleClose = () => {
  visible.value = false
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

const saveDraft = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    saving.value = true
    
    const data = {
      ...form,
      status: 'draft'
    }
    
    let result
    if (props.isEdit) {
      result = await contentApi.updateNews(props.newsData._id, data)
    } else {
      result = await contentApi.createNews(data)
    }
    
    if (result.success) {
      ElMessage.success('草稿保存成功')
      emit('success')
      handleClose()
    } else {
      ElMessage.error(result.error || '保存失败')
    }
  } catch (error) {
    console.error('保存草稿失败:', error)
  } finally {
    saving.value = false
  }
}

const saveAndPublish = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    publishing.value = true
    
    const data = {
      ...form,
      status: 'published',
      publishTime: form.publishTime || new Date().toISOString()
    }
    
    let result
    if (props.isEdit) {
      result = await contentApi.updateNews(props.newsData._id, data)
    } else {
      result = await contentApi.createNews(data)
    }
    
    if (result.success) {
      ElMessage.success(props.isEdit ? '更新成功' : '发布成功')
      emit('success')
      handleClose()
    } else {
      ElMessage.error(result.error || '操作失败')
    }
  } catch (error) {
    console.error('发布失败:', error)
  } finally {
    publishing.value = false
  }
}

const handleCoverUpload: UploadProps['onSuccess'] = (response) => {
  if (response.success) {
    form.coverImage = response.data.url
    ElMessage.success('封面上传成功')
  } else {
    ElMessage.error('封面上传失败')
  }
}

const beforeCoverUpload: UploadProps['beforeUpload'] = (file) => {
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

const handleImageUpload = async (file: File) => {
  try {
    const result = await mediaApi.uploadMedia(file as unknown as File)
    if (result.success) {
      return result.data.url
    } else {
      throw new Error(result.error || '上传失败')
    }
  } catch (error) {
    ElMessage.error('图片上传失败')
    throw error
  }
}

// 监听对话框打开状态
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) {
      initForm()
    }
  }
)
</script>

<style scoped>
.editor-container {
  border: 1px solid var(--aisn-border-light);
  border-radius: 4px;
}

.cover-upload {
  width: 100%;
}

.cover-preview {
  position: relative;
  width: 100%;
  height: 120px;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
}

.cover-image {
  width: 100%;
  height: 100%;
}

.cover-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.cover-preview:hover .cover-overlay {
  opacity: 1;
}

.cover-overlay span {
  font-size: 12px;
  margin-top: 4px;
}

.cover-placeholder {
  width: 100%;
  height: 120px;
  border: 2px dashed var(--aisn-border-light);
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 0.3s ease;
}

.cover-placeholder:hover {
  border-color: var(--aisn-primary);
}

.cover-placeholder span {
  font-size: 14px;
  color: var(--aisn-text-secondary);
  margin-top: 8px;
}

.cover-tips {
  margin-top: 8px;
  font-size: 12px;
  color: var(--aisn-text-tertiary);
  line-height: 1.4;
}

.cover-tips p {
  margin: 2px 0;
}

.form-tip {
  font-size: 12px;
  color: var(--aisn-text-tertiary);
  margin-top: 4px;
  line-height: 1.4;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
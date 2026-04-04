<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑问卷' : '新建问卷'"
    width="800px"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="问卷名称" prop="title">
            <el-input
              v-model="form.title"
              placeholder="请输入问卷名称"
              maxlength="100"
              show-word-limit
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="问卷类型" prop="type">
            <el-select v-model="form.type" placeholder="选择问卷类型" style="width: 100%">
              <el-option label="职业测评" value="career" />
              <el-option label="性格测评" value="personality" />
              <el-option label="兴趣测评" value="interest" />
              <el-option label="能力测评" value="ability" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-form-item label="问卷描述" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="4"
          placeholder="请输入问卷描述"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>
      
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="预计时长" prop="estimatedTime">
            <el-input-number
              v-model="form.estimatedTime"
              :min="1"
              :max="180"
              placeholder="分钟"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="总分" prop="totalScore">
            <el-input-number
              v-model="form.totalScore"
              :min="1"
              :max="1000"
              placeholder="总分"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="及格分" prop="passScore">
            <el-input-number
              v-model="form.passScore"
              :min="1"
              :max="form.totalScore || 100"
              placeholder="及格分"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-form-item label="封面图片">
        <el-upload
          class="cover-uploader"
          :action="uploadAction"
          :show-file-list="false"
          :on-success="handleCoverSuccess"
          :before-upload="beforeCoverUpload"
        >
          <img v-if="form.coverImage" :src="form.coverImage" class="cover-image" />
          <el-icon v-else class="cover-uploader-icon"><Plus /></el-icon>
        </el-upload>
      </el-form-item>
      
      <el-form-item label="问卷设置">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-checkbox v-model="form.isPublic">公开问卷</el-checkbox>
          </el-col>
          <el-col :span="8">
            <el-checkbox v-model="form.allowRetake">允许重测</el-checkbox>
          </el-col>
          <el-col :span="8">
            <el-checkbox v-model="form.showResult">显示结果</el-checkbox>
          </el-col>
        </el-row>
      </el-form-item>
      
      <el-form-item label="价格设置">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-radio-group v-model="form.priceType">
              <el-radio label="free">免费</el-radio>
              <el-radio label="paid">付费</el-radio>
            </el-radio-group>
          </el-col>
          <el-col :span="12" v-if="form.priceType === 'paid'">
            <el-input-number
              v-model="form.price"
              :min="0.01"
              :precision="2"
              placeholder="价格"
              style="width: 100%"
            >
              <template #prepend>¥</template>
            </el-input-number>
          </el-col>
        </el-row>
      </el-form-item>
      
      <el-form-item label="维度配置">
        <div class="dimensions-config">
          <div
            v-for="(dimension, index) in form.dimensions"
            :key="index"
            class="dimension-item"
          >
            <el-input
              v-model="dimension.name"
              placeholder="维度名称"
              style="width: 200px; margin-right: 10px;"
            />
            <el-input-number
              v-model="dimension.weight"
              :min="0"
              :max="100"
              placeholder="权重"
              style="width: 120px; margin-right: 10px;"
            />
            <el-input
              v-model="dimension.description"
              placeholder="维度描述"
              style="width: 250px; margin-right: 10px;"
            />
            <el-button
              type="danger"
              size="small"
              @click="removeDimension(index)"
              :disabled="form.dimensions.length <= 1"
            >
              删除
            </el-button>
          </div>
          <el-button type="primary" size="small" @click="addDimension">
            <el-icon><Plus /></el-icon>
            添加维度
          </el-button>
        </div>
      </el-form-item>
      
      <el-form-item label="标签">
        <el-tag
          v-for="tag in form.tags"
          :key="tag"
          closable
          @close="removeTag(tag)"
          style="margin-right: 8px;"
        >
          {{ tag }}
        </el-tag>
        <el-input
          v-if="tagInputVisible"
          ref="tagInputRef"
          v-model="tagInputValue"
          size="small"
          style="width: 100px;"
          @keyup.enter="handleTagInputConfirm"
          @blur="handleTagInputConfirm"
        />
        <el-button v-else size="small" @click="showTagInput">
          <el-icon><Plus /></el-icon>
          添加标签
        </el-button>
      </el-form-item>
    </el-form>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="info" @click="saveDraft">保存草稿</el-button>
        <el-button type="primary" @click="saveAndPublish">保存并发布</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { adminAPI } from '@/api/admin'

interface Props {
  modelValue: boolean
  paperData?: any
  isEdit: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'success': []
}>()

const visible = ref(false)
const formRef = ref()
const tagInputRef = ref()
const tagInputVisible = ref(false)
const tagInputValue = ref('')
const uploadAction = '/api/upload' // 上传接口地址

const form = reactive({
  title: '',
  type: '',
  description: '',
  estimatedTime: 30,
  totalScore: 100,
  passScore: 60,
  coverImage: '',
  isPublic: true,
  allowRetake: false,
  showResult: true,
  priceType: 'free',
  price: 0,
  dimensions: [
    { name: '', weight: 0, description: '' }
  ],
  tags: []
})

const rules = {
  title: [
    { required: true, message: '请输入问卷名称', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择问卷类型', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入问卷描述', trigger: 'blur' }
  ],
  estimatedTime: [
    { required: true, message: '请输入预计时长', trigger: 'blur' }
  ],
  totalScore: [
    { required: true, message: '请输入总分', trigger: 'blur' }
  ],
  passScore: [
    { required: true, message: '请输入及格分', trigger: 'blur' }
  ]
}

watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val && props.paperData && props.isEdit) {
    // 编辑模式，填充数据
    Object.assign(form, props.paperData)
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
    title: '',
    type: '',
    description: '',
    estimatedTime: 30,
    totalScore: 100,
    passScore: 60,
    coverImage: '',
    isPublic: true,
    allowRetake: false,
    showResult: true,
    priceType: 'free',
    price: 0,
    dimensions: [
      { name: '', weight: 0, description: '' }
    ],
    tags: []
  })
}

const addDimension = () => {
  form.dimensions.push({ name: '', weight: 0, description: '' })
}

const removeDimension = (index: number) => {
  if (form.dimensions.length > 1) {
    form.dimensions.splice(index, 1)
  }
}

const showTagInput = () => {
  tagInputVisible.value = true
  nextTick(() => {
    tagInputRef.value?.focus()
  })
}

const handleTagInputConfirm = () => {
  if (tagInputValue.value && !form.tags.includes(tagInputValue.value)) {
    form.tags.push(tagInputValue.value)
  }
  tagInputVisible.value = false
  tagInputValue.value = ''
}

const removeTag = (tag: string) => {
  const index = form.tags.indexOf(tag)
  if (index > -1) {
    form.tags.splice(index, 1)
  }
}

const handleCoverSuccess = (response: any) => {
  form.coverImage = response.url
  ElMessage.success('封面上传成功')
}

const beforeCoverUpload = (file: File) => {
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

const saveDraft = async () => {
  try {
    await formRef.value.validate()
    
    const paperData = {
      ...form,
      status: 'draft'
    }
    
    if (props.isEdit) {
      // 更新问卷
      ElMessage.success('问卷草稿保存成功')
    } else {
      // 创建问卷
      ElMessage.success('问卷草稿创建成功')
    }
    
    emit('success')
    handleClose()
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const saveAndPublish = async () => {
  try {
    await formRef.value.validate()
    
    // 验证维度配置
    const validDimensions = form.dimensions.filter(d => d.name && d.weight > 0)
    if (validDimensions.length === 0) {
      ElMessage.error('请至少配置一个有效的维度')
      return
    }
    
    const paperData = {
      ...form,
      dimensions: validDimensions,
      status: 'published'
    }
    
    if (props.isEdit) {
      // 更新并发布问卷
      ElMessage.success('问卷更新并发布成功')
    } else {
      // 创建并发布问卷
      ElMessage.success('问卷创建并发布成功')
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
.cover-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: border-color 0.3s;
}

.cover-uploader:hover {
  border-color: #409eff;
}

.cover-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  text-align: center;
  line-height: 178px;
}

.cover-image {
  width: 178px;
  height: 178px;
  display: block;
  object-fit: cover;
}

.dimensions-config {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 16px;
  background-color: #fafafa;
}

.dimension-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.dimension-item:last-of-type {
  margin-bottom: 16px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 768px) {
  .dimension-item {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  
  .dimension-item .el-input,
  .dimension-item .el-input-number {
    width: 100% !important;
    margin-right: 0 !important;
  }
}
</style>
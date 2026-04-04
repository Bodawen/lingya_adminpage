<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑题目' : '新建题目'"
    width="900px"
    @close="handleClose"
  >
    <div class="question-editor">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="题目类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio label="single">单选题</el-radio>
            <el-radio label="multiple">多选题</el-radio>
            <el-radio label="scale">量表题</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="题目内容" prop="content">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="4"
            placeholder="请输入题目内容"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="题目图片">
          <el-upload
            class="image-uploader"
            :action="uploadAction"
            :show-file-list="false"
            :on-success="handleImageSuccess"
            :before-upload="beforeImageUpload"
          >
            <img v-if="form.image" :src="form.image" class="uploaded-image" />
            <el-icon v-else class="uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="分值" prop="score">
              <el-input-number
                v-model="form.score"
                :min="1"
                :max="10"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序" prop="order">
              <el-input-number
                v-model="form.order"
                :min="1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="维度关联" prop="dimensions">
          <el-select
            v-model="form.dimensions"
            multiple
            placeholder="选择关联的维度"
            style="width: 100%"
          >
            <el-option
              v-for="dimension in availableDimensions"
              :key="dimension.value"
              :label="dimension.label"
              :value="dimension.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="选项设置" prop="options">
          <div class="options-config">
            <div
              v-for="(option, index) in form.options"
              :key="index"
              class="option-item"
            >
              <el-input
                v-model="option.text"
                placeholder="选项内容"
                style="flex: 1; margin-right: 10px;"
              />
              <el-input
                v-model="option.value"
                placeholder="选项值"
                style="width: 80px; margin-right: 10px;"
              />
              <el-input-number
                v-model="option.score"
                placeholder="分数"
                :min="0"
                :max="10"
                style="width: 100px; margin-right: 10px;"
              />
              <el-button
                type="danger"
                size="small"
                @click="removeOption(index)"
                :disabled="form.options.length <= 2"
              >
                删除
              </el-button>
            </div>
            <el-button type="primary" size="small" @click="addOption">
              <el-icon><Plus /></el-icon>
              添加选项
            </el-button>
          </div>
        </el-form-item>
        
        <el-form-item label="题目说明">
          <el-input
            v-model="form.explanation"
            type="textarea"
            :rows="3"
            placeholder="题目解释或说明（可选）"
          />
        </el-form-item>
      </el-form>
    </div>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="saveQuestion">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

interface Props {
  modelValue: boolean
  questionData?: any
  isEdit: boolean
  paperId?: string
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
  type: 'single',
  content: '',
  image: '',
  score: 1,
  order: 1,
  dimensions: [],
  options: [
    { text: '', value: 'A', score: 1 },
    { text: '', value: 'B', score: 2 }
  ],
  explanation: ''
})

const availableDimensions = ref([
  { label: '环境偏好', value: '环境偏好' },
  { label: '技能评估', value: '技能评估' },
  { label: '团队协作', value: '团队协作' },
  { label: '工作风格', value: '工作风格' }
])

const rules = {
  type: [
    { required: true, message: '请选择题目类型', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入题目内容', trigger: 'blur' }
  ],
  score: [
    { required: true, message: '请输入分值', trigger: 'blur' }
  ],
  order: [
    { required: true, message: '请输入排序', trigger: 'blur' }
  ],
  dimensions: [
    { required: true, message: '请选择关联维度', trigger: 'change' }
  ],
  options: [
    { required: true, message: '请配置选项', trigger: 'blur' }
  ]
}

watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val && props.questionData && props.isEdit) {
    // 编辑模式，填充数据
    Object.assign(form, props.questionData)
  } else if (val && !props.isEdit) {
    // 新建模式，重置表单
    resetForm()
  }
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

watch(() => form.type, (newType) => {
  // 根据题目类型调整选项
  if (newType === 'scale') {
    form.options = [
      { text: '非常不同意', value: '1', score: 1 },
      { text: '不同意', value: '2', score: 2 },
      { text: '中立', value: '3', score: 3 },
      { text: '同意', value: '4', score: 4 },
      { text: '非常同意', value: '5', score: 5 }
    ]
  } else if (form.options.length === 5 && newType !== 'scale') {
    // 从量表题切换到其他类型
    form.options = [
      { text: '', value: 'A', score: 1 },
      { text: '', value: 'B', score: 2 }
    ]
  }
})

const resetForm = () => {
  Object.assign(form, {
    type: 'single',
    content: '',
    image: '',
    score: 1,
    order: 1,
    dimensions: [],
    options: [
      { text: '', value: 'A', score: 1 },
      { text: '', value: 'B', score: 2 }
    ],
    explanation: ''
  })
}

const addOption = () => {
  const nextValue = String.fromCharCode(65 + form.options.length) // A, B, C, D...
  form.options.push({
    text: '',
    value: nextValue,
    score: form.options.length + 1
  })
}

const removeOption = (index: number) => {
  if (form.options.length > 2) {
    form.options.splice(index, 1)
  }
}

const handleImageSuccess = (response: any) => {
  form.image = response.url
  ElMessage.success('图片上传成功')
}

const beforeImageUpload = (file: File) => {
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

const saveQuestion = async () => {
  try {
    await formRef.value.validate()
    
    // 验证选项
    const validOptions = form.options.filter(opt => opt.text.trim())
    if (validOptions.length < 2) {
      ElMessage.error('至少需要2个有效选项')
      return
    }
    
    const questionData = {
      ...form,
      options: validOptions,
      paperId: props.paperId
    }
    
    if (props.isEdit) {
      ElMessage.success('题目更新成功')
    } else {
      ElMessage.success('题目创建成功')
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
.question-editor {
  max-height: 70vh;
  overflow-y: auto;
}

.image-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: border-color 0.3s;
}

.image-uploader:hover {
  border-color: #409eff;
}

.uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  text-align: center;
  line-height: 178px;
}

.uploaded-image {
  width: 178px;
  height: 178px;
  display: block;
  object-fit: cover;
}

.options-config {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 16px;
  background-color: #fafafa;
}

.option-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.option-item:last-of-type {
  margin-bottom: 16px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 768px) {
  .option-item {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  
  .option-item .el-input,
  .option-item .el-input-number {
    width: 100% !important;
    margin-right: 0 !important;
  }
}
</style>
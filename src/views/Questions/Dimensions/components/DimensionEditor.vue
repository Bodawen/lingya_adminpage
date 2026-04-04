<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑维度' : '新建维度'"
    width="600px"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
    >
      <el-form-item label="维度名称" prop="name">
        <el-input
          v-model="form.name"
          placeholder="请输入维度名称"
          maxlength="50"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item label="维度描述" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="4"
          placeholder="请输入维度描述"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>
      
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="维度分类" prop="category">
            <el-select v-model="form.category" placeholder="选择分类" style="width: 100%">
              <el-option label="职业维度" value="career" />
              <el-option label="性格维度" value="personality" />
              <el-option label="兴趣维度" value="interest" />
              <el-option label="能力维度" value="ability" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="权重" prop="weight">
            <el-input-number
              v-model="form.weight"
              :min="0"
              :max="100"
              :precision="1"
              style="width: 100%"
            >
              <template #append>%</template>
            </el-input-number>
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-form-item label="计算公式" prop="formula">
        <el-input
          v-model="form.formula"
          placeholder="例如: (Q1 + Q2 + Q3) / 3"
          maxlength="100"
        />
        <div class="formula-help">
          <el-text type="info" size="small">
            支持基本数学运算符，Q1、Q2等代表题目编号
          </el-text>
        </div>
      </el-form-item>
      
      <el-form-item label="分数区间">
        <div class="score-ranges">
          <div
            v-for="(range, index) in form.scoreRanges"
            :key="index"
            class="range-item"
          >
            <el-input-number
              v-model="range.min"
              :min="0"
              :max="100"
              placeholder="最小值"
              style="width: 100px; margin-right: 10px;"
            />
            <span style="margin-right: 10px;">-</span>
            <el-input-number
              v-model="range.max"
              :min="0"
              :max="100"
              placeholder="最大值"
              style="width: 100px; margin-right: 10px;"
            />
            <el-input
              v-model="range.label"
              placeholder="等级标签"
              style="width: 120px; margin-right: 10px;"
            />
            <el-input
              v-model="range.description"
              placeholder="描述"
              style="flex: 1; margin-right: 10px;"
            />
            <el-button
              type="danger"
              size="small"
              @click="removeRange(index)"
              :disabled="form.scoreRanges.length <= 1"
            >
              删除
            </el-button>
          </div>
          <el-button type="primary" size="small" @click="addRange">
            <el-icon><Plus /></el-icon>
            添加区间
          </el-button>
        </div>
      </el-form-item>
      
      <el-form-item label="维度设置">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-checkbox v-model="form.isRequired">必填维度</el-checkbox>
          </el-col>
          <el-col :span="8">
            <el-checkbox v-model="form.showInReport">报告中显示</el-checkbox>
          </el-col>
          <el-col :span="8">
            <el-checkbox v-model="form.allowCustom">允许自定义</el-checkbox>
          </el-col>
        </el-row>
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
      
      <el-form-item label="备注">
        <el-input
          v-model="form.remark"
          type="textarea"
          :rows="3"
          placeholder="维度相关备注信息"
          maxlength="300"
          show-word-limit
        />
      </el-form-item>
    </el-form>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="saveDimension">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

interface Props {
  modelValue: boolean
  dimensionData?: any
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

const form = reactive({
  name: '',
  description: '',
  category: '',
  weight: 0,
  formula: '',
  scoreRanges: [
    { min: 0, max: 30, label: '低', description: '得分较低' },
    { min: 31, max: 70, label: '中', description: '得分中等' },
    { min: 71, max: 100, label: '高', description: '得分较高' }
  ],
  isRequired: false,
  showInReport: true,
  allowCustom: false,
  tags: [],
  remark: ''
})

const rules = {
  name: [
    { required: true, message: '请输入维度名称', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入维度描述', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择维度分类', trigger: 'change' }
  ],
  weight: [
    { required: true, message: '请输入权重', trigger: 'blur' }
  ]
}

watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val && props.dimensionData && props.isEdit) {
    // 编辑模式，填充数据
    Object.assign(form, props.dimensionData)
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
    description: '',
    category: '',
    weight: 0,
    formula: '',
    scoreRanges: [
      { min: 0, max: 30, label: '低', description: '得分较低' },
      { min: 31, max: 70, label: '中', description: '得分中等' },
      { min: 71, max: 100, label: '高', description: '得分较高' }
    ],
    isRequired: false,
    showInReport: true,
    allowCustom: false,
    tags: [],
    remark: ''
  })
}

const addRange = () => {
  form.scoreRanges.push({
    min: 0,
    max: 100,
    label: '',
    description: ''
  })
}

const removeRange = (index: number) => {
  if (form.scoreRanges.length > 1) {
    form.scoreRanges.splice(index, 1)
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

const saveDimension = async () => {
  try {
    await formRef.value.validate()
    
    // 验证分数区间
    const validRanges = form.scoreRanges.filter(range => 
      range.min !== null && range.max !== null && range.label
    )
    
    if (validRanges.length === 0) {
      ElMessage.error('请至少配置一个有效的分数区间')
      return
    }
    
    const dimensionData = {
      ...form,
      scoreRanges: validRanges
    }
    
    if (props.isEdit) {
      ElMessage.success('维度更新成功')
    } else {
      ElMessage.success('维度创建成功')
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
.formula-help {
  margin-top: 4px;
}

.score-ranges {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 16px;
  background-color: #fafafa;
}

.range-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.range-item:last-of-type {
  margin-bottom: 16px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 768px) {
  .range-item {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  
  .range-item .el-input,
  .range-item .el-input-number {
    width: 100% !important;
    margin-right: 0 !important;
  }
  
  .range-item span {
    display: none;
  }
}
</style>
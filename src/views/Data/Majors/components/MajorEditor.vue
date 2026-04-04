<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑专业' : '新建专业'"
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
          <el-form-item label="专业代码" prop="code">
            <el-input
              v-model="form.code"
              placeholder="请输入专业代码"
              maxlength="10"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="专业名称" prop="name">
            <el-input
              v-model="form.name"
              placeholder="请输入专业名称"
              maxlength="100"
            />
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-form-item label="专业描述" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="4"
          placeholder="请输入专业描述"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>
      
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="专业类别" prop="category">
            <el-select v-model="form.category" placeholder="选择类别" style="width: 100%">
              <el-option label="工学" value="engineering" />
              <el-option label="理学" value="science" />
              <el-option label="文学" value="literature" />
              <el-option label="经济学" value="economics" />
              <el-option label="管理学" value="management" />
              <el-option label="医学" value="medicine" />
              <el-option label="艺术学" value="arts" />
              <el-option label="法学" value="law" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="学历层次" prop="level">
            <el-select v-model="form.level" placeholder="选择层次" style="width: 100%">
              <el-option label="本科" value="undergraduate" />
              <el-option label="硕士" value="master" />
              <el-option label="博士" value="doctor" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="学制年限" prop="duration">
            <el-input-number
              v-model="form.duration"
              :min="1"
              :max="8"
              style="width: 100%"
            >
              <template #append>年</template>
            </el-input-number>
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="就业率" prop="employmentRate">
            <el-input-number
              v-model="form.employmentRate"
              :min="0"
              :max="100"
              :precision="1"
              style="width: 100%"
            >
              <template #append>%</template>
            </el-input-number>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="平均薪资" prop="avgSalary">
            <el-input-number
              v-model="form.avgSalary"
              :min="0"
              :step="100"
              style="width: 100%"
            >
              <template #prepend>¥</template>
            </el-input-number>
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-form-item label="主要课程">
        <el-tag
          v-for="course in form.courses"
          :key="course"
          closable
          @close="removeCourse(course)"
          style="margin-right: 8px; margin-bottom: 8px;"
        >
          {{ course }}
        </el-tag>
        <el-input
          v-if="courseInputVisible"
          ref="courseInputRef"
          v-model="courseInputValue"
          size="small"
          style="width: 120px;"
          @keyup.enter="handleCourseInputConfirm"
          @blur="handleCourseInputConfirm"
        />
        <el-button v-else size="small" @click="showCourseInput">
          <el-icon><Plus /></el-icon>
          添加课程
        </el-button>
      </el-form-item>
      
      <el-form-item label="就业方向">
        <el-tag
          v-for="direction in form.careerDirections"
          :key="direction"
          closable
          @close="removeDirection(direction)"
          style="margin-right: 8px; margin-bottom: 8px;"
        >
          {{ direction }}
        </el-tag>
        <el-input
          v-if="directionInputVisible"
          ref="directionInputRef"
          v-model="directionInputValue"
          size="small"
          style="width: 120px;"
          @keyup.enter="handleDirectionInputConfirm"
          @blur="handleDirectionInputConfirm"
        />
        <el-button v-else size="small" @click="showDirectionInput">
          <el-icon><Plus /></el-icon>
          添加方向
        </el-button>
      </el-form-item>
      
      <el-form-item label="相关院校">
        <el-select
          v-model="form.relatedUniversities"
          multiple
          filterable
          allow-create
          placeholder="选择或输入相关院校"
          style="width: 100%"
        >
          <el-option
            v-for="university in universityOptions"
            :key="university.value"
            :label="university.label"
            :value="university.value"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item label="专业设置">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-checkbox v-model="form.isRecommended">推荐专业</el-checkbox>
          </el-col>
          <el-col :span="8">
            <el-checkbox v-model="form.isHot">热门专业</el-checkbox>
          </el-col>
          <el-col :span="8">
            <el-checkbox v-model="form.isNew">新兴专业</el-checkbox>
          </el-col>
        </el-row>
      </el-form-item>
      
      <el-form-item label="专业要求">
        <el-input
          v-model="form.requirements"
          type="textarea"
          :rows="3"
          placeholder="专业学习要求和能力要求"
          maxlength="300"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item label="发展前景">
        <el-input
          v-model="form.prospects"
          type="textarea"
          :rows="3"
          placeholder="专业发展前景和趋势"
          maxlength="300"
          show-word-limit
        />
      </el-form-item>
    </el-form>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="saveMajor">保存</el-button>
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
  majorData?: any
  isEdit: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'success': []
}>()

const visible = ref(false)
const formRef = ref()
const courseInputRef = ref()
const directionInputRef = ref()
const courseInputVisible = ref(false)
const directionInputVisible = ref(false)
const courseInputValue = ref('')
const directionInputValue = ref('')

const form = reactive({
  code: '',
  name: '',
  description: '',
  category: '',
  level: '',
  duration: 4,
  employmentRate: 0,
  avgSalary: 0,
  courses: [],
  careerDirections: [],
  relatedUniversities: [],
  isRecommended: false,
  isHot: false,
  isNew: false,
  requirements: '',
  prospects: ''
})

const universityOptions = ref([
  { label: '清华大学', value: '清华大学' },
  { label: '北京大学', value: '北京大学' },
  { label: '复旦大学', value: '复旦大学' },
  { label: '上海交通大学', value: '上海交通大学' },
  { label: '浙江大学', value: '浙江大学' },
  { label: '南京大学', value: '南京大学' },
  { label: '中山大学', value: '中山大学' },
  { label: '华中科技大学', value: '华中科技大学' }
])

const rules = {
  code: [
    { required: true, message: '请输入专业代码', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入专业名称', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入专业描述', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择专业类别', trigger: 'change' }
  ],
  level: [
    { required: true, message: '请选择学历层次', trigger: 'change' }
  ],
  duration: [
    { required: true, message: '请输入学制年限', trigger: 'blur' }
  ]
}

watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val && props.majorData && props.isEdit) {
    // 编辑模式，填充数据
    Object.assign(form, props.majorData)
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
    code: '',
    name: '',
    description: '',
    category: '',
    level: '',
    duration: 4,
    employmentRate: 0,
    avgSalary: 0,
    courses: [],
    careerDirections: [],
    relatedUniversities: [],
    isRecommended: false,
    isHot: false,
    isNew: false,
    requirements: '',
    prospects: ''
  })
}

const showCourseInput = () => {
  courseInputVisible.value = true
  nextTick(() => {
    courseInputRef.value?.focus()
  })
}

const handleCourseInputConfirm = () => {
  if (courseInputValue.value && !form.courses.includes(courseInputValue.value)) {
    form.courses.push(courseInputValue.value)
  }
  courseInputVisible.value = false
  courseInputValue.value = ''
}

const removeCourse = (course: string) => {
  const index = form.courses.indexOf(course)
  if (index > -1) {
    form.courses.splice(index, 1)
  }
}

const showDirectionInput = () => {
  directionInputVisible.value = true
  nextTick(() => {
    directionInputRef.value?.focus()
  })
}

const handleDirectionInputConfirm = () => {
  if (directionInputValue.value && !form.careerDirections.includes(directionInputValue.value)) {
    form.careerDirections.push(directionInputValue.value)
  }
  directionInputVisible.value = false
  directionInputValue.value = ''
}

const removeDirection = (direction: string) => {
  const index = form.careerDirections.indexOf(direction)
  if (index > -1) {
    form.careerDirections.splice(index, 1)
  }
}

const saveMajor = async () => {
  try {
    await formRef.value.validate()
    
    const majorData = { ...form }
    
    if (props.isEdit) {
      ElMessage.success('专业更新成功')
    } else {
      ElMessage.success('专业创建成功')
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
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 768px) {
  .el-row .el-col {
    margin-bottom: 16px;
  }
}
</style>
<template>
  <el-drawer
    v-model="visible"
    title="问卷预览"
    size="60%"
    direction="rtl"
    :before-close="handleClose"
  >
    <div v-if="paperData" class="preview-container">
      <!-- 问卷信息 -->
      <div class="paper-info">
        <h2 class="paper-title">{{ paperData.title }}</h2>
        <div class="paper-meta">
          <el-tag :type="getTypeTagType(paperData.type)">
            {{ getTypeName(paperData.type) }}
          </el-tag>
          <el-tag :type="getStatusTagType(paperData.status)" class="status-tag">
            {{ getStatusName(paperData.status) }}
          </el-tag>
          <span class="meta-item">版本: {{ paperData.version }}</span>
          <span class="meta-item">题目数: {{ paperData.questionCount }}</span>
        </div>
        <div class="paper-description">
          {{ paperData.description || '暂无描述' }}
        </div>
      </div>

      <!-- 预览模式切换 -->
      <div class="preview-modes">
        <el-radio-group v-model="previewMode" @change="handleModeChange">
          <el-radio-button label="preview">预览模式</el-radio-button>
          <el-radio-button label="test">测试模式</el-radio-button>
          <el-radio-button label="analysis">分析模式</el-radio-button>
        </el-radio-group>
      </div>

      <!-- 预览内容 -->
      <div class="preview-content">
        <!-- 预览模式 - 显示所有题目 -->
        <div v-if="previewMode === 'preview'" class="preview-questions">
          <div class="questions-header">
            <h3>题目列表 ({{ questions.length }})</h3>
            <div class="header-actions">
              <el-button size="small" @click="expandAll">全部展开</el-button>
              <el-button size="small" @click="collapseAll">全部收起</el-button>
            </div>
          </div>
          
          <el-collapse v-model="activeQuestions" accordion>
            <el-collapse-item
              v-for="(question, index) in questions"
              :key="question.id"
              :title="`${index + 1}. ${question.title}`"
              :name="question.id"
            >
              <QuestionPreview :question="question" :index="index" />
            </el-collapse-item>
          </el-collapse>
        </div>

        <!-- 测试模式 - 模拟答题 -->
        <div v-else-if="previewMode === 'test'" class="test-mode">
          <div class="test-header">
            <h3>测试答题</h3>
            <div class="test-progress">
              <span>进度: {{ currentQuestionIndex + 1 }} / {{ questions.length }}</span>
              <el-progress 
                :percentage="Math.round(((currentQuestionIndex + 1) / questions.length) * 100)"
                :stroke-width="8"
                class="progress-bar"
              />
            </div>
          </div>

          <div v-if="currentQuestion" class="current-question">
            <div class="question-header">
              <h4>{{ currentQuestionIndex + 1 }}. {{ currentQuestion.title }}</h4>
              <div class="question-meta">
                <el-tag size="small">{{ getQuestionTypeName(currentQuestion.type) }}</el-tag>
                <span v-if="currentQuestion.required" class="required">*必答</span>
              </div>
            </div>

            <div class="question-content">
              <p v-if="currentQuestion.description" class="question-description">
                {{ currentQuestion.description }}
              </p>

              <!-- 单选题 -->
              <el-radio-group 
                v-if="currentQuestion.type === 'single'"
                v-model="testAnswers[currentQuestion.id]"
                class="question-options"
              >
                <el-radio
                  v-for="option in currentQuestion.options"
                  :key="option.value"
                  :label="option.value"
                  class="option-item"
                >
                  {{ option.label }}
                </el-radio>
              </el-radio-group>

              <!-- 多选题 -->
              <el-checkbox-group
                v-else-if="currentQuestion.type === 'multiple'"
                v-model="testAnswers[currentQuestion.id]"
                class="question-options"
              >
                <el-checkbox
                  v-for="option in currentQuestion.options"
                  :key="option.value"
                  :label="option.value"
                  class="option-item"
                >
                  {{ option.label }}
                </el-checkbox>
              </el-checkbox-group>

              <!-- 量表题 -->
              <div v-else-if="currentQuestion.type === 'scale'" class="scale-question">
                <div class="scale-labels">
                  <span>{{ currentQuestion.scaleLabels?.min || '完全不同意' }}</span>
                  <span>{{ currentQuestion.scaleLabels?.max || '完全同意' }}</span>
                </div>
                <el-slider
                  v-model="testAnswers[currentQuestion.id]"
                  :min="1"
                  :max="currentQuestion.scaleMax || 5"
                  :step="1"
                  show-stops
                  show-input
                  class="scale-slider"
                />
              </div>

              <!-- 文本题 -->
              <el-input
                v-else-if="currentQuestion.type === 'text'"
                v-model="testAnswers[currentQuestion.id]"
                type="textarea"
                :rows="4"
                placeholder="请输入您的答案..."
                class="text-input"
              />
            </div>

            <div class="question-actions">
              <el-button 
                :disabled="currentQuestionIndex === 0"
                @click="previousQuestion"
              >
                上一题
              </el-button>
              <el-button 
                v-if="currentQuestionIndex < questions.length - 1"
                type="primary"
                @click="nextQuestion"
              >
                下一题
              </el-button>
              <el-button 
                v-else
                type="success"
                @click="finishTest"
              >
                完成测试
              </el-button>
            </div>
          </div>
        </div>

        <!-- 分析模式 - 显示评分规则和统计 -->
        <div v-else-if="previewMode === 'analysis'" class="analysis-mode">
          <div class="analysis-header">
            <h3>问卷分析</h3>
          </div>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-card title="基础信息">
                <div class="info-item">
                  <label>问卷类型:</label>
                  <span>{{ getTypeName(paperData.type) }}</span>
                </div>
                <div class="info-item">
                  <label>题目总数:</label>
                  <span>{{ questions.length }}</span>
                </div>
                <div class="info-item">
                  <label>必答题数:</label>
                  <span>{{ questions.filter(q => q.required).length }}</span>
                </div>
                <div class="info-item">
                  <label>预计用时:</label>
                  <span>{{ Math.ceil(questions.length * 0.5) }} 分钟</span>
                </div>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card title="题型分布">
                <div class="chart-container">
                  <div v-for="type in questionTypeStats" :key="type.name" class="type-stat">
                    <div class="type-info">
                      <span class="type-name">{{ type.name }}</span>
                      <span class="type-count">{{ type.count }}</span>
                    </div>
                    <el-progress 
                      :percentage="type.percentage" 
                      :stroke-width="12"
                      :show-text="false"
                    />
                  </div>
                </div>
              </el-card>
            </el-col>
          </el-row>

          <el-card title="维度配置" class="dimensions-card">
            <div v-if="dimensions.length > 0" class="dimensions-list">
              <div v-for="dimension in dimensions" :key="dimension.id" class="dimension-item">
                <div class="dimension-header">
                  <h4>{{ dimension.name }}</h4>
                  <el-tag size="small">{{ dimension.questions?.length || 0 }} 题</el-tag>
                </div>
                <p class="dimension-description">{{ dimension.description }}</p>
                <div class="dimension-scoring">
                  <span>评分方式: {{ getScoringMethodName(dimension.scoringMethod) }}</span>
                  <span>权重: {{ dimension.weight || 1 }}</span>
                </div>
              </div>
            </div>
            <el-empty v-else description="暂未配置维度" />
          </el-card>
        </div>
      </div>
    </div>

    <!-- 测试结果对话框 -->
    <el-dialog
      v-model="testResultVisible"
      title="测试结果"
      width="600px"
      :before-close="handleTestResultClose"
    >
      <div class="test-result">
        <div class="result-summary">
          <h3>测试完成！</h3>
          <p>您已完成所有 {{ questions.length }} 道题目的测试</p>
        </div>
        
        <div class="result-stats">
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-value">{{ answeredCount }}</div>
                <div class="stat-label">已答题数</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-value">{{ Math.round((answeredCount / questions.length) * 100) }}%</div>
                <div class="stat-label">完成度</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-value">{{ testDuration }}</div>
                <div class="stat-label">用时(分钟)</div>
              </div>
            </el-col>
          </el-row>
        </div>

        <div class="result-actions">
          <el-button @click="resetTest">重新测试</el-button>
          <el-button type="primary" @click="testResultVisible = false">确定</el-button>
        </div>
      </div>
    </el-dialog>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import QuestionPreview from './QuestionPreview.vue'

interface Props {
  modelValue: boolean
  paperData: any
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

// 响应式数据
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const previewMode = ref('preview')
const activeQuestions = ref([])
const currentQuestionIndex = ref(0)
const testAnswers = reactive({})
const testResultVisible = ref(false)
const testStartTime = ref(0)

// 模拟题目数据
const questions = ref([
  {
    id: '1',
    title: '您更喜欢哪种工作环境？',
    type: 'single',
    required: true,
    description: '请根据您的真实感受选择',
    options: [
      { value: 'A', label: '安静的办公室环境' },
      { value: 'B', label: '开放式的协作空间' },
      { value: 'C', label: '户外或现场工作' },
      { value: 'D', label: '在家远程办公' }
    ]
  },
  {
    id: '2',
    title: '以下哪些技能是您擅长的？',
    type: 'multiple',
    required: true,
    options: [
      { value: 'A', label: '逻辑分析' },
      { value: 'B', label: '创意设计' },
      { value: 'C', label: '人际沟通' },
      { value: 'D', label: '数据处理' },
      { value: 'E', label: '项目管理' }
    ]
  },
  {
    id: '3',
    title: '我喜欢承担有挑战性的工作任务',
    type: 'scale',
    required: true,
    scaleMax: 5,
    scaleLabels: {
      min: '完全不同意',
      max: '完全同意'
    }
  },
  {
    id: '4',
    title: '请描述您理想的职业发展方向',
    type: 'text',
    required: false
  }
])

// 模拟维度数据
const dimensions = ref([
  {
    id: '1',
    name: '外向性',
    description: '衡量个体在社交场合中的活跃程度和能量来源',
    scoringMethod: 'sum',
    weight: 1,
    questions: ['1', '3']
  },
  {
    id: '2',
    name: '开放性',
    description: '衡量个体对新经验和创新思维的接受程度',
    scoringMethod: 'average',
    weight: 1.2,
    questions: ['2', '4']
  }
])

// 计算属性
const currentQuestion = computed(() => {
  return questions.value[currentQuestionIndex.value]
})

const answeredCount = computed(() => {
  return Object.keys(testAnswers).filter(key => {
    const answer = testAnswers[key]
    return answer !== undefined && answer !== null && answer !== ''
  }).length
})

const testDuration = computed(() => {
  if (testStartTime.value === 0) return 0
  return Math.round((Date.now() - testStartTime.value) / 60000)
})

const questionTypeStats = computed(() => {
  const stats = {}
  questions.value.forEach(q => {
    stats[q.type] = (stats[q.type] || 0) + 1
  })
  
  const total = questions.value.length
  return Object.entries(stats).map(([type, count]) => ({
    name: getQuestionTypeName(type),
    count,
    percentage: Math.round((count / total) * 100)
  }))
})

// 方法
const handleClose = () => {
  visible.value = false
}

const handleModeChange = (mode: string) => {
  if (mode === 'test') {
    resetTest()
  }
}

const expandAll = () => {
  activeQuestions.value = questions.value.map(q => q.id)
}

const collapseAll = () => {
  activeQuestions.value = []
}

const previousQuestion = () => {
  if (currentQuestionIndex.value > 0) {
    currentQuestionIndex.value--
  }
}

const nextQuestion = () => {
  if (currentQuestionIndex.value < questions.value.length - 1) {
    currentQuestionIndex.value++
  }
}

const finishTest = () => {
  testResultVisible.value = true
}

const resetTest = () => {
  currentQuestionIndex.value = 0
  Object.keys(testAnswers).forEach(key => {
    delete testAnswers[key]
  })
  testStartTime.value = Date.now()
  testResultVisible.value = false
}

const handleTestResultClose = () => {
  testResultVisible.value = false
}

const getTypeName = (type: string) => {
  const typeNames = {
    career: '职业测评',
    personality: '性格测评',
    interest: '兴趣测评',
    ability: '能力测评'
  }
  return typeNames[type] || type
}

const getTypeTagType = (type: string) => {
  const tagTypes = {
    career: 'primary',
    personality: 'success',
    interest: 'warning',
    ability: 'info'
  }
  return tagTypes[type] || 'info'
}

const getStatusName = (status: string) => {
  const statusNames = {
    draft: '草稿',
    published: '已发布',
    archived: '已下架'
  }
  return statusNames[status] || status
}

const getStatusTagType = (status: string) => {
  const tagTypes = {
    draft: 'info',
    published: 'success',
    archived: 'warning'
  }
  return tagTypes[status] || 'info'
}

const getQuestionTypeName = (type: string) => {
  const typeNames = {
    single: '单选题',
    multiple: '多选题',
    scale: '量表题',
    text: '文本题'
  }
  return typeNames[type] || type
}

const getScoringMethodName = (method: string) => {
  const methodNames = {
    sum: '求和',
    average: '平均值',
    weighted: '加权平均'
  }
  return methodNames[method] || method
}

// 监听器
watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    previewMode.value = 'preview'
    activeQuestions.value = []
    resetTest()
  }
})
</script>

<style scoped>
.preview-container {
  padding: 20px;
}

.paper-info {
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid #ebeef5;
}

.paper-title {
  margin: 0 0 12px 0;
  font-size: 24px;
  color: #303133;
}

.paper-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.status-tag {
  margin-left: 8px;
}

.meta-item {
  font-size: 14px;
  color: #909399;
}

.paper-description {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
}

.preview-modes {
  margin-bottom: 24px;
  text-align: center;
}

.preview-content {
  min-height: 400px;
}

.questions-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.questions-header h3 {
  margin: 0;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.test-header {
  margin-bottom: 24px;
}

.test-header h3 {
  margin: 0 0 16px 0;
  color: #303133;
}

.test-progress {
  display: flex;
  align-items: center;
  gap: 16px;
}

.progress-bar {
  flex: 1;
}

.current-question {
  background: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.question-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.question-header h4 {
  margin: 0;
  font-size: 18px;
  color: #303133;
  flex: 1;
}

.question-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.required {
  color: #f56c6c;
  font-size: 12px;
}

.question-description {
  margin: 0 0 16px 0;
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
}

.question-options {
  margin-bottom: 24px;
}

.option-item {
  display: block;
  margin-bottom: 12px;
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.option-item:hover {
  border-color: #409eff;
  background: #f0f9ff;
}

.scale-question {
  margin-bottom: 24px;
}

.scale-labels {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
  font-size: 14px;
  color: #606266;
}

.scale-slider {
  margin-bottom: 16px;
}

.text-input {
  margin-bottom: 24px;
}

.question-actions {
  display: flex;
  justify-content: space-between;
}

.analysis-header h3 {
  margin: 0 0 24px 0;
  color: #303133;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #f5f7fa;
}

.info-item label {
  font-weight: 500;
  color: #606266;
}

.chart-container {
  padding: 16px 0;
}

.type-stat {
  margin-bottom: 16px;
}

.type-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.type-name {
  font-size: 14px;
  color: #606266;
}

.type-count {
  font-weight: 500;
  color: #303133;
}

.dimensions-card {
  margin-top: 20px;
}

.dimensions-list {
  display: grid;
  gap: 16px;
}

.dimension-item {
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
}

.dimension-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.dimension-header h4 {
  margin: 0;
  font-size: 16px;
  color: #303133;
}

.dimension-description {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
}

.dimension-scoring {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #909399;
}

.test-result {
  text-align: center;
}

.result-summary h3 {
  margin: 0 0 8px 0;
  color: #67c23a;
}

.result-summary p {
  margin: 0 0 24px 0;
  color: #606266;
}

.result-stats {
  margin-bottom: 24px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #909399;
}

.result-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
}
</style>
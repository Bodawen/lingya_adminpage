<template>
  <el-dialog
    v-model="visible"
    title="报告生成器"
    width="700px"
    @close="handleClose"
  >
    <div class="report-generator">
      <el-steps :active="currentStep" finish-status="success">
        <el-step title="选择数据源" />
        <el-step title="配置参数" />
        <el-step title="生成报告" />
      </el-steps>
      
      <!-- 步骤1: 选择数据源 -->
      <div v-if="currentStep === 0" class="step-content">
        <h3>选择测评数据</h3>
        <el-form :model="generatorForm" label-width="100px">
          <el-form-item label="数据来源">
            <el-radio-group v-model="generatorForm.dataSource">
              <el-radio label="test">测评记录</el-radio>
              <el-radio label="sample">样本数据</el-radio>
              <el-radio label="manual">手动输入</el-radio>
            </el-radio-group>
          </el-form-item>
          
          <el-form-item v-if="generatorForm.dataSource === 'test'" label="选择测评">
            <el-select
              v-model="generatorForm.testId"
              placeholder="选择测评记录"
              style="width: 100%"
              filterable
            >
              <el-option
                v-for="test in testOptions"
                :key="test.value"
                :label="test.label"
                :value="test.value"
              />
            </el-select>
          </el-form-item>
          
          <el-form-item v-if="generatorForm.dataSource === 'manual'" label="用户信息">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-input v-model="generatorForm.userName" placeholder="用户姓名" />
              </el-col>
              <el-col :span="12">
                <el-date-picker
                  v-model="generatorForm.testDate"
                  type="date"
                  placeholder="测评日期"
                  style="width: 100%"
                />
              </el-col>
            </el-row>
          </el-form-item>
          
          <el-form-item v-if="generatorForm.dataSource === 'manual'" label="测评分数">
            <el-input-number
              v-model="generatorForm.totalScore"
              :min="0"
              :max="100"
              placeholder="总分"
              style="width: 100%"
            />
          </el-form-item>
        </el-form>
      </div>
      
      <!-- 步骤2: 配置参数 -->
      <div v-if="currentStep === 1" class="step-content">
        <h3>生成配置</h3>
        <el-form :model="generatorForm" label-width="100px">
          <el-form-item label="输出格式">
            <el-checkbox-group v-model="generatorForm.outputFormats">
              <el-checkbox label="pdf">PDF</el-checkbox>
              <el-checkbox label="html">HTML</el-checkbox>
              <el-checkbox label="docx">Word</el-checkbox>
              <el-checkbox label="md">Markdown</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          
          <el-form-item label="报告语言">
            <el-select v-model="generatorForm.language" style="width: 200px">
              <el-option label="中文" value="zh" />
              <el-option label="English" value="en" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="生成选项">
            <el-checkbox-group v-model="generatorForm.options">
              <el-checkbox label="includeCharts">包含图表</el-checkbox>
              <el-checkbox label="includeRecommendations">包含建议</el-checkbox>
              <el-checkbox label="includeComparison">包含对比分析</el-checkbox>
              <el-checkbox label="watermark">添加水印</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          
          <el-form-item label="自定义标题">
            <el-input
              v-model="generatorForm.customTitle"
              placeholder="留空使用默认标题"
            />
          </el-form-item>
          
          <el-form-item label="备注信息">
            <el-input
              v-model="generatorForm.notes"
              type="textarea"
              :rows="3"
              placeholder="可选的备注信息"
            />
          </el-form-item>
        </el-form>
      </div>
      
      <!-- 步骤3: 生成报告 -->
      <div v-if="currentStep === 2" class="step-content">
        <div class="generation-status">
          <div v-if="!generating && !generated" class="ready-to-generate">
            <el-icon class="status-icon"><Document /></el-icon>
            <h3>准备生成报告</h3>
            <p>模板: {{ templateData?.name }}</p>
            <p>格式: {{ generatorForm.outputFormats.join(', ').toUpperCase() }}</p>
            <p>数据源: {{ getDataSourceName(generatorForm.dataSource) }}</p>
          </div>
          
          <div v-if="generating" class="generating">
            <el-icon class="status-icon rotating"><Loading /></el-icon>
            <h3>正在生成报告...</h3>
            <el-progress :percentage="generationProgress" />
            <p>{{ generationStatus }}</p>
          </div>
          
          <div v-if="generated" class="generated">
            <el-icon class="status-icon success"><CircleCheck /></el-icon>
            <h3>报告生成完成</h3>
            <div class="generated-files">
              <div
                v-for="file in generatedFiles"
                :key="file.format"
                class="file-item"
              >
                <el-icon><Document /></el-icon>
                <span>{{ file.name }}</span>
                <el-button type="text" @click="downloadFile(file)">下载</el-button>
                <el-button type="text" @click="previewFile(file)">预览</el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button v-if="currentStep > 0" @click="prevStep">上一步</el-button>
        <el-button
          v-if="currentStep < 2"
          type="primary"
          @click="nextStep"
          :disabled="!canProceed"
        >
          下一步
        </el-button>
        <el-button
          v-if="currentStep === 2 && !generating && !generated"
          type="primary"
          @click="generateReport"
        >
          生成报告
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Document, Loading, CircleCheck } from '@element-plus/icons-vue'

interface Props {
  modelValue: boolean
  templateData?: any
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'success': []
}>()

const visible = ref(false)
const currentStep = ref(0)
const generating = ref(false)
const generated = ref(false)
const generationProgress = ref(0)
const generationStatus = ref('')

const generatorForm = reactive({
  dataSource: 'sample',
  testId: '',
  userName: '张三',
  testDate: new Date(),
  totalScore: 85,
  outputFormats: ['pdf'],
  language: 'zh',
  options: ['includeCharts', 'includeRecommendations'],
  customTitle: '',
  notes: ''
})

const testOptions = ref([
  { label: '张三 - MBTI测评 (2024-01-16)', value: 'test1' },
  { label: '李四 - 霍兰德测评 (2024-01-15)', value: 'test2' },
  { label: '王五 - 能力测评 (2024-01-14)', value: 'test3' }
])

const generatedFiles = ref([])

const canProceed = computed(() => {
  switch (currentStep.value) {
    case 0:
      return generatorForm.dataSource === 'sample' || 
             (generatorForm.dataSource === 'test' && generatorForm.testId) ||
             (generatorForm.dataSource === 'manual' && generatorForm.userName)
    case 1:
      return generatorForm.outputFormats.length > 0
    default:
      return true
  }
})

watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val) {
    resetGenerator()
  }
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

const resetGenerator = () => {
  currentStep.value = 0
  generating.value = false
  generated.value = false
  generationProgress.value = 0
  generationStatus.value = ''
  generatedFiles.value = []
}

const nextStep = () => {
  if (canProceed.value && currentStep.value < 2) {
    currentStep.value++
  }
}

const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

const generateReport = async () => {
  generating.value = true
  generationProgress.value = 0
  
  const steps = [
    '准备数据...',
    '渲染模板...',
    '生成图表...',
    '格式化内容...',
    '导出文件...'
  ]
  
  for (let i = 0; i < steps.length; i++) {
    generationStatus.value = steps[i]
    generationProgress.value = ((i + 1) / steps.length) * 100
    
    // 模拟生成过程
    await new Promise(resolve => setTimeout(resolve, 1000))
  }
  
  // 模拟生成的文件
  generatedFiles.value = generatorForm.outputFormats.map(format => ({
    format,
    name: `${props.templateData?.name || '测评报告'}.${format}`,
    url: `/reports/sample.${format}`,
    size: Math.floor(Math.random() * 1000) + 500 + 'KB'
  }))
  
  generating.value = false
  generated.value = true
  
  ElMessage.success('报告生成完成！')
  emit('success')
}

const downloadFile = (file: any) => {
  ElMessage.success(`下载 ${file.name}`)
}

const previewFile = (file: any) => {
  ElMessage.info(`预览 ${file.name}`)
}

const getDataSourceName = (dataSource: string) => {
  const names = {
    test: '测评记录',
    sample: '样本数据',
    manual: '手动输入'
  }
  return names[dataSource] || dataSource
}

const handleClose = () => {
  visible.value = false
}
</script>

<style scoped>
.report-generator {
  padding: 20px 0;
}

.step-content {
  margin: 30px 0;
  min-height: 300px;
}

.step-content h3 {
  margin: 0 0 20px 0;
  color: #303133;
}

.generation-status {
  text-align: center;
  padding: 40px 0;
}

.status-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.status-icon.success {
  color: #67c23a;
}

.status-icon.rotating {
  animation: rotate 2s linear infinite;
  color: #409eff;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.ready-to-generate h3,
.generating h3,
.generated h3 {
  margin: 0 0 16px 0;
  color: #303133;
}

.ready-to-generate p,
.generating p {
  margin: 8px 0;
  color: #606266;
}

.generated-files {
  margin-top: 20px;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  margin-bottom: 8px;
}

.file-item .el-icon {
  color: #409eff;
}

.file-item span {
  flex: 1;
  text-align: left;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
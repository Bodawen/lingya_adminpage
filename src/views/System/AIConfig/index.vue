<template>
  <div class="ai-config-page">
    <div class="page-header">
      <div class="header-left">
        <h1>智能体配置</h1>
        <p class="page-subtitle">配置AI报告生成的API参数</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="testConnection" :loading="testing">
          <el-icon><Connection /></el-icon>
          测试连接
        </el-button>
      </div>
    </div>
    
    <!-- 配置表单 -->
    <el-card class="config-card">
      <template #header>
        <div class="card-header">
          <span>API配置</span>
          <el-tag :type="configStatus.type">{{ configStatus.text }}</el-tag>
        </div>
      </template>
      
      <el-form
        ref="formRef"
        :model="configForm"
        :rules="formRules"
        label-width="140px"
        label-position="left"
      >
        <el-form-item label="API地址" prop="apiUrl">
          <el-input
            v-model="configForm.apiUrl"
            placeholder="https://api.openai.com/v1/chat/completions"
          >
            <template #prepend>
              <el-icon><Link /></el-icon>
            </template>
          </el-input>
          <div class="form-tip">
            智能体API的完整URL地址
          </div>
        </el-form-item>
        
        <el-form-item label="API Key" prop="apiKey">
          <el-input
            v-model="configForm.apiKey"
            type="password"
            placeholder="sk-..."
            show-password
          >
            <template #prepend>
              <el-icon><Key /></el-icon>
            </template>
          </el-input>
          <div class="form-tip">
            API密钥，请妥善保管
          </div>
        </el-form-item>
        
        <el-form-item label="模型" prop="model">
          <el-select v-model="configForm.model" placeholder="选择模型">
            <el-option label="GPT-3.5 Turbo" value="gpt-3.5-turbo" />
            <el-option label="GPT-4" value="gpt-4" />
            <el-option label="GPT-4 Turbo" value="gpt-4-turbo-preview" />
            <el-option label="Claude 3 Opus" value="claude-3-opus" />
            <el-option label="Claude 3 Sonnet" value="claude-3-sonnet" />
          </el-select>
          <div class="form-tip">
            选择使用的AI模型
          </div>
        </el-form-item>
        
        <el-form-item label="Temperature" prop="temperature">
          <el-slider
            v-model="configForm.temperature"
            :min="0"
            :max="2"
            :step="0.1"
            show-input
            :input-size="'small'"
          />
          <div class="form-tip">
            控制输出的随机性，0-2之间，值越大越随机
          </div>
        </el-form-item>
        
        <el-form-item label="Max Tokens" prop="maxTokens">
          <el-input-number
            v-model="configForm.maxTokens"
            :min="100"
            :max="4000"
            :step="100"
          />
          <div class="form-tip">
            生成内容的最大长度
          </div>
        </el-form-item>
        
        <el-form-item label="超时时间" prop="timeout">
          <el-input-number
            v-model="configForm.timeout"
            :min="5"
            :max="120"
            :step="5"
          />
          <span class="unit-text">秒</span>
          <div class="form-tip">
            API请求的超时时间
          </div>
        </el-form-item>
        
        <el-form-item label="启用状态" prop="enabled">
          <el-switch
            v-model="configForm.enabled"
            active-text="启用"
            inactive-text="禁用"
          />
          <div class="form-tip">
            禁用后将使用默认报告模板
          </div>
        </el-form-item>
        
        <el-divider />
        
        <el-form-item label="提示词模板" prop="promptTemplate">
          <el-input
            v-model="configForm.promptTemplate"
            type="textarea"
            :rows="10"
            placeholder="请输入提示词模板..."
          />
          <div class="form-tip">
            使用变量：{subModuleName}, {dimensionScores}
          </div>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="saveConfig" :loading="saving">
            <el-icon><Check /></el-icon>
            保存配置
          </el-button>
          <el-button @click="resetForm">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
          <el-button type="success" @click="loadDefaultTemplate">
            <el-icon><Document /></el-icon>
            加载默认模板
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <!-- 测试结果 -->
    <el-card v-if="testResult" class="test-result-card">
      <template #header>
        <div class="card-header">
          <span>测试结果</span>
          <el-tag :type="testResult.success ? 'success' : 'danger'">
            {{ testResult.success ? '成功' : '失败' }}
          </el-tag>
        </div>
      </template>
      
      <div class="test-result-content">
        <div v-if="testResult.success" class="success-result">
          <el-icon class="result-icon success"><CircleCheck /></el-icon>
          <div class="result-text">
            <h3>连接成功</h3>
            <p>{{ testResult.message }}</p>
            <div class="result-details">
              <div class="detail-item">
                <span class="label">响应时间：</span>
                <span class="value">{{ testResult.responseTime }}ms</span>
              </div>
              <div class="detail-item">
                <span class="label">模型：</span>
                <span class="value">{{ testResult.model }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div v-else class="error-result">
          <el-icon class="result-icon error"><CircleClose /></el-icon>
          <div class="result-text">
            <h3>连接失败</h3>
            <p>{{ testResult.message }}</p>
            <div v-if="testResult.error" class="error-details">
              <el-alert
                :title="testResult.error"
                type="error"
                :closable="false"
                show-icon
              />
            </div>
          </div>
        </div>
      </div>
    </el-card>
    
    <!-- 使用统计 -->
    <el-card class="stats-card">
      <template #header>
        <span>使用统计</span>
      </template>
      
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value">{{ usageStats.totalCalls }}</div>
            <div class="stat-label">总调用次数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value">{{ usageStats.successRate }}%</div>
            <div class="stat-label">成功率</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value">{{ usageStats.avgResponseTime }}ms</div>
            <div class="stat-label">平均响应时间</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value">{{ usageStats.todayCalls }}</div>
            <div class="stat-label">今日调用</div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Connection,
  Link,
  Key,
  Check,
  Refresh,
  Document,
  CircleCheck,
  CircleClose
} from '@element-plus/icons-vue'
import { adminAPI } from '@/api/admin'

// 响应式数据
const formRef = ref(null)
const saving = ref(false)
const testing = ref(false)
const testResult = ref(null)

const configForm = reactive({
  apiUrl: '',
  apiKey: '',
  model: 'gpt-3.5-turbo',
  temperature: 0.7,
  maxTokens: 2000,
  timeout: 30,
  enabled: true,
  promptTemplate: ''
})

const configStatus = reactive({
  type: 'info',
  text: '未配置'
})

const usageStats = reactive({
  totalCalls: 0,
  successRate: 0,
  avgResponseTime: 0,
  todayCalls: 0
})

const formRules = {
  apiUrl: [
    { required: true, message: '请输入API地址', trigger: 'blur' },
    { type: 'url', message: '请输入有效的URL', trigger: 'blur' }
  ],
  apiKey: [
    { required: true, message: '请输入API Key', trigger: 'blur' }
  ],
  model: [
    { required: true, message: '请选择模型', trigger: 'change' }
  ],
  temperature: [
    { required: true, message: '请设置Temperature', trigger: 'blur' }
  ],
  maxTokens: [
    { required: true, message: '请设置Max Tokens', trigger: 'blur' }
  ]
}

// 方法
const loadConfig = async () => {
  try {
    const response = await adminAPI.getAIConfig()
    if (response.data) {
      Object.assign(configForm, response.data)
      updateConfigStatus()
    }
  } catch (error) {
    console.error('加载配置失败:', error)
  }
}

const loadUsageStats = async () => {
  try {
    const response = await adminAPI.getAIUsageStats()
    if (response.data) {
      Object.assign(usageStats, response.data)
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const saveConfig = async () => {
  try {
    await formRef.value.validate()
    saving.value = true
    
    await adminAPI.saveAIConfig(configForm)
    ElMessage.success('配置保存成功')
    updateConfigStatus()
  } catch (error) {
    if (error !== false) {
      ElMessage.error('保存配置失败')
    }
  } finally {
    saving.value = false
  }
}

const testConnection = async () => {
  try {
    await formRef.value.validate()
    testing.value = true
    testResult.value = null
    
    const startTime = Date.now()
    const response = await adminAPI.testAIConnection(configForm)
    const responseTime = Date.now() - startTime
    
    testResult.value = {
      success: true,
      message: '智能体API连接成功',
      responseTime,
      model: configForm.model
    }
    
    ElMessage.success('连接测试成功')
  } catch (error) {
    testResult.value = {
      success: false,
      message: '智能体API连接失败',
      error: error.message || '未知错误'
    }
    
    ElMessage.error('连接测试失败')
  } finally {
    testing.value = false
  }
}

const resetForm = () => {
  formRef.value.resetFields()
}

const loadDefaultTemplate = () => {
  configForm.promptTemplate = `请根据以下用户测评数据生成一份完整的职业规划报告：

测评模块：{subModuleName}

维度得分：
{dimensionScores}

请生成包含以下部分的报告：
1. 综合评价（200字左右）
2. 各维度分析（每个维度100字左右）
3. 职业建议（150字左右）
4. 发展路径（150字左右）

要求：
- 语言专业、客观
- 分析具体、有针对性
- 建议实用、可操作
- 使用HTML格式，包含适当的标题和段落标签`

  ElMessage.success('已加载默认模板')
}

const updateConfigStatus = () => {
  if (configForm.apiUrl && configForm.apiKey && configForm.enabled) {
    configStatus.type = 'success'
    configStatus.text = '已配置'
  } else if (configForm.apiUrl && configForm.apiKey && !configForm.enabled) {
    configStatus.type = 'warning'
    configStatus.text = '已禁用'
  } else {
    configStatus.type = 'info'
    configStatus.text = '未配置'
  }
}

// 生命周期
onMounted(() => {
  loadConfig()
  loadUsageStats()
})
</script>

<style scoped>
.ai-config-page {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.header-left h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #303133;
}

.page-subtitle {
  margin: 0;
  font-size: 14px;
  color: #909399;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.config-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.unit-text {
  margin-left: 8px;
  color: #606266;
}

.test-result-card {
  margin-bottom: 20px;
}

.test-result-content {
  padding: 20px;
}

.success-result,
.error-result {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.result-icon {
  font-size: 48px;
  flex-shrink: 0;
}

.result-icon.success {
  color: #67c23a;
}

.result-icon.error {
  color: #f56c6c;
}

.result-text {
  flex: 1;
}

.result-text h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  color: #303133;
}

.result-text p {
  margin: 0 0 16px 0;
  color: #606266;
}

.result-details {
  display: flex;
  gap: 24px;
}

.detail-item {
  display: flex;
  gap: 8px;
}

.detail-item .label {
  color: #909399;
}

.detail-item .value {
  color: #303133;
  font-weight: 500;
}

.error-details {
  margin-top: 16px;
}

.stats-card {
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: center;
  }
  
  .result-details {
    flex-direction: column;
    gap: 8px;
  }
}
</style>

<template>
  <el-dialog
    v-model="visible"
    title="模板预览"
    width="80%"
    top="5vh"
    @close="handleClose"
  >
    <div v-if="templateData" class="template-preview">
      <!-- 模板信息 -->
      <div class="template-info">
        <h2>{{ templateData.name }}</h2>
        <div class="template-meta">
          <el-tag :type="getTypeTagType(templateData.type)">
            {{ getTypeName(templateData.type) }}
          </el-tag>
          <span class="meta-item">版本: {{ templateData.version }}</span>
          <span class="meta-item">格式: {{ templateData.formats?.join(', ').toUpperCase() }}</span>
        </div>
      </div>
      
      <!-- 预览内容 -->
      <div class="preview-content">
        <div class="preview-header">
          <div class="logo-section" v-if="templateData.logo">
            <img :src="templateData.logo" alt="Logo" class="preview-logo" />
          </div>
          <div class="org-info">
            <h3 v-if="templateData.organizationName">{{ templateData.organizationName }}</h3>
            <p v-if="templateData.contactInfo">{{ templateData.contactInfo }}</p>
          </div>
        </div>
        
        <div class="report-title">
          <h1>{{ getTypeName(templateData.type) }}报告</h1>
          <div class="report-meta">
            <p>测评时间: 2024年1月16日</p>
            <p>报告生成时间: {{ formatTime(new Date()) }}</p>
          </div>
        </div>
        
        <div class="sections-preview">
          <div
            v-for="(section, index) in templateData.sections"
            :key="section.id"
            class="section-preview"
          >
            <h3 class="section-title">{{ section.title }}</h3>
            
            <!-- 文本内容预览 -->
            <div v-if="section.type === 'text'" class="text-preview">
              <div v-html="renderTextContent(section.content)"></div>
            </div>
            
            <!-- 图表预览 -->
            <div v-else-if="section.type === 'chart'" class="chart-preview">
              <div class="chart-placeholder">
                <el-icon><TrendCharts /></el-icon>
                <p>{{ section.chartType }} 图表</p>
                <p class="chart-desc">数据源: {{ getDataSourceName(section.dataSource) }}</p>
              </div>
            </div>
            
            <!-- 表格预览 -->
            <div v-else-if="section.type === 'table'" class="table-preview">
              <div class="table-placeholder">
                <el-icon><Grid /></el-icon>
                <p>{{ section.tableTitle || '数据表格' }}</p>
                <p class="table-desc">列: {{ section.columns || '待配置' }}</p>
              </div>
            </div>
            
            <!-- 图片预览 -->
            <div v-else-if="section.type === 'image'" class="image-preview">
              <img v-if="section.imageUrl" :src="section.imageUrl" class="preview-image" />
              <div v-else class="image-placeholder">
                <el-icon><Picture /></el-icon>
                <p>图片占位符</p>
              </div>
            </div>
          </div>
        </div>
        
        <div class="report-footer">
          <p>本报告由 {{ templateData.organizationName || 'AISN职业测评系统' }} 生成</p>
          <p>报告解释权归本机构所有</p>
        </div>
      </div>
    </div>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">关闭</el-button>
        <el-button type="primary" @click="generateSample">生成样本报告</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { TrendCharts, Grid, Picture } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

interface Props {
  modelValue: boolean
  templateData?: any
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const visible = ref(false)

watch(() => props.modelValue, (val) => {
  visible.value = val
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

const renderTextContent = (content: string) => {
  // 替换变量为示例数据
  return content
    .replace(/\{\{userName\}\}/g, '张三')
    .replace(/\{\{testType\}\}/g, 'MBTI职业性格')
    .replace(/\{\{testDate\}\}/g, '2024年1月16日')
    .replace(/\{\{score\}\}/g, '85')
    .replace(/\{\{dimensions\}\}/g, '外向型、直觉型、思考型、判断型')
    .replace(/\{\{recommendations\}\}/g, '建议从事管理、咨询、教育等职业')
    .replace(/\n/g, '<br>')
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

const getDataSourceName = (dataSource: string) => {
  const dataSourceNames = {
    dimensions: '维度分数',
    questions: '题目分数',
    categories: '分类统计'
  }
  return dataSourceNames[dataSource] || dataSource
}

const formatTime = (time: Date) => {
  return dayjs(time).format('YYYY年MM月DD日 HH:mm')
}

const generateSample = () => {
  ElMessage.info('生成样本报告功能开发中...')
}

const handleClose = () => {
  visible.value = false
}
</script>

<style scoped>
.template-preview {
  max-height: 80vh;
  overflow-y: auto;
}

.template-info {
  text-align: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.template-info h2 {
  margin: 0 0 16px 0;
  color: #303133;
}

.template-meta {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.meta-item {
  font-size: 14px;
  color: #606266;
}

.preview-content {
  background: white;
  padding: 40px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #409eff;
}

.preview-logo {
  max-height: 60px;
  max-width: 200px;
  object-fit: contain;
}

.org-info {
  text-align: right;
}

.org-info h3 {
  margin: 0 0 8px 0;
  color: #303133;
}

.org-info p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.report-title {
  text-align: center;
  margin-bottom: 40px;
}

.report-title h1 {
  margin: 0 0 16px 0;
  color: #303133;
  font-size: 28px;
}

.report-meta p {
  margin: 4px 0;
  color: #909399;
  font-size: 14px;
}

.section-preview {
  margin-bottom: 30px;
}

.section-title {
  margin: 0 0 16px 0;
  color: #303133;
  font-size: 18px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.text-preview {
  line-height: 1.8;
  color: #606266;
}

.chart-preview,
.table-preview {
  display: flex;
  justify-content: center;
  margin: 20px 0;
}

.chart-placeholder,
.table-placeholder,
.image-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 300px;
  height: 200px;
  background: #f8f9fa;
  border: 2px dashed #d3d3d3;
  border-radius: 8px;
  color: #909399;
}

.chart-placeholder .el-icon,
.table-placeholder .el-icon,
.image-placeholder .el-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.chart-desc,
.table-desc {
  font-size: 12px;
  margin-top: 4px;
}

.preview-image {
  max-width: 100%;
  height: auto;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.report-footer {
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
  text-align: center;
  color: #909399;
  font-size: 12px;
}

.report-footer p {
  margin: 4px 0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 768px) {
  .preview-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .org-info {
    text-align: left;
  }
  
  .template-meta {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
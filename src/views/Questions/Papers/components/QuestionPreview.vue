<template>
  <div class="question-preview">
    <div class="question-header">
      <div class="question-info">
        <el-tag :type="getTypeTagType(question.type)" size="small">
          {{ getTypeName(question.type) }}
        </el-tag>
        <span v-if="question.required" class="required-mark">*必答</span>
        <span v-if="question.score" class="score-mark">{{ question.score }}分</span>
      </div>
      <div class="question-actions">
        <el-button type="text" size="small" @click="editQuestion">
          <el-icon><Edit /></el-icon>
          编辑
        </el-button>
        <el-button type="text" size="small" @click="deleteQuestion">
          <el-icon><Delete /></el-icon>
          删除
        </el-button>
      </div>
    </div>

    <div class="question-content">
      <div v-if="question.description" class="question-description">
        {{ question.description }}
      </div>

      <!-- 单选题 -->
      <div v-if="question.type === 'single'" class="single-choice">
        <div class="options-list">
          <div 
            v-for="(option, optionIndex) in question.options" 
            :key="optionIndex"
            class="option-item"
          >
            <el-radio :label="option.value" disabled>
              {{ option.label }}
            </el-radio>
            <span v-if="option.score" class="option-score">{{ option.score }}分</span>
          </div>
        </div>
      </div>

      <!-- 多选题 -->
      <div v-else-if="question.type === 'multiple'" class="multiple-choice">
        <div class="options-list">
          <div 
            v-for="(option, optionIndex) in question.options" 
            :key="optionIndex"
            class="option-item"
          >
            <el-checkbox :label="option.value" disabled>
              {{ option.label }}
            </el-checkbox>
            <span v-if="option.score" class="option-score">{{ option.score }}分</span>
          </div>
        </div>
      </div>

      <!-- 量表题 -->
      <div v-else-if="question.type === 'scale'" class="scale-question">
        <div class="scale-info">
          <span>量表范围: 1 - {{ question.scaleMax || 5 }}</span>
        </div>
        <div class="scale-labels">
          <span class="min-label">{{ question.scaleLabels?.min || '最小值' }}</span>
          <span class="max-label">{{ question.scaleLabels?.max || '最大值' }}</span>
        </div>
        <el-slider
          :model-value="Math.ceil((question.scaleMax || 5) / 2)"
          :min="1"
          :max="question.scaleMax || 5"
          :step="1"
          show-stops
          disabled
          class="scale-slider"
        />
      </div>

      <!-- 文本题 -->
      <div v-else-if="question.type === 'text'" class="text-question">
        <el-input
          :model-value="question.placeholder || '请输入您的答案...'"
          type="textarea"
          :rows="question.rows || 4"
          disabled
          class="text-input"
        />
        <div class="text-limits">
          <span v-if="question.minLength">最少 {{ question.minLength }} 字</span>
          <span v-if="question.maxLength">最多 {{ question.maxLength }} 字</span>
        </div>
      </div>

      <!-- 排序题 -->
      <div v-else-if="question.type === 'sort'" class="sort-question">
        <div class="sort-instruction">
          请将以下选项按重要性排序（拖拽排序）
        </div>
        <div class="sort-items">
          <div 
            v-for="(item, itemIndex) in question.sortItems" 
            :key="itemIndex"
            class="sort-item"
          >
            <el-icon class="drag-handle"><Rank /></el-icon>
            <span class="item-text">{{ item.label }}</span>
            <span class="item-order">{{ itemIndex + 1 }}</span>
          </div>
        </div>
      </div>

      <!-- 评分题 -->
      <div v-else-if="question.type === 'rating'" class="rating-question">
        <div class="rating-items">
          <div 
            v-for="(item, itemIndex) in question.ratingItems" 
            :key="itemIndex"
            class="rating-item"
          >
            <div class="rating-label">{{ item.label }}</div>
            <el-rate
              :model-value="3"
              :max="question.ratingMax || 5"
              disabled
              show-score
              class="rating-stars"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 题目配置信息 -->
    <div class="question-config">
      <el-collapse>
        <el-collapse-item title="配置信息" name="config">
          <div class="config-grid">
            <div class="config-item">
              <label>题目ID:</label>
              <span>{{ question.id }}</span>
            </div>
            <div class="config-item">
              <label>题目类型:</label>
              <span>{{ getTypeName(question.type) }}</span>
            </div>
            <div class="config-item">
              <label>是否必答:</label>
              <span>{{ question.required ? '是' : '否' }}</span>
            </div>
            <div class="config-item">
              <label>题目分值:</label>
              <span>{{ question.score || '无' }}</span>
            </div>
            <div v-if="question.dimension" class="config-item">
              <label>所属维度:</label>
              <span>{{ question.dimension }}</span>
            </div>
            <div v-if="question.weight" class="config-item">
              <label>权重:</label>
              <span>{{ question.weight }}</span>
            </div>
            <div v-if="question.tags && question.tags.length > 0" class="config-item">
              <label>标签:</label>
              <div class="tags">
                <el-tag 
                  v-for="tag in question.tags" 
                  :key="tag" 
                  size="small"
                  class="tag-item"
                >
                  {{ tag }}
                </el-tag>
              </div>
            </div>
          </div>
        </el-collapse-item>
      </el-collapse>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Delete, Rank } from '@element-plus/icons-vue'

interface Props {
  question: any
  index: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  edit: [question: any]
  delete: [questionId: string]
}>()

// 方法
const getTypeName = (type: string) => {
  const typeNames = {
    single: '单选题',
    multiple: '多选题',
    scale: '量表题',
    text: '文本题',
    sort: '排序题',
    rating: '评分题'
  }
  return typeNames[type] || type
}

const getTypeTagType = (type: string) => {
  const tagTypes = {
    single: 'primary',
    multiple: 'success',
    scale: 'warning',
    text: 'info',
    sort: 'danger',
    rating: ''
  }
  return tagTypes[type] || 'info'
}

const editQuestion = () => {
  emit('edit', props.question)
}

const deleteQuestion = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要删除题目 "${props.question.title}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    emit('delete', props.question.id)
    ElMessage.success('题目删除成功')
  } catch {
    // 用户取消
  }
}
</script>

<style scoped>
.question-preview {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 16px;
  background: white;
}

.question-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f5f7fa;
}

.question-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.required-mark {
  color: #f56c6c;
  font-size: 12px;
  font-weight: 500;
}

.score-mark {
  color: #409eff;
  font-size: 12px;
  font-weight: 500;
}

.question-actions {
  display: flex;
  gap: 8px;
}

.question-content {
  margin-bottom: 16px;
}

.question-description {
  margin-bottom: 16px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.option-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background: #fafafa;
}

.option-score {
  color: #409eff;
  font-size: 12px;
  font-weight: 500;
}

.scale-question {
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background: #fafafa;
}

.scale-info {
  margin-bottom: 12px;
  font-size: 14px;
  color: #606266;
}

.scale-labels {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
  font-size: 12px;
  color: #909399;
}

.scale-slider {
  margin-bottom: 8px;
}

.text-question {
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background: #fafafa;
}

.text-input {
  margin-bottom: 8px;
}

.text-limits {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #909399;
}

.sort-question {
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background: #fafafa;
}

.sort-instruction {
  margin-bottom: 16px;
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.sort-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sort-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: white;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  cursor: move;
}

.drag-handle {
  color: #c0c4cc;
  cursor: grab;
}

.item-text {
  flex: 1;
  font-size: 14px;
  color: #303133;
}

.item-order {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #409eff;
  color: white;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 500;
}

.rating-question {
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background: #fafafa;
}

.rating-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.rating-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  background: white;
  border: 1px solid #ebeef5;
  border-radius: 6px;
}

.rating-label {
  font-size: 14px;
  color: #303133;
}

.question-config {
  margin-top: 16px;
  border-top: 1px solid #f5f7fa;
  padding-top: 16px;
}

.config-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.config-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.config-item label {
  font-size: 12px;
  color: #909399;
  min-width: 60px;
}

.config-item span {
  font-size: 12px;
  color: #606266;
}

.tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.tag-item {
  margin: 0;
}

/* 禁用状态样式 */
:deep(.el-radio.is-disabled .el-radio__label) {
  color: #606266;
}

:deep(.el-checkbox.is-disabled .el-checkbox__label) {
  color: #606266;
}

:deep(.el-slider.is-disabled .el-slider__runway) {
  background-color: #f5f7fa;
}

:deep(.el-input.is-disabled .el-input__inner) {
  background-color: #f5f7fa;
  color: #606266;
}

:deep(.el-rate.is-disabled .el-rate__item) {
  cursor: default;
}
</style>
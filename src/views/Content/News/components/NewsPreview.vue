<template>
  <el-dialog
    v-model="visible"
    title="新闻预览"
    width="800px"
    class="news-preview-dialog"
  >
    <div v-if="newsData" class="news-preview">
      <!-- 新闻头部 -->
      <div class="news-header">
        <h1 class="news-title">{{ newsData.title }}</h1>
        <div class="news-meta">
          <div class="meta-item">
            <el-icon><User /></el-icon>
            <span>{{ newsData.author }}</span>
          </div>
          <div class="meta-item">
            <el-icon><Calendar /></el-icon>
            <span>{{ formatTime(newsData.createdAt) }}</span>
          </div>
          <div class="meta-item">
            <el-icon><View /></el-icon>
            <span>{{ newsData.viewCount || 0 }} 次阅读</span>
          </div>
          <div class="meta-item">
            <el-tag :type="getCategoryTagType(newsData.category)" size="small">
              {{ getCategoryName(newsData.category) }}
            </el-tag>
          </div>
        </div>
      </div>
      
      <!-- 封面图片 -->
      <div v-if="newsData.coverImage" class="news-cover">
        <el-image
          :src="newsData.coverImage"
          fit="cover"
          class="cover-image"
        />
      </div>
      
      <!-- 摘要 -->
      <div v-if="newsData.summary" class="news-summary">
        <p>{{ newsData.summary }}</p>
      </div>
      
      <!-- 正文内容 -->
      <div class="news-content" v-html="newsData.content"></div>
      
      <!-- 标签 -->
      <div v-if="newsData.tags && newsData.tags.length > 0" class="news-tags">
        <span class="tags-label">标签：</span>
        <el-tag
          v-for="tag in newsData.tags"
          :key="tag"
          size="small"
          class="tag-item"
        >
          {{ tag }}
        </el-tag>
      </div>
      
      <!-- 小程序展示信息 -->
      <div class="miniprogram-info">
        <div class="info-item">
          <span class="info-label">小程序展示：</span>
          <el-tag :type="newsData.showInMiniProgram ? 'success' : 'info'" size="small">
            {{ newsData.showInMiniProgram ? '是' : '否' }}
          </el-tag>
        </div>
        <div class="info-item">
          <span class="info-label">推荐新闻：</span>
          <el-tag :type="newsData.isRecommended ? 'warning' : 'info'" size="small">
            {{ newsData.isRecommended ? '是' : '否' }}
          </el-tag>
        </div>
        <div class="info-item">
          <span class="info-label">发布状态：</span>
          <el-tag :type="getStatusTagType(newsData.status)" size="small">
            {{ getStatusName(newsData.status) }}
          </el-tag>
        </div>
      </div>
    </div>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visible = false">关闭</el-button>
        <el-button type="primary" @click="openInNewTab">
          <el-icon><Link /></el-icon>
          在新窗口打开
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { User, Calendar, View, Link } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

interface Props {
  modelValue: boolean
  newsData?: any
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 计算属性
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// 方法
const formatTime = (time: string) => {
  return dayjs(time).format('YYYY年MM月DD日 HH:mm')
}

const getCategoryName = (category: string) => {
  const categoryNames = {
    general: '通用',
    guidance: '专业指导',
    education: '升学资讯',
    career: '职业规划'
  }
  return categoryNames[category] || category
}

const getCategoryTagType = (category: string) => {
  const tagTypes = {
    general: 'info',
    guidance: 'success',
    education: 'warning',
    career: 'danger'
  }
  return tagTypes[category] || 'info'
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

const openInNewTab = () => {
  if (props.newsData) {
    // 这里可以打开新窗口显示新闻详情
    const url = `/news/${props.newsData._id}`
    window.open(url, '_blank')
  }
}
</script>

<style scoped>
.news-preview-dialog :deep(.el-dialog__body) {
  padding: 0;
}

.news-preview {
  padding: 20px;
  max-height: 70vh;
  overflow-y: auto;
}

.news-header {
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--aisn-border-light);
}

.news-title {
  font-size: 28px;
  font-weight: 600;
  color: var(--aisn-text-primary);
  line-height: 1.4;
  margin: 0 0 16px 0;
}

.news-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: var(--aisn-text-secondary);
}

.news-cover {
  margin-bottom: 20px;
}

.cover-image {
  width: 100%;
  max-height: 300px;
  border-radius: 8px;
}

.news-summary {
  margin-bottom: 20px;
  padding: 16px;
  background: var(--aisn-bg-secondary);
  border-radius: 8px;
  border-left: 4px solid var(--aisn-primary);
}

.news-summary p {
  margin: 0;
  font-size: 16px;
  line-height: 1.6;
  color: var(--aisn-text-secondary);
  font-style: italic;
}

.news-content {
  margin-bottom: 20px;
  font-size: 16px;
  line-height: 1.8;
  color: var(--aisn-text-primary);
}

.news-content :deep(h1),
.news-content :deep(h2),
.news-content :deep(h3),
.news-content :deep(h4),
.news-content :deep(h5),
.news-content :deep(h6) {
  margin: 20px 0 12px 0;
  font-weight: 600;
}

.news-content :deep(p) {
  margin: 12px 0;
  text-align: justify;
}

.news-content :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 4px;
  margin: 12px 0;
}

.news-content :deep(blockquote) {
  margin: 16px 0;
  padding: 12px 16px;
  background: var(--aisn-bg-secondary);
  border-left: 4px solid var(--aisn-primary);
  border-radius: 4px;
}

.news-content :deep(ul),
.news-content :deep(ol) {
  margin: 12px 0;
  padding-left: 24px;
}

.news-content :deep(li) {
  margin: 4px 0;
}

.news-tags {
  margin-bottom: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--aisn-border-light);
}

.tags-label {
  font-size: 14px;
  color: var(--aisn-text-secondary);
  margin-right: 8px;
}

.tag-item {
  margin-right: 8px;
  margin-bottom: 4px;
}

.miniprogram-info {
  padding: 16px;
  background: var(--aisn-bg-secondary);
  border-radius: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.info-label {
  font-size: 14px;
  color: var(--aisn-text-secondary);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .news-title {
    font-size: 24px;
  }
  
  .news-meta {
    gap: 12px;
  }
  
  .miniprogram-info {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
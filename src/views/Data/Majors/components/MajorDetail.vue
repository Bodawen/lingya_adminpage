<template>
  <el-drawer
    v-model="visible"
    title="专业详情"
    size="60%"
    @close="handleClose"
  >
    <div v-if="majorDetail" class="major-detail">
      <!-- 基本信息 -->
      <el-card class="info-card">
        <template #header>
          <span>基本信息</span>
        </template>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="专业代码">
            {{ majorDetail.code }}
          </el-descriptions-item>
          <el-descriptions-item label="专业名称">
            {{ majorDetail.name }}
          </el-descriptions-item>
          <el-descriptions-item label="专业类别">
            <el-tag :type="getCategoryTagType(majorDetail.category)">
              {{ getCategoryName(majorDetail.category) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="学历层次">
            <el-tag :type="getLevelTagType(majorDetail.level)">
              {{ getLevelName(majorDetail.level) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="学制年限">
            {{ majorDetail.duration }}年
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="majorDetail.status === 'active' ? 'success' : 'danger'">
              {{ majorDetail.status === 'active' ? '启用' : '禁用' }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="description-section">
          <h4>专业描述</h4>
          <p>{{ majorDetail.description }}</p>
        </div>
      </el-card>

      <!-- 就业数据 -->
      <el-card class="employment-card">
        <template #header>
          <span>就业数据</span>
        </template>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="data-item">
              <div class="data-value">{{ majorDetail.employmentRate }}%</div>
              <div class="data-label">就业率</div>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="data-item">
              <div class="data-value">¥{{ majorDetail.avgSalary }}</div>
              <div class="data-label">平均薪资</div>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 课程信息 -->
      <el-card class="courses-card" v-if="majorDetail.courses && majorDetail.courses.length">
        <template #header>
          <span>主要课程</span>
        </template>
        <div class="courses-list">
          <el-tag
            v-for="course in majorDetail.courses"
            :key="course"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ course }}
          </el-tag>
        </div>
      </el-card>

      <!-- 就业方向 -->
      <el-card class="directions-card" v-if="majorDetail.careerDirections && majorDetail.careerDirections.length">
        <template #header>
          <span>就业方向</span>
        </template>
        <div class="directions-list">
          <el-tag
            v-for="direction in majorDetail.careerDirections"
            :key="direction"
            type="success"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ direction }}
          </el-tag>
        </div>
      </el-card>

      <!-- 相关院校 -->
      <el-card class="universities-card" v-if="majorDetail.relatedUniversities && majorDetail.relatedUniversities.length">
        <template #header>
          <span>相关院校</span>
        </template>
        <div class="universities-list">
          <el-tag
            v-for="university in majorDetail.relatedUniversities"
            :key="university"
            type="warning"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ university }}
          </el-tag>
        </div>
      </el-card>

      <!-- 专业特色 -->
      <el-card class="features-card">
        <template #header>
          <span>专业特色</span>
        </template>
        <el-row :gutter="20">
          <el-col :span="8">
            <div class="feature-item">
              <el-icon class="feature-icon" :class="{ active: majorDetail.isRecommended }">
                <Star />
              </el-icon>
              <span>推荐专业</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="feature-item">
              <el-icon class="feature-icon" :class="{ active: majorDetail.isHot }">
                <Hot />
              </el-icon>
              <span>热门专业</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="feature-item">
              <el-icon class="feature-icon" :class="{ active: majorDetail.isNew }">
                <Lightning />
              </el-icon>
              <span>新兴专业</span>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 专业要求 -->
      <el-card class="requirements-card" v-if="majorDetail.requirements">
        <template #header>
          <span>专业要求</span>
        </template>
        <p>{{ majorDetail.requirements }}</p>
      </el-card>

      <!-- 发展前景 -->
      <el-card class="prospects-card" v-if="majorDetail.prospects">
        <template #header>
          <span>发展前景</span>
        </template>
        <p>{{ majorDetail.prospects }}</p>
      </el-card>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">关闭</el-button>
        <el-button type="primary" @click="editMajor">编辑专业</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Star, Lightning } from '@element-plus/icons-vue'
import { majorApi } from '@/api/cloud'

interface Props {
  modelValue: boolean
  majorId?: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const visible = ref(false)
const majorDetail = ref<any>(null)

watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val && props.majorId) {
    loadMajorDetail()
  }
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

const loadMajorDetail = async () => {
  if (!props.majorId) return
  try {
    const res = await majorApi.getMajorDetail(props.majorId)
    majorDetail.value = res.data || null
  } catch (error) {
    ElMessage.error('获取专业详情失败')
  }
}

const editMajor = () => {
  ElMessage.info('编辑专业功能开发中...')
}

const handleClose = () => {
  visible.value = false
}

const getCategoryName = (category: string) => {
  const categoryNames = {
    engineering: '工学',
    science: '理学',
    literature: '文学',
    economics: '经济学',
    management: '管理学',
    medicine: '医学',
    arts: '艺术学',
    law: '法学'
  }
  return categoryNames[category] || category
}

const getCategoryTagType = (category: string) => {
  const tagTypes = {
    engineering: 'primary',
    science: 'success',
    literature: 'warning',
    economics: 'info',
    management: 'danger',
    medicine: '',
    arts: 'success',
    law: 'warning'
  }
  return tagTypes[category] || 'info'
}

const getLevelName = (level: string) => {
  const levelNames = {
    undergraduate: '本科',
    master: '硕士',
    doctor: '博士'
  }
  return levelNames[level] || level
}

const getLevelTagType = (level: string) => {
  const tagTypes = {
    undergraduate: 'primary',
    master: 'success',
    doctor: 'warning'
  }
  return tagTypes[level] || 'info'
}
</script>

<style scoped>
.major-detail {
  padding: 0 20px;
}

.info-card,
.employment-card,
.courses-card,
.directions-card,
.universities-card,
.features-card,
.requirements-card,
.prospects-card {
  margin-bottom: 20px;
}

.description-section {
  margin-top: 20px;
}

.description-section h4 {
  margin: 0 0 12px 0;
  color: #303133;
}

.description-section p {
  color: #606266;
  line-height: 1.6;
  margin: 0;
}

.data-item {
  text-align: center;
  padding: 20px 0;
}

.data-value {
  font-size: 28px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 8px;
}

.data-label {
  font-size: 14px;
  color: #909399;
}

.courses-list,
.directions-list,
.universities-list {
  line-height: 2;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  border-radius: 6px;
  background: #f8f9fa;
}

.feature-icon {
  font-size: 20px;
  color: #c0c4cc;
}

.feature-icon.active {
  color: #409eff;
}

.requirements-card p,
.prospects-card p {
  color: #606266;
  line-height: 1.6;
  margin: 0;
}

.drawer-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .feature-item {
    justify-content: center;
    margin-bottom: 12px;
  }
}
</style>

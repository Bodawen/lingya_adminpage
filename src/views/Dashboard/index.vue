<template>
  <div class="dashboard">
    <div class="page-header">
      <h1>AISN管理员系统</h1>
      <p>微信小程序管理后台</p>
    </div>
    
    <!-- 微信环境检测 -->
    <WechatEnvironment />
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ metrics.totalUsers.toLocaleString() }}</div>
            <div class="stat-label">总用户数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ metrics.totalRevenue.toLocaleString() }}</div>
            <div class="stat-label">总收入</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ metrics.totalOrders.toLocaleString() }}</div>
            <div class="stat-label">总订单数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ metrics.conversionRate }}%</div>
            <div class="stat-label">转化率</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 快捷操作 -->
    <el-card class="quick-actions">
      <template #header>
        <span>快捷操作</span>
      </template>
      <div class="actions-grid">
        <el-button type="primary" @click="$router.push('/content/news')">
          发布新闻
        </el-button>
        <el-button type="success" @click="$router.push('/questions/papers')">
          创建问卷
        </el-button>
        <el-button type="warning" @click="$router.push('/users')">
          用户管理
        </el-button>
        <el-button type="info" @click="$router.push('/analytics')">
          数据分析
        </el-button>
        <el-button type="danger" @click="$router.push('/system/wechat-sync')">
          小程序同步
        </el-button>
      </div>
    </el-card>
    
    <!-- 最近活动 -->
    <el-card class="recent-activities">
      <template #header>
        <span>最近活动</span>
      </template>
      <div class="activity-list">
        <div v-for="activity in recentActivities" :key="activity.id" class="activity-item">
          <div class="activity-content">
            <div class="activity-title">{{ activity.title }}</div>
            <div class="activity-time">{{ formatTime(activity.time) }}</div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  User,
  Money,
  ShoppingCart,
  TrendCharts,
  ArrowUp,
  DataAnalysis,
  Document,
  EditPen
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { userApi, orderApi, questionApi, reportApi } from '@/api/cloud'

// 响应式数据
const metrics = ref({
  totalUsers: 0,
  userGrowth: 0,
  totalRevenue: 0,
  revenueGrowth: 0,
  totalOrders: 0,
  orderGrowth: 0,
  conversionRate: 0,
  conversionGrowth: 0
})

const recentActivities = ref<any[]>([])

// 方法
const loadDashboardData = async () => {
  try {
    // 从云函数获取真实数据
    const [userStats, orderStats, questionStats, reportStats] = await Promise.all([
      userApi.getUsers({ page: 1, pageSize: 1 }),
      orderApi.getOrders({ page: 1, pageSize: 1 }),
      questionApi.getPapers({ page: 1, pageSize: 1 }),
      reportApi.getComprehensiveReports({ page: 1, pageSize: 1 })
    ])
    
    // 更新指标
    metrics.value = {
      totalUsers: userStats.data?.total || 0,
      userGrowth: 0,
      totalRevenue: (orderStats.data?.total || 0) * 50,
      revenueGrowth: 0,
      totalOrders: orderStats.data?.total || 0,
      orderGrowth: 0,
      conversionRate: userStats.data?.total > 0 ? Number(((orderStats.data?.total || 0) / userStats.data?.total * 100).toFixed(1)) : 0,
      conversionGrowth: 0
    }
    
    // 更新最近活动（简化版）
    recentActivities.value = [
      {
        id: 1,
        title: `系统共有 ${userStats.data?.total || 0} 位用户`,
        time: new Date(),
        icon: 'User'
      },
      {
        id: 2,
        title: `已生成 ${reportStats.data?.total || 0} 份报告`,
        time: new Date(),
        icon: 'Document'
      }
    ]
  } catch (error) {
    console.error('加载仪表板数据失败:', error)
  }
}

const formatTime = (time: Date) => {
  return dayjs(time).format('MM-DD HH:mm')
}

// 生命周期
onMounted(() => {
  loadDashboardData()
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #303133;
}

.page-header p {
  margin: 0;
  font-size: 14px;
  color: #909399;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
  padding: 20px;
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

.quick-actions {
  margin-bottom: 20px;
}

.actions-grid {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.recent-activities {
  margin-bottom: 20px;
}

.activity-list {
  max-height: 300px;
  overflow-y: auto;
}

.activity-item {
  padding: 12px 0;
  border-bottom: 1px solid #ebeef5;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-content {
  flex: 1;
}

.activity-title {
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
}

.activity-time {
  font-size: 12px;
  color: #909399;
}
</style>
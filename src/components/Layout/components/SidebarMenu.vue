<template>
  <div class="sidebar-menu">
    <!-- 调试信息 -->
    <div v-if="false" class="debug-info">
      <p>Menu items: {{ menuRoutes.length }}</p>
      <p>Current route: {{ route.path }}</p>
    </div>
    
    <el-menu
      :default-active="activeMenu"
      :collapse="collapsed"
      :unique-opened="false"
      mode="vertical"
      class="menu"
    >
      <!-- 仪表板 -->
      <el-menu-item index="/dashboard" @click="handleMenuClick('/dashboard')">
        <el-icon><DataBoard /></el-icon>
        <template #title>仪表板</template>
      </el-menu-item>
      
      <!-- 用户管理 -->
      <el-sub-menu index="users">
        <template #title>
          <el-icon><User /></el-icon>
          <span>用户管理</span>
        </template>
        <el-menu-item index="/users" @click="handleMenuClick('/users')">
          <template #title>用户列表</template>
        </el-menu-item>
        <el-menu-item index="/users/distributors" @click="handleMenuClick('/users/distributors')">
          <template #title>分销商管理</template>
        </el-menu-item>
        <el-menu-item index="/users/records" @click="handleMenuClick('/users/records')">
          <template #title>测评记录</template>
        </el-menu-item>
      </el-sub-menu>
      
      <!-- 测评管理 -->
      <el-sub-menu index="questions">
        <template #title>
          <el-icon><Document /></el-icon>
          <span>测评管理</span>
        </template>
        <el-menu-item index="/questions/papers" @click="handleMenuClick('/questions/papers')">
          <template #title>测评问卷</template>
        </el-menu-item>
        <el-menu-item index="/questions/dimensions" @click="handleMenuClick('/questions/dimensions')">
          <template #title>维度管理</template>
        </el-menu-item>
      </el-sub-menu>
      
      <!-- 数据管理 -->
      <el-sub-menu index="data">
        <template #title>
          <el-icon><DataAnalysis /></el-icon>
          <span>数据管理</span>
        </template>
        <el-menu-item index="/data/majors" @click="handleMenuClick('/data/majors')">
          <template #title>专业数据</template>
        </el-menu-item>
      </el-sub-menu>
      
      <!-- 报告管理 -->
      <el-sub-menu index="reports">
        <template #title>
          <el-icon><Printer /></el-icon>
          <span>报告管理</span>
        </template>
        <el-menu-item index="/reports/templates" @click="handleMenuClick('/reports/templates')">
          <template #title>报告模板</template>
        </el-menu-item>
      </el-sub-menu>
      
      <!-- 内容管理 -->
      <el-sub-menu index="content">
        <template #title>
          <el-icon><EditPen /></el-icon>
          <span>内容管理</span>
        </template>
        <el-menu-item index="/content/news" @click="handleMenuClick('/content/news')">
          <template #title>新闻管理</template>
        </el-menu-item>
        <el-menu-item index="/content/media" @click="handleMenuClick('/content/media')">
          <template #title>媒体管理</template>
        </el-menu-item>
        <el-menu-item index="/content/experts" @click="handleMenuClick('/content/experts')">
          <template #title>专家团队</template>
        </el-menu-item>
        <el-menu-item index="/content/banners" @click="handleMenuClick('/content/banners')">
          <template #title>轮播图管理</template>
        </el-menu-item>
      </el-sub-menu>
      
      <!-- 数据分析 -->
      <el-sub-menu index="analytics">
        <template #title>
          <el-icon><TrendCharts /></el-icon>
          <span>数据分析</span>
        </template>
        <el-menu-item index="/analytics" @click="handleMenuClick('/analytics')">
          <template #title>数据概览</template>
        </el-menu-item>
        <el-menu-item index="/analytics/users" @click="handleMenuClick('/analytics/users')">
          <template #title>用户分析</template>
        </el-menu-item>
        <el-menu-item index="/analytics/tests" @click="handleMenuClick('/analytics/tests')">
          <template #title>测评分析</template>
        </el-menu-item>
        <el-menu-item index="/analytics/revenue" @click="handleMenuClick('/analytics/revenue')">
          <template #title>收入分析</template>
        </el-menu-item>
      </el-sub-menu>
      
      <!-- 财务管理 -->
      <el-sub-menu index="finance">
        <template #title>
          <el-icon><ShoppingCart /></el-icon>
          <span>财务管理</span>
        </template>
        <el-menu-item index="/finance/orders" @click="handleMenuClick('/finance/orders')">
          <template #title>订单管理</template>
        </el-menu-item>
      </el-sub-menu>
      
      <!-- 系统管理 -->
      <el-sub-menu index="system">
        <template #title>
          <el-icon><Setting /></el-icon>
          <span>系统管理</span>
        </template>
        <el-menu-item index="/system/settings" @click="handleMenuClick('/system/settings')">
          <template #title>系统设置</template>
        </el-menu-item>
        <el-menu-item index="/system/wechat-sync" @click="handleMenuClick('/system/wechat-sync')">
          <template #title>小程序同步</template>
        </el-menu-item>
        <el-menu-item index="/system/admins" @click="handleMenuClick('/system/admins')">
          <template #title>管理员管理</template>
        </el-menu-item>
        <el-menu-item index="/system/roles" @click="handleMenuClick('/system/roles')">
          <template #title>角色管理</template>
        </el-menu-item>
      </el-sub-menu>
    </el-menu>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  User,
  Document,
  EditPen,
  ShoppingCart,
  TrendCharts,
  Setting,
  DataBoard,
  DataAnalysis,
  Printer
} from '@element-plus/icons-vue'

interface Props {
  collapsed: boolean
}

defineProps<Props>()

const route = useRoute()
const router = useRouter()

// 计算属性
const activeMenu = computed(() => {
  return route.path
})

// 根据当前路由计算应该展开的菜单
const defaultOpeneds = computed(() => {
  const path = route.path
  const openeds = []
  
  if (path.startsWith('/users')) {
    openeds.push('users')
  }
  if (path.startsWith('/questions')) {
    openeds.push('questions')
  }
  if (path.startsWith('/data')) {
    openeds.push('data')
  }
  if (path.startsWith('/reports')) {
    openeds.push('reports')
  }
  if (path.startsWith('/content')) {
    openeds.push('content')
  }
  if (path.startsWith('/analytics')) {
    openeds.push('analytics')
  }
  if (path.startsWith('/finance')) {
    openeds.push('finance')
  }
  if (path.startsWith('/system')) {
    openeds.push('system')
  }
  
  return openeds
})

// 方法
const handleMenuClick = (path: string) => {
  console.log('Menu clicked:', path)
  router.push(path)
}
</script>

<style scoped>
.sidebar-menu {
  height: 100%;
  overflow-y: auto;
}

.menu {
  border: none;
  background: transparent;
}

.menu :deep(.el-menu-item),
.menu :deep(.el-sub-menu__title) {
  height: 50px;
  line-height: 50px;
  border-radius: 8px;
  margin: 4px 8px;
  transition: all 0.3s ease;
}

.menu :deep(.el-menu-item:hover),
.menu :deep(.el-sub-menu__title:hover) {
  background-color: rgba(255, 107, 53, 0.1);
  color: var(--aisn-primary);
}

.menu :deep(.el-menu-item.is-active) {
  background-color: var(--aisn-primary);
  color: white;
  border-radius: 8px;
}

.menu :deep(.el-menu-item.is-active::before) {
  display: none !important;
  content: none !important;
  width: 0 !important;
  height: 0 !important;
}

.menu :deep(.el-menu-item::before) {
  display: none !important;
  content: none !important;
  width: 0 !important;
  height: 0 !important;
}

/* 强制移除Element Plus默认的活动状态边框和橙色长条 */
.menu :deep(.el-menu-item.is-active) {
  background-color: var(--aisn-primary) !important;
  color: white !important;
  border-radius: 8px !important;
  border-left: none !important;
  border-right: none !important;
  border-top: none !important;
  border-bottom: none !important;
  position: relative !important;
}

.menu :deep(.el-menu-item.is-active::after) {
  display: none !important;
  content: none !important;
}

/* 移除所有可能的边框和伪元素 */
.menu :deep(.el-menu-item) {
  border: none !important;
  position: relative !important;
}

.menu :deep(.el-menu-item::after),
.menu :deep(.el-menu-item::before) {
  display: none !important;
  content: none !important;
  width: 0 !important;
  height: 0 !important;
}

.menu :deep(.el-sub-menu .el-menu-item) {
  margin: 2px 16px;
  height: 40px;
  line-height: 40px;
}

.menu :deep(.el-sub-menu .el-menu-item.is-active) {
  background-color: rgba(255, 107, 53, 0.2);
  color: var(--aisn-primary);
}

/* 子菜单样式 */
.menu :deep(.el-sub-menu) {
  background: transparent;
}

.menu :deep(.el-sub-menu__title) {
  background: transparent !important;
}

.menu :deep(.el-menu) {
  background: transparent;
}

/* 收起状态样式 */
.menu.el-menu--collapse {
  width: 64px;
}

.menu.el-menu--collapse :deep(.el-menu-item),
.menu.el-menu--collapse :deep(.el-sub-menu__title) {
  margin: 4px;
  text-align: center;
}

/* 确保子菜单在收起状态下隐藏 */
.menu.el-menu--collapse :deep(.el-sub-menu .el-menu) {
  display: none;
}
</style>
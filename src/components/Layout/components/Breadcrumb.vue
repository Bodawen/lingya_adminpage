<template>
  <div class="breadcrumb-container">
    <el-breadcrumb separator="/" class="breadcrumb">
      <transition-group name="breadcrumb" tag="div">
        <el-breadcrumb-item
          v-for="(item, index) in breadcrumbList"
          :key="item.path"
          :to="index === breadcrumbList.length - 1 ? undefined : item.path"
          :class="{ 'is-active': index === breadcrumbList.length - 1 }"
        >
          <el-icon v-if="item.icon" class="breadcrumb-icon">
            <component :is="getIcon(item.icon)" />
          </el-icon>
          {{ item.title }}
        </el-breadcrumb-item>
      </transition-group>
    </el-breadcrumb>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  House,
  User,
  Document,
  EditPen,
  ShoppingCart,
  TrendCharts,
  Setting,
  DataBoard,
  DataAnalysis
} from '@element-plus/icons-vue'

const route = useRoute()

// 图标映射
const iconMap = {
  House,
  User,
  Document,
  EditPen,
  ShoppingCart,
  TrendCharts,
  Setting,
  DataBoard,
  DataAnalysis
}

// 计算属性
const breadcrumbList = computed(() => {
  const matched = route.matched.filter(item => item.meta?.title)
  
  // 添加首页
  const breadcrumbs = [
    {
      path: '/dashboard',
      title: '首页',
      icon: 'House'
    }
  ]
  
  // 添加匹配的路由
  matched.forEach(item => {
    if (item.path !== '/' && item.path !== '/dashboard') {
      breadcrumbs.push({
        path: item.path,
        title: item.meta?.title as string,
        icon: item.meta?.icon as string
      })
    }
  })
  
  return breadcrumbs
})

// 方法
const getIcon = (iconName?: string) => {
  if (!iconName) return House
  return iconMap[iconName as keyof typeof iconMap] || House
}
</script>

<style scoped>
.breadcrumb-container {
  display: flex;
  align-items: center;
  height: 100%;
}

.breadcrumb {
  font-size: 14px;
}

.breadcrumb :deep(.el-breadcrumb__item) {
  display: inline-flex;
  align-items: center;
}

.breadcrumb :deep(.el-breadcrumb__inner) {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--aisn-text-secondary);
  transition: color 0.3s ease;
}

.breadcrumb :deep(.el-breadcrumb__inner:hover) {
  color: var(--aisn-primary);
}

.breadcrumb :deep(.el-breadcrumb__item.is-active .el-breadcrumb__inner) {
  color: var(--aisn-text-primary);
  font-weight: 500;
}

.breadcrumb-icon {
  font-size: 14px;
}

/* 面包屑动画 */
.breadcrumb-enter-active,
.breadcrumb-leave-active {
  transition: all 0.3s ease;
}

.breadcrumb-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.breadcrumb-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .breadcrumb {
    display: none;
  }
}
</style>
import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { setupRouterGuards } from './guards'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login/index.vue'),
    meta: {
      title: '登录',
      requiresAuth: false,
    },
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/Error/403.vue'),
    meta: {
      title: '权限不足',
      requiresAuth: false
    }
  },
  {
    path: '/',
    name: 'Layout',
    component: () => import('@/components/Layout/index.vue'),
    redirect: '/dashboard',
    meta: {
      requiresAuth: true,
    },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import(/* webpackChunkName: "dashboard" */ '@/views/Dashboard/index.vue'),
        meta: {
          title: '仪表板',
          icon: 'DataBoard',
        },
      },
      {
        path: 'content/news',
        name: 'News',
        component: () => import(/* webpackChunkName: "content" */ '@/views/Content/News/index.vue'),
        meta: {
          title: '新闻管理',
          icon: 'Document',
        },
      },
      {
        path: 'content/media',
        name: 'Media',
        component: () => import(/* webpackChunkName: "content" */ '@/views/Content/Media/index.vue'),
        meta: {
          title: '媒体管理',
          icon: 'Picture',
        },
      },
      {
        path: 'content/experts',
        name: 'Experts',
        component: () => import(/* webpackChunkName: "content" */ '@/views/Content/Experts/index.vue'),
        meta: {
          title: '专家团队',
          icon: 'User',
        },
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/Users/index.vue'),
        meta: {
          title: '用户列表',
          icon: 'User',
        },
      },
      {
        path: 'users/distributors',
        name: 'UsersDistributors',
        component: () => import('@/views/Users/components/DistributorManagement.vue'),
        meta: {
          title: '分销商管理',
          icon: 'User',
        },
      },
      {
        path: 'users/records',
        name: 'UsersRecords',
        component: () => import('@/views/Users/components/TestRecords.vue'),
        meta: {
          title: '测评记录',
          icon: 'Document',
        },
      },
      {
        path: 'analytics',
        name: 'Analytics',
        component: () => import('@/views/Analytics/index.vue'),
        meta: {
          title: '数据概览',
          icon: 'TrendCharts',
        },
      },
      {
        path: 'analytics/users',
        name: 'AnalyticsUsers',
        component: () => import('@/views/Analytics/components/UserAnalysis.vue'),
        meta: {
          title: '用户分析',
          icon: 'User',
        },
      },
      {
        path: 'analytics/tests',
        name: 'AnalyticsTests',
        component: () => import('@/views/Analytics/components/TestAnalysis.vue'),
        meta: {
          title: '测评分析',
          icon: 'Document',
        },
      },
      {
        path: 'analytics/revenue',
        name: 'AnalyticsRevenue',
        component: () => import('@/views/Analytics/components/RevenueAnalysis.vue'),
        meta: {
          title: '收入分析',
          icon: 'ShoppingCart',
        },
      },
      {
        path: 'questions/papers',
        name: 'QuestionPapers',
        component: () => import('@/views/Questions/Papers/index.vue'),
        meta: {
          title: '测评问卷',
          icon: 'Document',
        },
      },
      {
        path: 'questions/dimensions',
        name: 'QuestionDimensions',
        component: () => import('@/views/Questions/Dimensions/index.vue'),
        meta: {
          title: '维度管理',
          icon: 'List',
        },
      },
      {
        path: 'data/majors',
        name: 'DataMajors',
        component: () => import('@/views/Data/Majors/index.vue'),
        meta: {
          title: '专业数据管理',
          icon: 'School',
        },
      },
      {
        path: 'reports/templates',
        name: 'ReportTemplates',
        component: () => import('@/views/Reports/Templates/index.vue'),
        meta: {
          title: '报告模板管理',
          icon: 'Document',
        },
      },
      {
        path: 'system/wechat-sync',
        name: 'WechatSync',
        component: () => import('@/views/System/WechatSync/index.vue'),
        meta: {
          title: '微信小程序同步',
          icon: 'Connection',
        },
      },
      {
        path: 'system/settings',
        name: 'SystemSettings',
        component: () => import('@/views/System/Settings/index.vue'),
        meta: {
          title: '系统设置',
          icon: 'Setting',
        },
      },
      {
        path: 'finance/orders',
        name: 'FinanceOrders',
        component: () => import('@/views/Finance/Orders/index.vue'),
        meta: {
          title: '订单管理',
          icon: 'ShoppingCart',
        },
      },
      {
        path: 'system/admins',
        name: 'SystemAdmins',
        component: () => import('@/views/System/Admins/index.vue'),
        meta: {
          title: '管理员管理',
          icon: 'User',
        },
      },
      {
        path: 'system/roles',
        name: 'SystemRoles',
        component: () => import('@/views/System/Roles/index.vue'),
        meta: {
          title: '角色管理',
          icon: 'Setting',
        },
      },
      {
        path: 'system/activation-codes',
        name: 'ActivationCodes',
        component: () => import('@/views/System/ActivationCodes/index.vue'),
        meta: {
          title: '激活码管理',
          icon: 'Tickets',
        },
      },
      {
        path: 'system/ai-config',
        name: 'AIConfig',
        component: () => import('@/views/System/AIConfig/index.vue'),
        meta: {
          title: 'AI配置',
          icon: 'Connection',
        },
      },
      {
        path: 'system/logs',
        name: 'SystemLogs',
        component: () => import('@/views/System/Logs/index.vue'),
        meta: {
          title: '操作日志',
          icon: 'Document',
        },
      },
      {
        path: 'content/banners',
        name: 'ContentBanners',
        component: () => import('@/views/Content/Banners/index.vue'),
        meta: {
          title: '轮播图管理',
          icon: 'Picture',
        },
      },
      {
        path: 'reports/comprehensive',
        name: 'ComprehensiveReports',
        component: () => import('@/views/Reports/ComprehensiveReports/index.vue'),
        meta: {
          title: '综合报告管理',
          icon: 'Document',
        },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/Error/404.vue'),
    meta: {
      title: '页面不存在',
      requiresAuth: false
    }
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// 设置路由守卫
setupRouterGuards(router)

export default router
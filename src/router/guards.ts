import type { Router } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'

// 设置路由守卫
export function setupRouterGuards(router: Router) {
  // 全局前置守卫
  router.beforeEach(async (to, from, next) => {
    const authStore = useAuthStore()
    
    // 检查是否需要认证
    if (to.meta.requiresAuth !== false) {
      // 如果没有token，跳转到登录页
      if (!authStore.token) {
        if (to.path !== '/login') {
          next('/login')
          return
        }
      } else {
        // 有token但没有用户信息，尝试获取用户信息
        if (!authStore.adminInfo) {
          try {
            await authStore.checkAuthStatus()
            if (!authStore.adminInfo) {
              next('/login')
              return
            }
          } catch (error) {
            next('/login')
            return
          }
        }
        
        // 检查权限
        if (to.meta.permissions && Array.isArray(to.meta.permissions)) {
          const hasPermission = authStore.hasAnyPermission(to.meta.permissions as string[])
          if (!hasPermission) {
            ElMessage.error('您没有访问该页面的权限')
            next('/403')
            return
          }
        }
        
        // 检查角色
        if (to.meta.roles && Array.isArray(to.meta.roles)) {
          const hasRole = (to.meta.roles as string[]).includes(authStore.adminInfo.role)
          if (!hasRole) {
            ElMessage.error('您的角色无法访问该页面')
            next('/403')
            return
          }
        }
        
        // 如果已登录且访问登录页，跳转到首页
        if (to.path === '/login') {
          next('/dashboard')
          return
        }
      }
    }
    
    next()
  })
  
  // 全局后置守卫
  router.afterEach((to) => {
    // 设置页面标题
    if (to.meta.title) {
      document.title = `${to.meta.title} - AISN管理后台`
    } else {
      document.title = 'AISN管理后台'
    }
  })
}

// 权限检查工具函数
export function checkPermission(permission: string | string[]): boolean {
  const authStore = useAuthStore()
  
  if (typeof permission === 'string') {
    return authStore.hasPermission(permission)
  } else {
    return authStore.hasAnyPermission(permission)
  }
}

// 角色检查工具函数
export function checkRole(role: string | string[]): boolean {
  const authStore = useAuthStore()
  
  if (typeof role === 'string') {
    return authStore.hasRole(role)
  } else {
    return role.includes(authStore.adminInfo?.role || '')
  }
}

// 路由元信息类型扩展
declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    requiresAuth?: boolean
    permissions?: string[]
    roles?: string[]
    icon?: string
    hidden?: boolean
    keepAlive?: boolean
  }
}
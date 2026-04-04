import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Cookies from 'js-cookie'
import { authApi } from '@/api/cloud'
import type { AdminInfo, LoginCredentials, LoginResponse } from '@/types/auth'

export const useAuthStore = defineStore('auth', () => {
  // 状态
  const token = ref<string>(Cookies.get('admin_token') || '')
  const adminInfo = ref<AdminInfo | null>(null)
  const loading = ref(false)

  // 计算属性
  const isAuthenticated = computed(() => !!token.value && !!adminInfo.value)

  // 登录
  const login = async (credentials: LoginCredentials): Promise<LoginResponse> => {
    loading.value = true
    try {
      const result = await authApi.login(credentials.username, credentials.password)
      if (result.success && result.token) {
        token.value = result.token
        adminInfo.value = result.adminInfo
        
        // 保存token到cookie
        Cookies.set('admin_token', result.token, { expires: 7 })
        localStorage.setItem('admin_token', result.token)
        if (result.adminInfo) {
          localStorage.setItem('admin_info', JSON.stringify(result.adminInfo))
        }
        
        return { success: true, token: result.token, adminInfo: result.adminInfo }
      } else {
        return { success: false, error: result.error || '登录失败' }
      }
    } catch (error) {
      return { success: false, error: '登录失败，请稍后重试' }
    } finally {
      loading.value = false
    }
  }

  // 退出登录
  const logout = () => {
    token.value = ''
    adminInfo.value = null
    Cookies.remove('admin_token')
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_info')
  }

  // 检查登录状态
  const checkAuthStatus = async () => {
    if (!token.value) return

    try {
      const result = await authApi.getUserInfo()
      if (result.success && result.adminInfo) {
        adminInfo.value = result.adminInfo
      } else {
        logout()
      }
    } catch (error) {
      logout()
    }
  }

  // 更新用户信息
  const updateAdminInfo = (info: Partial<AdminInfo>) => {
    if (adminInfo.value) {
      adminInfo.value = { ...adminInfo.value, ...info }
    }
  }

  // 检查权限
  const hasPermission = (permission: string): boolean => {
    if (!adminInfo.value) return false
    
    // 超级管理员拥有所有权限
    if (adminInfo.value.role === 'super_admin') return true
    
    // 检查用户权限列表
    return adminInfo.value.permissions.includes(permission)
  }

  // 检查多个权限（需要全部拥有）
  const hasAllPermissions = (permissions: string[]): boolean => {
    return permissions.every(permission => hasPermission(permission))
  }

  // 检查多个权限（拥有其中一个即可）
  const hasAnyPermission = (permissions: string[]): boolean => {
    return permissions.some(permission => hasPermission(permission))
  }

  // 检查角色
  const hasRole = (role: string): boolean => {
    return adminInfo.value?.role === role
  }

  // 刷新Token（云函数模式不需要）
  const refreshToken = async (): Promise<boolean> => {
    return true
  }

  return {
    token,
    adminInfo,
    loading,
    isAuthenticated,
    login,
    logout,
    checkAuthStatus,
    updateAdminInfo,
    hasPermission,
    hasAllPermissions,
    hasAnyPermission,
    hasRole,
    refreshToken,
  }
})
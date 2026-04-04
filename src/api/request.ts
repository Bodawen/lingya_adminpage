import axios from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import { ElMessage } from 'element-plus'
import Cookies from 'js-cookie'
import router from '@/router'
const envVars = (import.meta as any).env || {}

console.log('Environment check:', {
  isDev: envVars.DEV,
  VITE_API_BASE_URL: envVars.VITE_API_BASE_URL
})

// 创建axios实例
const request: AxiosInstance = axios.create({
  baseURL: envVars.VITE_API_BASE_URL || '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    const token = Cookies.get('admin_token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截器
request.interceptors.response.use(
  (response: AxiosResponse) => {
    const { data } = response
    if (response.config.responseType === 'blob') {
      return response
    }
    if (data && data.success === false) {
      ElMessage.error(data.error || '请求失败')
      return Promise.reject(new Error(data.error || '请求失败'))
    }
    return data
  },
  (error) => {
    if (error.response) {
      const { status, data } = error.response
      switch (status) {
        case 401:
          ElMessage.error('登录已过期，请重新登录')
          Cookies.remove('admin_token')
          router.push('/login')
          break
        case 403:
          ElMessage.error('权限不足')
          break
        case 404:
          ElMessage.error('请求的资源不存在')
          break
        case 500:
          ElMessage.error('服务器内部错误')
          break
        default:
          ElMessage.error(data?.error || `请求失败 (${status})`)
      }
    } else if (error.code === 'ECONNABORTED') {
      ElMessage.error('请求超时，请稍后重试')
    } else {
      ElMessage.error('网络错误，请检查网络连接')
    }
    return Promise.reject(error)
  }
)

// 包装请求：根据useMock动态选择
const wrappedRequest = {
  async get(url: string, config?: AxiosRequestConfig) {
    try {
      return await request.get(url, config)
    } catch (error) {
      throw error
    }
  },
  
  async post(url: string, data?: any, config?: AxiosRequestConfig) {
    try {
      return await request.post(url, data, config)
    } catch (error) {
      throw error
    }
  },
  
  async put(url: string, data?: any, config?: AxiosRequestConfig) {
    try {
      return await request.put(url, data, config)
    } catch (error) {
      throw error
    }
  },
  
  async delete(url: string, config?: AxiosRequestConfig) {
    try {
      return await request.delete(url, config)
    } catch (error) {
      throw error
    }
  }
}

export default wrappedRequest

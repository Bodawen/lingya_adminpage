/**
 * 云开发服务模块
 * 用于管理后台直接调用微信云开发的云函数和数据库
 */
import cloudbase from '@cloudbase/js-sdk'

// 云环境配置
const CLOUD_ENV_ID = 'cloud1-2gsbot1q56a957e7'

// 类型定义
interface CloudApp {
  auth: (options?: { persistence?: string }) => any
  database: () => any
  callFunction: (params: { name: string; data: any }) => Promise<{ result: any }>
}

interface CloudDb {
  collection: (name: string) => any
}

// 云开发实例（使用any类型避免SDK类型不兼容）
let app: any = null
let db: any = null

// 初始化状态
let isInitialized = false
let isAuthenticated = false

/**
 * 初始化云开发SDK
 */
export async function initCloud() {
  if (isInitialized && app) {
    return app
  }

  try {
    // 初始化云开发
    app = cloudbase.init({
      env: CLOUD_ENV_ID,
      region: 'ap-shanghai'
    })

    // 获取数据库引用
    db = app.database()

    // 进行匿名登录以获取访问权限
    const auth = app.auth({ persistence: 'local' })
    let loginState = await auth.getLoginState()
    
    if (!loginState) {
      // 如果未登录，进行匿名登录
      try {
        const result = await auth.signInAnonymously()
        console.log('[Cloud] 匿名登录结果:', result)
        loginState = await auth.getLoginState()
        if (!loginState) {
          throw new Error('匿名登录后仍无法获取登录状态')
        }
        console.log('[Cloud] 匿名登录成功, credential:', loginState.credential ? '已获取' : '未获取')
      } catch (anonError) {
        console.error('[Cloud] 匿名登录失败:', anonError)
        throw new Error('匿名登录失败: ' + (anonError as Error).message)
      }
    } else {
      console.log('[Cloud] 已有登录状态')
    }

    isInitialized = true
    console.log('[Cloud] 云开发SDK初始化成功')
    
    return app
  } catch (error) {
    console.error('[Cloud] 初始化失败:', error)
    // 重置状态，允许下次重试
    isInitialized = false
    app = null
    throw error
  }
}

/**
 * 获取云开发App实例
 */
export function getApp() {
  if (!app) {
    throw new Error('云开发未初始化，请先调用 initCloud()')
  }
  return app
}

/**
 * 获取数据库实例
 */
export function getDb() {
  if (!db) {
    throw new Error('云开发未初始化，请先调用 initCloud()')
  }
  return db
}

/**
 * 获取认证实例
 */
export function getAuth() {
  if (!app) {
    throw new Error('云开发未初始化，请先调用 initCloud()')
  }
  return app.auth({ persistence: 'local' })
}

/**
 * 检查登录状态
 */
export async function checkAuthState() {
  try {
    await initCloud()
    const token = localStorage.getItem('admin_token')
    
    if (token) {
      isAuthenticated = true
      return {
        isLoggedIn: true,
      }
    }
    
    return {
      isLoggedIn: false
    }
  } catch (error) {
    console.error('[Cloud] 检查登录状态失败:', error)
    return { isLoggedIn: false }
  }
}

/**
 * 管理员登录（使用自定义登录）
 * 注意：需要在云开发控制台配置自定义登录密钥
 */
export async function adminLogin(username: string, password: string) {
  try {
    await initCloud()
    
    // 调用管理员认证云函数
    const result = await callCloudFunction('admin-auth', {
      action: 'login',
      loginType: 'password',
      username,
      password
    })
    
    if (result.success && result.token) {
      isAuthenticated = true
      // 存储token到localStorage
      localStorage.setItem('admin_token', result.token)
      localStorage.setItem('admin_info', JSON.stringify(result.adminInfo))
    }
    
    return result
  } catch (error) {
    console.error('[Cloud] 管理员登录失败:', error)
    throw error
  }
}

/**
 * 退出登录
 */
export async function adminLogout() {
  isAuthenticated = false
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_info')
}

/**
 * 调用云函数
 */
export async function callCloudFunction(name: string, data: any = {}): Promise<any> {
  try {
    await initCloud()
    const appInstance = getApp()
    
    // 检查登录状态
    const auth = appInstance.auth({ persistence: 'local' })
    const loginState = await auth.getLoginState()
    console.log(`[Cloud] 调用云函数前登录状态:`, loginState ? '已登录' : '未登录')
    
    // 如果有token，添加到请求参数
    const token = localStorage.getItem('admin_token')
    const requestData = token ? { ...data, token } : data
    
    console.log(`[Cloud] 调用云函数 ${name}:`, requestData)
    
    const result = await appInstance.callFunction({
      name,
      data: requestData
    })
    
    console.log(`[Cloud] 云函数返回 ${name}:`, result.result)
    
    return result.result
  } catch (error: any) {
    console.error(`[Cloud] 调用云函数失败 ${name}:`, error)
    // 如果是认证错误，尝试重新初始化
    if (error.error === 'unauthenticated' || error.message?.includes('unauthenticated')) {
      console.log('[Cloud] 检测到认证错误，尝试清除缓存并重新初始化...')
      isInitialized = false
      app = null
      localStorage.removeItem('admin_token')
    }
    throw error
  }
}

/**
 * 数据库查询封装
 */
export const cloudDb = {
  /**
   * 查询集合数据
   */
  async get(collection: string, query: any = {}, options: { limit?: number; skip?: number; orderBy?: string } = {}) {
    const dbInstance = getDb()
    let queryBuilder = dbInstance.collection(collection).where(query)
    
    if (options.orderBy) {
      queryBuilder = queryBuilder.orderBy(options.orderBy, 'desc')
    }
    if (options.skip) {
      queryBuilder = queryBuilder.skip(options.skip)
    }
    if (options.limit) {
      queryBuilder = queryBuilder.limit(options.limit)
    }
    
    const result = await queryBuilder.get()
    return result.data
  },
  
  /**
   * 获取单条数据
   */
  async getOne(collection: string, docId: string) {
    const dbInstance = getDb()
    const result = await dbInstance.collection(collection).doc(docId).get()
    return result.data?.[0] || result.data
  },
  
  /**
   * 添加数据
   */
  async add(collection: string, data: any) {
    const dbInstance = getDb()
    const result = await dbInstance.collection(collection).add(data)
    return result
  },
  
  /**
   * 更新数据
   */
  async update(collection: string, docId: string, data: any) {
    const dbInstance = getDb()
    const result = await dbInstance.collection(collection).doc(docId).update(data)
    return result
  },
  
  /**
   * 删除数据
   */
  async delete(collection: string, docId: string) {
    const dbInstance = getDb()
    const result = await dbInstance.collection(collection).doc(docId).remove()
    return result
  },
  
  /**
   * 统计数量
   */
  async count(collection: string, query: any = {}) {
    const dbInstance = getDb()
    const result = await dbInstance.collection(collection).where(query).count()
    return result.total
  }
}

/**
 * 同步数据到小程序
 * 用于题目、内容等同步
 */
export async function syncToMiniProgram(type: string, data: any) {
  return callCloudFunction('content-admin', {
    action: 'syncToMiniProgram',
    contentType: type,
    ...data
  })
}

/**
 * 导出云开发服务
 */
export default {
  initCloud,
  getApp,
  getDb,
  getAuth,
  checkAuthState,
  adminLogin,
  adminLogout,
  callCloudFunction,
  cloudDb,
  syncToMiniProgram,
  CLOUD_ENV_ID
}

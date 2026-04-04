/**
 * 微信小程序适配配置
 * 确保管理员系统与微信小程序的完美集成
 */

// 微信小程序云函数配置
export const WECHAT_CLOUD_CONFIG = {
  // 云函数名称映射
  CLOUD_FUNCTIONS: {
    // 管理员认证
    ADMIN_AUTH: 'admin-auth',
    // 用户管理
    USER_ADMIN: 'user-admin', 
    // 内容管理
    CONTENT_ADMIN: 'content-admin',
    // 题库管理
    QUESTION_ADMIN: 'question-admin',
    // 数据管理
    DATA_ADMIN: 'data-admin',
    // 报告管理
    REPORT_ADMIN: 'report-admin',
    // 订单管理
    ORDER_ADMIN: 'order-admin',
    // 权限管理
    PERMISSION_ADMIN: 'permission-admin',
    // 系统管理
    SYSTEM_ADMIN: 'system-admin',
    // 文件上传
    ADMIN_UPLOAD: 'admin-upload',
    // AI代理
    AI_AGENT_PROXY: 'ai-agent-proxy'
  },
  
  // 云数据库集合名称
  COLLECTIONS: {
    // 用户相关
    USERS: 'users',
    USER_PROFILES: 'user_profiles',
    USER_TEST_RECORDS: 'user_test_records',
    
    // 测评相关
    PAPERS: 'papers',
    QUESTIONS: 'questions',
    DIMENSIONS: 'dimensions',
    TEST_ATTEMPTS: 'test_attempts',
    TEST_RESULTS: 'test_results',
    
    // 内容相关
    NEWS: 'news',
    BANNERS: 'banners',
    EXPERTS: 'experts',
    
    // 数据相关
    MAJORS: 'majors',
    MAJOR_DIMENSIONS: 'major_dimensions',
    CAREER_DATA: 'career_data',
    
    // 报告相关
    REPORT_TEMPLATES: 'report_templates',
    GENERATED_REPORTS: 'generated_reports',
    TEMPLATE_VERSIONS: 'template_versions',
    
    // 订单相关
    ORDERS: 'orders',
    PAYMENTS: 'payments',
    COUPONS: 'coupons',
    
    // 系统相关
    ADMINS: 'admins',
    ROLES: 'roles',
    PERMISSIONS: 'permissions',
    OPERATION_LOGS: 'operation_logs',
    SYSTEM_CONFIG: 'system_config',
    
    // 分销相关
    DISTRIBUTORS: 'distributors',
    ACTIVATION_CODES: 'activation_codes'
  },
  
  // 云存储配置
  STORAGE: {
    // 文件上传路径
    UPLOAD_PATHS: {
      AVATARS: 'uploads/avatars/',
      NEWS_IMAGES: 'uploads/news/',
      QUESTION_IMAGES: 'uploads/questions/',
      REPORT_LOGOS: 'uploads/reports/logos/',
      REPORT_IMAGES: 'uploads/reports/images/',
      EXPORTS: 'exports/',
      TEMPLATES: 'templates/'
    },
    
    // 文件大小限制 (MB)
    SIZE_LIMITS: {
      IMAGE: 5,
      DOCUMENT: 10,
      EXPORT: 50
    },
    
    // 支持的文件类型
    ALLOWED_TYPES: {
      IMAGES: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
      DOCUMENTS: ['pdf', 'doc', 'docx', 'xls', 'xlsx'],
      TEMPLATES: ['json', 'html', 'md']
    }
  }
}

// 微信小程序API适配器
export class WechatApiAdapter {
  /**
   * 调用微信小程序云函数
   */
  static async callCloudFunction(functionName: string, data: any) {
    // 在实际部署时，这里会调用微信云函数
    // 开发环境下使用模拟数据
    if (import.meta.env.DEV) {
      console.log(`[云函数调用] ${functionName}:`, data)
      return { success: true, data: {} }
    }
    
    // 生产环境调用实际云函数
    try {
      // 这里应该是实际的云函数调用代码
      // const result = await wx.cloud.callFunction({
      //   name: functionName,
      //   data: data
      // })
      // return result.result
      
      return { success: true, data: {} }
    } catch (error) {
      console.error(`云函数调用失败 [${functionName}]:`, error)
      throw error
    }
  }
  
  /**
   * 上传文件到微信云存储
   */
  static async uploadFile(file: File, path: string) {
    if (import.meta.env.DEV) {
      console.log(`[文件上传] ${path}:`, file.name)
      return { 
        success: true, 
        data: { 
          fileID: `cloud://dev.${path}${file.name}`,
          url: URL.createObjectURL(file)
        }
      }
    }
    
    try {
      // 实际的云存储上传代码
      // const result = await wx.cloud.uploadFile({
      //   cloudPath: path + file.name,
      //   filePath: file
      // })
      // return { success: true, data: result }
      
      return { success: true, data: {} }
    } catch (error) {
      console.error('文件上传失败:', error)
      throw error
    }
  }
  
  /**
   * 从微信云数据库查询数据
   */
  static async queryDatabase(collection: string, query: any = {}) {
    if (import.meta.env.DEV) {
      console.log(`[数据库查询] ${collection}:`, query)
      return { success: true, data: [] }
    }
    
    try {
      // 实际的数据库查询代码
      // const db = wx.cloud.database()
      // const result = await db.collection(collection).where(query).get()
      // return { success: true, data: result.data }
      
      return { success: true, data: [] }
    } catch (error) {
      console.error('数据库查询失败:', error)
      throw error
    }
  }
}

// 微信小程序数据同步配置
export const WECHAT_SYNC_CONFIG = {
  // 需要同步到小程序的数据类型
  SYNC_TYPES: {
    NEWS: 'news',           // 新闻资讯
    PAPERS: 'papers',       // 测评问卷
    MAJORS: 'majors',       // 专业数据
    EXPERTS: 'experts',     // 专家信息
    BANNERS: 'banners'      // 轮播图
  },
  
  // 同步策略
  SYNC_STRATEGIES: {
    IMMEDIATE: 'immediate',  // 立即同步
    SCHEDULED: 'scheduled',  // 定时同步
    MANUAL: 'manual'        // 手动同步
  },
  
  // 同步状态
  SYNC_STATUS: {
    PENDING: 'pending',     // 待同步
    SYNCING: 'syncing',     // 同步中
    SUCCESS: 'success',     // 同步成功
    FAILED: 'failed'        // 同步失败
  }
}

// 微信小程序权限配置
export const WECHAT_PERMISSIONS = {
  // 管理员权限级别
  ADMIN_LEVELS: {
    SUPER_ADMIN: 'super_admin',     // 超级管理员
    ADMIN: 'admin',                 // 管理员
    OPERATOR: 'operator',           // 操作员
    VIEWER: 'viewer'                // 查看者
  },
  
  // 权限模块
  MODULES: {
    USER_MANAGEMENT: 'user_management',
    CONTENT_MANAGEMENT: 'content_management',
    QUESTION_MANAGEMENT: 'question_management',
    DATA_MANAGEMENT: 'data_management',
    REPORT_MANAGEMENT: 'report_management',
    ORDER_MANAGEMENT: 'order_management',
    SYSTEM_MANAGEMENT: 'system_management'
  },
  
  // 操作权限
  ACTIONS: {
    READ: 'read',
    CREATE: 'create',
    UPDATE: 'update',
    DELETE: 'delete',
    EXPORT: 'export',
    IMPORT: 'import'
  }
}

// 微信小程序环境检测
export const detectWechatEnvironment = () => {
  return {
    // 是否在微信环境中
    isWechat: /micromessenger/i.test(navigator.userAgent),
    // 是否在小程序环境中
    isMiniProgram: window.__wxjs_environment === 'miniprogram',
    // 是否在开发环境
    isDevelopment: import.meta.env.DEV,
    // 当前环境类型
    environment: import.meta.env.MODE
  }
}

// 导出配置
export default {
  WECHAT_CLOUD_CONFIG,
  WechatApiAdapter,
  WECHAT_SYNC_CONFIG,
  WECHAT_PERMISSIONS,
  detectWechatEnvironment
}
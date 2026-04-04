/**
 * 云函数API服务
 * 直接调用微信云开发云函数，无需后端服务器
 */
import { callCloudFunction, cloudDb, initCloud } from '@/utils/cloud'

/**
 * 管理员认证相关API
 */
export const authApi = {
  /**
   * 管理员登录
   */
  async login(username: string, password: string) {
    return callCloudFunction('admin-auth', {
      action: 'login',
      loginType: 'password',
      username,
      password
    })
  },

  /**
   * 获取管理员信息
   */
  async getUserInfo() {
    return callCloudFunction('admin-auth', {
      action: 'getUserInfo'
    })
  },

  /**
   * 创建管理员
   */
  async createAdmin(data: any) {
    return callCloudFunction('admin-auth', {
      action: 'createAdmin',
      ...data
    })
  }
}

/**
 * 用户管理相关API
 */
export const userApi = {
  /**
   * 获取用户列表
   */
  async getUsers(params: { page: number; pageSize: number; keyword?: string; status?: string }) {
    return callCloudFunction('admin', {
      action: 'getUsers',
      ...params
    })
  },

  /**
   * 获取用户详情
   */
  async getUserDetail(userId: string) {
    return callCloudFunction('admin', {
      action: 'getUserDetail',
      userId
    })
  },

  /**
   * 获取用户测评记录
   */
  async getUserTestRecords(userId: string, params?: any) {
    return callCloudFunction('admin', {
      action: 'getUserTestRecords',
      userId,
      ...params
    })
  },

  /**
   * 获取用户统计数据
   */
  async getUserStats() {
    return callCloudFunction('admin', {
      action: 'getUserStats'
    })
  },

  /**
   * 切换用户状态
   */
  async toggleUserStatus(userId: string, status: string) {
    return callCloudFunction('admin', {
      action: 'toggleUserStatus',
      userId,
      status
    })
  },

  /**
   * 重置用户密码
   */
  async resetUserPassword(userId: string) {
    return callCloudFunction('admin', {
      action: 'resetUserPassword',
      userId
    })
  }
}

/**
 * 题库管理相关API
 */
export const questionApi = {
  /**
   * 获取问卷列表
   */
  async getPapers(params: { page: number; pageSize: number; keyword?: string; category?: string }) {
    return callCloudFunction('paper', {
      action: 'list',
      ...params
    })
  },

  /**
   * 获取问卷详情
   */
  async getPaperDetail(paperId: string) {
    return callCloudFunction('paper', {
      action: 'detail',
      paperId
    })
  },

  /**
   * 创建问卷
   */
  async createPaper(data: any) {
    return callCloudFunction('paper', {
      action: 'create',
      ...data
    })
  },

  /**
   * 更新问卷
   */
  async updatePaper(paperId: string, data: any) {
    return callCloudFunction('paper', {
      action: 'update',
      paperId,
      ...data
    })
  },

  /**
   * 删除问卷
   */
  async deletePaper(paperId: string) {
    return callCloudFunction('paper', {
      action: 'delete',
      paperId
    })
  },

  /**
   * 获取题目列表
   */
  async getQuestions(paperId: string) {
    return callCloudFunction('paper', {
      action: 'getQuestions',
      paperId
    })
  },

  /**
   * 添加题目
   */
  async addQuestion(data: any) {
    return callCloudFunction('paper', {
      action: 'addQuestion',
      ...data
    })
  },

  /**
   * 更新题目
   */
  async updateQuestion(questionId: string, data: any) {
    return callCloudFunction('paper', {
      action: 'updateQuestion',
      questionId,
      ...data
    })
  },

  /**
   * 删除题目
   */
  async deleteQuestion(questionId: string) {
    return callCloudFunction('paper', {
      action: 'deleteQuestion',
      questionId
    })
  },

  /**
   * 批量导入题目
   */
  async importQuestions(paperId: string, questions: any[]) {
    return callCloudFunction('import-questions', {
      action: 'importQuestions',
      paperId,
      questions
    })
  },

  /**
   * 获取维度列表
   */
  async getDimensions(paperId?: string) {
    return callCloudFunction('paper', {
      action: 'getDimensions',
      paperId
    })
  },

  /**
   * 创建维度
   */
  async createDimension(data: any) {
    return callCloudFunction('paper', {
      action: 'createDimension',
      ...data
    })
  },

  /**
   * 更新维度
   */
  async updateDimension(dimensionId: string, data: any) {
    return callCloudFunction('paper', {
      action: 'updateDimension',
      dimensionId,
      ...data
    })
  },

  /**
   * 删除维度
   */
  async deleteDimension(dimensionId: string) {
    return callCloudFunction('paper', {
      action: 'deleteDimension',
      dimensionId
    })
  }
}

/**
 * 内容管理相关API
 */
export const contentApi = {
  /**
   * 获取新闻列表
   */
  async getNews(params: { page: number; pageSize: number; keyword?: string; status?: string }) {
    return callCloudFunction('content-admin', {
      action: 'getNews',
      ...params
    })
  },

  /**
   * 获取新闻详情
   */
  async getNewsDetail(newsId: string) {
    return callCloudFunction('content-admin', {
      action: 'getNewsDetail',
      newsId
    })
  },

  /**
   * 发布新闻
   */
  async publishNews(data: any) {
    return callCloudFunction('content-admin', {
      action: 'publishNews',
      ...data
    })
  },

  /**
   * 创建新闻
   */
  async createNews(data: any) {
    return callCloudFunction('content-admin', {
      action: 'createNews',
      ...data
    })
  },

  /**
   * 更新新闻
   */
  async updateNews(newsId: string, data: any) {
    return callCloudFunction('content-admin', {
      action: 'updateNews',
      newsId,
      ...data
    })
  },

  /**
   * 删除新闻
   */
  async deleteNews(newsId: string) {
    return callCloudFunction('content-admin', {
      action: 'deleteNews',
      newsId
    })
  },

  /**
   * 初始化新闻数据（从硬编码数据导入）
   */
  async initNews() {
    return callCloudFunction('content-admin', {
      action: 'initNews'
    })
  },

  /**
   * 获取新闻统计
   */
  async getNewsStats() {
    return callCloudFunction('content-admin', {
      action: 'getNewsStats'
    })
  },

  /**
   * 获取轮播图列表
   */
  async getBanners() {
    return callCloudFunction('content-admin', {
      action: 'getBanners'
    })
  },

  /**
   * 创建轮播图
   */
  async createBanner(data: any) {
    return callCloudFunction('content-admin', {
      action: 'createBanner',
      ...data
    })
  },

  /**
   * 更新轮播图
   */
  async updateBanner(bannerId: string, data: any) {
    return callCloudFunction('content-admin', {
      action: 'updateBanner',
      bannerId,
      ...data
    })
  },

  /**
   * 删除轮播图
   */
  async deleteBanner(bannerId: string) {
    return callCloudFunction('content-admin', {
      action: 'deleteBanner',
      bannerId
    })
  },

  /**
   * 获取专家列表
   */
  async getExperts(params?: { page?: number; pageSize?: number }) {
    return callCloudFunction('experts', {
      action: 'list',
      ...params
    })
  },

  /**
   * 创建专家
   */
  async createExpert(data: any) {
    return callCloudFunction('experts', {
      action: 'create',
      ...data
    })
  },

  /**
   * 更新专家
   */
  async updateExpert(expertId: string, data: any) {
    return callCloudFunction('experts', {
      action: 'update',
      expertId,
      ...data
    })
  },

  /**
   * 删除专家
   */
  async deleteExpert(expertId: string) {
    return callCloudFunction('experts', {
      action: 'delete',
      expertId
    })
  },

  /**
   * 同步内容到小程序
   */
  async syncToMiniProgram(contentType: string, contentIds: string[]) {
    return callCloudFunction('content-admin', {
      action: 'syncToMiniProgram',
      contentType,
      contentIds
    })
  }
}

/**
 * 专业数据管理API
 */
export const majorApi = {
  /**
   * 获取专业列表
   */
  async getMajors(params: { page: number; pageSize: number; keyword?: string; category?: string }) {
    return callCloudFunction('import-majors', {
      action: 'getMajors',
      ...params
    })
  },

  /**
   * 获取专业详情
   */
  async getMajorDetail(majorId: string) {
    return callCloudFunction('import-majors', {
      action: 'getMajorDetail',
      majorId
    })
  },

  /**
   * 创建专业
   */
  async createMajor(data: any) {
    return callCloudFunction('import-majors', {
      action: 'createMajor',
      ...data
    })
  },

  /**
   * 更新专业
   */
  async updateMajor(majorId: string, data: any) {
    return callCloudFunction('import-majors', {
      action: 'updateMajor',
      majorId,
      ...data
    })
  },

  /**
   * 删除专业
   */
  async deleteMajor(majorId: string) {
    return callCloudFunction('import-majors', {
      action: 'deleteMajor',
      majorId
    })
  },

  /**
   * 批量导入专业
   */
  async importMajors(majors: any[]) {
    return callCloudFunction('import-majors', {
      action: 'importMajors',
      majors
    })
  },

  /**
   * 获取专业统计
   */
  async getMajorStats() {
    return callCloudFunction('import-majors', {
      action: 'getMajorStats'
    })
  }
}

/**
 * 激活码管理API
 */
export const activationCodeApi = {
  /**
   * 获取激活码列表
   */
  async getActivationCodes(params: { page: number; pageSize: number; distributorId?: string; status?: string }) {
    return callCloudFunction('activation-code', {
      action: 'getList',
      ...params
    })
  },

  /**
   * 批量生成激活码
   */
  async generateActivationCodes(data: {
    count: number
    distributorId?: string
    distributorName?: string
    modules: string[]
    expiresAt?: string
    prefix?: string
  }) {
    return callCloudFunction('activation-code', {
      action: 'generate',
      ...data
    })
  },

  /**
   * 获取激活码统计
   */
  async getActivationCodeStats(params?: { distributorId?: string; startDate?: string; endDate?: string }) {
    return callCloudFunction('activation-code', {
      action: 'getStats',
      ...params
    })
  },

  /**
   * 导出激活码
   */
  async exportActivationCodes(params: { distributorId?: string; status?: string }) {
    return callCloudFunction('activation-code', {
      action: 'exportCodes',
      ...params
    })
  },

  /**
   * 删除激活码
   */
  async deleteActivationCode(codeId: string) {
    return callCloudFunction('activation-code', {
      action: 'delete',
      codeId
    })
  }
}

/**
 * 订单管理API
 */
export const orderApi = {
  /**
   * 获取订单列表
   */
  async getOrders(params: { page: number; pageSize: number; status?: string; orderNo?: string; startDate?: string; endDate?: string }) {
    return callCloudFunction('payment', {
      action: 'getOrders',
      ...params
    })
  },

  /**
   * 获取订单详情
   */
  async getOrderDetail(orderId: string) {
    return callCloudFunction('payment', {
      action: 'getOrderDetail',
      orderId
    })
  },

  /**
   * 获取订单统计
   */
  async getOrderStats(params?: { startDate?: string; endDate?: string }) {
    return callCloudFunction('payment', {
      action: 'getOrderStats',
      ...params
    })
  },

  /**
   * 处理退款
   */
  async processRefund(orderId: string, reason: string) {
    return callCloudFunction('payment', {
      action: 'processRefund',
      orderId,
      reason
    })
  },

  /**
   * 取消订单
   */
  async cancelOrder(orderId: string) {
    return callCloudFunction('payment', {
      action: 'cancelOrder',
      orderId
    })
  }
}

/**
 * 报告管理API
 */
export const reportApi = {
  /**
   * 获取综合报告列表
   */
  async getComprehensiveReports(params: { page: number; pageSize: number; userId?: string; userName?: string; subModuleId?: string; startDate?: string; endDate?: string }) {
    return callCloudFunction('report', {
      action: 'getComprehensiveReports',
      ...params
    })
  },

  /**
   * 获取报告详情
   */
  async getReportDetail(reportId: string) {
    return callCloudFunction('report', {
      action: 'getReportDetail',
      reportId
    })
  },

  /**
   * 删除综合报告
   */
  async deleteComprehensiveReport(reportId: string) {
    return callCloudFunction('report', {
      action: 'deleteComprehensiveReport',
      reportId
    })
  },

  /**
   * 批量删除综合报告
   */
  async batchDeleteComprehensiveReports(reportIds: string[]) {
    return callCloudFunction('report', {
      action: 'batchDeleteComprehensiveReports',
      reportIds
    })
  },

  /**
   * 获取报告统计
   */
  async getReportStats() {
    return callCloudFunction('report', {
      action: 'getReportStats'
    })
  }
}

/**
 * 系统管理API
 */
export const systemApi = {
  /**
   * 获取管理员列表
   */
  async getAdmins(params: { page: number; pageSize: number }) {
    return callCloudFunction('admin-auth', {
      action: 'listAdmins',
      ...params
    })
  },

  /**
   * 获取角色列表
   */
  async getRoles() {
    return callCloudFunction('permission-admin', {
      action: 'getRoles'
    })
  },

  /**
   * 创建角色
   */
  async createRole(data: any) {
    return callCloudFunction('permission-admin', {
      action: 'createRole',
      ...data
    })
  },

  /**
   * 更新角色
   */
  async updateRole(data: any) {
    return callCloudFunction('permission-admin', {
      action: 'updateRole',
      ...data
    })
  },

  /**
   * 删除角色
   */
  async deleteRole(roleId: string) {
    return callCloudFunction('permission-admin', {
      action: 'deleteRole',
      roleId
    })
  },

  /**
   * 获取权限列表
   */
  async getPermissions() {
    return callCloudFunction('permission-admin', {
      action: 'getPermissions'
    })
  },

  /**
   * 获取管理员列表
   */
  async getAdminList(params: { page: number; pageSize: number; keyword?: string; role?: string; status?: string }) {
    return callCloudFunction('permission-admin', {
      action: 'getAdminList',
      ...params
    })
  },

  /**
   * 创建管理员
   */
  async createAdmin(data: any) {
    return callCloudFunction('permission-admin', {
      action: 'createAdmin',
      ...data
    })
  },

  /**
   * 更新管理员
   */
  async updateAdmin(data: any) {
    return callCloudFunction('permission-admin', {
      action: 'updateAdmin',
      ...data
    })
  },

  /**
   * 删除管理员
   */
  async deleteAdmin(adminId: string) {
    return callCloudFunction('permission-admin', {
      action: 'deleteAdmin',
      adminId
    })
  },

  /**
   * 分配角色
   */
  async assignRole(data: { adminId: string; roleCode: string }) {
    return callCloudFunction('permission-admin', {
      action: 'assignRole',
      ...data
    })
  },

  /**
   * 获取操作日志
   */
  async getOperationLogs(params: { page: number; pageSize: number; action?: string; startDate?: string; endDate?: string }) {
    return callCloudFunction('admin', {
      action: 'getOperationLogs',
      ...params
    })
  },

  /**
   * 获取系统配置
   */
  async getSystemConfig() {
    return callCloudFunction('admin', {
      action: 'getSystemConfig'
    })
  },

  /**
   * 更新系统配置
   */
  async updateSystemConfig(config: any) {
    return callCloudFunction('admin', {
      action: 'updateSystemConfig',
      config
    })
  }
}

/**
 * 数据统计API
 */
export const analyticsApi = {
  /**
   * 获取仪表板数据
   */
  async getDashboardData(params?: { startDate?: string; endDate?: string }) {
    return callCloudFunction('admin', {
      action: 'getDashboardData',
      ...params
    })
  },

  /**
   * 获取用户分析数据
   */
  async getUserAnalytics(params?: { startDate?: string; endDate?: string }) {
    return callCloudFunction('admin', {
      action: 'getUserAnalytics',
      ...params
    })
  },

  /**
   * 获取测评分析数据
   */
  async getTestAnalytics(params?: { startDate?: string; endDate?: string }) {
    return callCloudFunction('admin', {
      action: 'getTestAnalytics',
      ...params
    })
  },

  /**
   * 获取收入分析数据
   */
  async getRevenueAnalytics(params?: { startDate?: string; endDate?: string }) {
    return callCloudFunction('admin', {
      action: 'getRevenueAnalytics',
      ...params
    })
  }
}

/**
 * 媒体管理API
 */
export const mediaApi = {
  /**
   * 获取媒体列表
   */
  async getMediaList(params?: { folderId?: string; type?: string; keyword?: string }) {
    return callCloudFunction('content-admin', {
      action: 'getMediaList',
      ...params
    })
  },

  /**
   * 上传媒体文件
   */
  async uploadMedia(file: File, folderId?: string) {
    // 文件上传需要特殊处理，这里返回上传配置
    return callCloudFunction('content-admin', {
      action: 'getUploadConfig',
      folderId
    })
  },

  /**
   * 删除媒体文件
   */
  async deleteMedia(fileId: string) {
    return callCloudFunction('content-admin', {
      action: 'deleteMedia',
      fileId
    })
  },

  /**
   * 创建文件夹
   */
  async createFolder(name: string, parentId?: string) {
    return callCloudFunction('content-admin', {
      action: 'createFolder',
      name,
      parentId
    })
  },

  /**
   * 移动文件
   */
  async moveFiles(fileIds: string[], targetFolderId: string) {
    return callCloudFunction('content-admin', {
      action: 'moveFiles',
      fileIds,
      targetFolderId
    })
  },

  /**
   * 重命名文件
   */
  async renameMedia(fileId: string, newName: string) {
    return callCloudFunction('content-admin', {
      action: 'renameMedia',
      fileId,
      newName
    })
  },

  /**
   * 获取媒体统计
   */
  async getMediaStats() {
    return callCloudFunction('content-admin', {
      action: 'getMediaStats'
    })
  }
}

/**
 * 分销商管理API
 */
export const distributorApi = {
  /**
   * 获取分销商列表
   */
  async getDistributors(params?: { page?: number; pageSize?: number; keyword?: string; status?: string }) {
    return callCloudFunction('distributor-admin', {
      action: 'getDistributors',
      ...params
    })
  },

  /**
   * 创建分销商
   */
  async createDistributor(data: {
    name: string
    contactPerson: string
    contactPhone: string
    contactEmail?: string
    region?: string
    level?: string
    commission?: number
    description?: string
  }) {
    return callCloudFunction('distributor-admin', {
      action: 'createDistributor',
      ...data
    })
  },

  /**
   * 更新分销商
   */
  async updateDistributor(distributorId: string, updateData: Record<string, any>) {
    return callCloudFunction('distributor-admin', {
      action: 'updateDistributor',
      distributorId,
      updateData
    })
  },

  /**
   * 删除分销商
   */
  async deleteDistributor(distributorId: string) {
    return callCloudFunction('distributor-admin', {
      action: 'deleteDistributor',
      distributorId
    })
  },

  /**
   * 获取分销商统计
   */
  async getDistributorStats(distributorId: string, startDate?: string, endDate?: string) {
    return callCloudFunction('distributor-admin', {
      action: 'getDistributorStats',
      distributorId,
      startDate,
      endDate
    })
  }
}

/**
 * 初始化云开发
 * 在应用启动时调用
 */
export async function initCloudApi() {
  try {
    await initCloud()
    console.log('[CloudApi] 云开发API初始化成功')
    return true
  } catch (error) {
    console.error('[CloudApi] 云开发API初始化失败:', error)
    return false
  }
}

// 导出所有API
export default {
  authApi,
  userApi,
  questionApi,
  contentApi,
  majorApi,
  activationCodeApi,
  orderApi,
  reportApi,
  systemApi,
  analyticsApi,
  distributorApi,
  mediaApi,
  initCloudApi,
  cloudDb
}

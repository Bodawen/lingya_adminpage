import request from './request'
import type {
  ApiResponse,
  UserListParams,
  UserListResponse,
  NewsListParams,
  NewsListResponse,
  NewsCreateData,
  NewsUpdateData,
  PaperListParams,
  PaperListResponse,
  OrderListParams,
  OrderListResponse,
  AnalyticsParams,
  AnalyticsResponse,
} from '@/types/api'
import type { LoginCredentials, AdminInfo } from '@/types/auth'

class AdminAPI {
  // 身份验证相关
  async login(credentials: LoginCredentials): Promise<ApiResponse<{ token: string; adminInfo: AdminInfo }>> {
    return request.post('/admin-auth', {
      action: 'login',
      ...credentials,
    })
  }

  async getUserInfo(): Promise<ApiResponse<{ adminInfo: AdminInfo }>> {
    return request.post('/admin-auth', {
      action: 'getUserInfo',
    })
  }

  // 用户管理
  async getUsers(params: UserListParams): Promise<UserListResponse> {
    return request.post('/admin', {
      action: 'getUsers',
      ...params,
    })
  }

  async getUserDetail(userId: string): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'getUserDetail',
      userId,
    })
  }

  async exportUsers(params: any): Promise<ApiResponse<{ downloadUrl: string }>> {
    return request.post('/admin', {
      action: 'exportUsers',
      ...params,
    })
  }

  async getUserStats(): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'getUserStats',
    })
  }

  async getUserTestRecords(userId: string, params?: any): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'getUserTestRecords',
      userId,
      ...params,
    })
  }

  async importUsers(data: any): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'importUsers',
      ...data,
    })
  }

  async resetUserPassword(userId: string): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'resetUserPassword',
      userId,
    })
  }

  async toggleUserStatus(userId: string, status: string): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'toggleUserStatus',
      userId,
      status,
    })
  }

  async updateUser(data: any): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'updateUser',
      ...data,
    })
  }

  async deleteUser(userId: string): Promise<ApiResponse<void>> {
    return request.post('/admin', {
      action: 'deleteUser',
      userId,
    })
  }

  // 新闻管理
  async getNews(params: NewsListParams): Promise<NewsListResponse> {
    return request.post('/admin', {
      action: 'getNews',
      ...params,
    })
  }

  async createNews(news: NewsCreateData): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'createNews',
      ...news,
    })
  }

  async updateNews(id: string, news: NewsUpdateData): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'updateNews',
      id,
      ...news,
    })
  }

  async deleteNews(id: string): Promise<ApiResponse<void>> {
    return request.post('/admin', {
      action: 'deleteNews',
      id,
    })
  }

  // 问卷管理
  async getPapers(params: PaperListParams): Promise<PaperListResponse> {
    return request.post('/admin', {
      action: 'getPapers',
      ...params,
    })
  }

  async createPaper(paper: any): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'createPaper',
      ...paper,
    })
  }

  async updatePaper(id: string, paper: any): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'updatePaper',
      id,
      ...paper,
    })
  }

  async deletePaper(id: string): Promise<ApiResponse<void>> {
    return request.post('/admin', {
      action: 'deletePaper',
      id,
    })
  }

  // 订单管理
  async getOrders(params: OrderListParams): Promise<OrderListResponse> {
    return request.post('/admin', {
      action: 'getOrders',
      ...params,
    })
  }

  async processRefund(orderId: string, reason: string): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'processRefund',
      orderId,
      reason,
    })
  }

  // 数据分析
  async getAnalytics(params: AnalyticsParams): Promise<AnalyticsResponse> {
    return request.post('/admin', {
      action: 'getAnalytics',
      ...params,
    })
  }

  // AI Agent相关
  async callAIAgent(action: string, params: any): Promise<ApiResponse<any>> {
    return request.post('/ai-agent-proxy', {
      action,
      params,
    })
  }

  // 专业详情
  async getMajorDetail(majorId: string): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'getMajorDetail',
      majorId,
    })
  }

  // 专业列表（支持分页和模糊搜索）
  async getMajors(params: {
    page: number
    pageSize: number
    keyword?: string
    category?: string
    status?: string
  }): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'getMajors',
      ...params,
    })
  }

  // 专业搜索（轻量级）
  async searchMajors(keyword: string, limit: number = 10): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'searchMajors',
      keyword,
      limit,
    })
  }

  // 报告模板版本列表
  async getTemplateVersions(templateId: string): Promise<ApiResponse<any[]>> {
    return request.post('/admin', {
      action: 'getTemplateVersions',
      templateId,
    })
  }

  // 文件上传
  async uploadFile(file: File): Promise<ApiResponse<{ url: string; fileId: string }>> {
    const formData = new FormData()
    formData.append('file', file)
    
    return request.post('/admin-upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  }

  // 系统配置
  async getSystemConfig(): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'getSystemConfig',
    })
  }

  async updateSystemConfig(config: any): Promise<ApiResponse<void>> {
    return request.post('/admin', {
      action: 'updateSystemConfig',
      config,
    })
  }

  // 操作日志
  async getOperationLogs(params: any): Promise<ApiResponse<any>> {
    return request.post('/admin', {
      action: 'getOperationLogs',
      ...params,
    })
  }

  // 刷新Token
  async refreshToken(): Promise<ApiResponse<{ token: string }>> {
    return request.post('/admin-auth', {
      action: 'refreshToken',
    })
  }

  // 权限管理相关
  async getPermissions(): Promise<ApiResponse<any[]>> {
    return request.post('/permission-admin', {
      action: 'getPermissions',
    })
  }

  async getRoles(params: any): Promise<ApiResponse<any>> {
    return request.post('/permission-admin', {
      action: 'getRoles',
      ...params,
    })
  }

  async createRole(data: any): Promise<ApiResponse<any>> {
    return request.post('/permission-admin', {
      action: 'createRole',
      ...data,
    })
  }

  async updateRole(data: any): Promise<ApiResponse<any>> {
    return request.post('/permission-admin', {
      action: 'updateRole',
      ...data,
    })
  }

  async deleteRole(roleId: string): Promise<ApiResponse<void>> {
    return request.post('/permission-admin', {
      action: 'deleteRole',
      roleId,
    })
  }

  async assignRole(data: any): Promise<ApiResponse<any>> {
    return request.post('/permission-admin', {
      action: 'assignRole',
      ...data,
    })
  }

  async getAdminList(params: any): Promise<ApiResponse<any>> {
    return request.post('/permission-admin', {
      action: 'getAdminList',
      ...params,
    })
  }

  async createAdmin(data: any): Promise<ApiResponse<any>> {
    return request.post('/permission-admin', {
      action: 'createAdmin',
      ...data,
    })
  }

  async updateAdmin(data: any): Promise<ApiResponse<any>> {
    return request.post('/permission-admin', {
      action: 'updateAdmin',
      ...data,
    })
  }

  async deleteAdmin(adminId: string): Promise<ApiResponse<void>> {
    return request.post('/permission-admin', {
      action: 'deleteAdmin',
      adminId,
    })
  }

  async checkPermission(permission: string): Promise<ApiResponse<{ hasPermission: boolean }>> {
    return request.post('/permission-admin', {
      action: 'checkPermission',
      permission,
    })
  }

  // 媒体管理相关
  async getMediaList(params: any): Promise<ApiResponse<any>> {
    return request.post('/admin-upload', {
      action: 'getMediaList',
      ...params,
    })
  }

  async deleteMedia(fileId: string): Promise<ApiResponse<void>> {
    return request.post('/admin-upload', {
      action: 'deleteMedia',
      fileId,
    })
  }

  async createMediaFolder(data: any): Promise<ApiResponse<any>> {
    return request.post('/admin-upload', {
      action: 'createFolder',
      ...data,
    })
  }

  async updateMedia(fileId: string, data: any): Promise<ApiResponse<any>> {
    return request.post('/admin-upload', {
      action: 'updateMedia',
      fileId,
      ...data,
    })
  }

  async batchDeleteMedia(fileIds: string[]): Promise<ApiResponse<void>> {
    return request.post('/admin-upload', {
      action: 'batchDelete',
      fileIds,
    })
  }

  async moveMedia(fileIds: string[], folderId: string): Promise<ApiResponse<void>> {
    return request.post('/admin-upload', {
      action: 'moveFiles',
      fileIds,
      folderId,
    })
  }

  // 内容管理相关
  async publishNews(data: any): Promise<ApiResponse<any>> {
    return request.post('/content-admin', {
      action: 'publishNews',
      ...data,
    })
  }

  async getBanners(params: any): Promise<ApiResponse<any>> {
    return request.post('/content-admin', {
      action: 'getBanners',
      ...params,
    })
  }

  async createBanner(data: any): Promise<ApiResponse<any>> {
    return request.post('/content-admin', {
      action: 'createBanner',
      ...data,
    })
  }

  async updateBanner(data: any): Promise<ApiResponse<any>> {
    return request.post('/content-admin', {
      action: 'updateBanner',
      ...data,
    })
  }

  async deleteBanner(bannerId: string): Promise<ApiResponse<void>> {
    return request.post('/content-admin', {
      action: 'deleteBanner',
      bannerId,
    })
  }

  async getExperts(params: any): Promise<ApiResponse<any>> {
    return request.post('/content-admin', {
      action: 'getExperts',
      ...params,
    })
  }

  async createExpert(data: any): Promise<ApiResponse<any>> {
    return request.post('/content-admin', {
      action: 'createExpert',
      ...data,
    })
  }

  async updateExpert(data: any): Promise<ApiResponse<any>> {
    return request.post('/content-admin', {
      action: 'updateExpert',
      ...data,
    })
  }

  async deleteExpert(expertId: string): Promise<ApiResponse<void>> {
    return request.post('/content-admin', {
      action: 'deleteExpert',
      expertId,
    })
  }

  async getContentStats(): Promise<ApiResponse<any>> {
    return request.post('/content-admin', {
      action: 'getContentStats',
    })
  }

  // 微信小程序同步相关
  async getSyncTasks(params?: any): Promise<ApiResponse<any>> {
    return request.post('/system-admin', {
      action: 'getSyncTasks',
      ...params,
    })
  }

  async syncToMiniProgram(data: any): Promise<ApiResponse<any>> {
    return request.post('/system-admin', {
      action: 'syncToMiniProgram',
      ...data,
    })
  }

  async getSyncConfig(): Promise<ApiResponse<any>> {
    return request.post('/system-admin', {
      action: 'getSyncConfig',
    })
  }

  async updateSyncConfig(config: any): Promise<ApiResponse<any>> {
    return request.post('/system-admin', {
      action: 'updateSyncConfig',
      config,
    })
  }

  async getSyncLogs(params?: any): Promise<ApiResponse<any>> {
    return request.post('/system-admin', {
      action: 'getSyncLogs',
      ...params,
    })
  }

  // 🆕 维度管理相关
  async getDimensions(params: any): Promise<ApiResponse<any>> {
    return request.post('/dimension-admin', {
      action: 'getDimensions',
      ...params,
    })
  }

  async createDimension(data: any): Promise<ApiResponse<any>> {
    return request.post('/dimension-admin', {
      action: 'createDimension',
      ...data,
    })
  }

  async updateDimension(data: any): Promise<ApiResponse<any>> {
    return request.post('/dimension-admin', {
      action: 'updateDimension',
      ...data,
    })
  }

  async deleteDimension(dimensionId: string): Promise<ApiResponse<void>> {
    return request.post('/dimension-admin', {
      action: 'deleteDimension',
      dimensionId,
    })
  }

  async getDimensionStats(): Promise<ApiResponse<any>> {
    return request.post('/dimension-admin', {
      action: 'getDimensionStats',
    })
  }

  // 🆕 综合报告管理相关
  async getComprehensiveReports(params: any): Promise<ApiResponse<any>> {
    return request.post('/report-admin', {
      action: 'getComprehensiveReports',
      ...params,
    })
  }

  async getComprehensiveReport(reportId: string): Promise<ApiResponse<any>> {
    return request.post('/report-admin', {
      action: 'getComprehensiveReport',
      reportId,
    })
  }

  async deleteComprehensiveReport(reportId: string): Promise<ApiResponse<void>> {
    return request.post('/report-admin', {
      action: 'deleteComprehensiveReport',
      reportId,
    })
  }

  async batchDeleteComprehensiveReports(reportIds: string[]): Promise<ApiResponse<void>> {
    return request.post('/report-admin', {
      action: 'batchDeleteComprehensiveReports',
      reportIds,
    })
  }

  async getReportStats(): Promise<ApiResponse<any>> {
    return request.post('/report-admin', {
      action: 'getReportStats',
    })
  }

  // 🆕 智能体配置相关
  async getAIConfig(): Promise<ApiResponse<any>> {
    return request.post('/ai-config-admin', {
      action: 'getAIConfig',
    })
  }

  async saveAIConfig(config: any): Promise<ApiResponse<void>> {
    return request.post('/ai-config-admin', {
      action: 'saveAIConfig',
      ...config,
    })
  }

  async testAIConnection(config: any): Promise<ApiResponse<any>> {
    return request.post('/ai-config-admin', {
      action: 'testConnection',
      ...config,
    })
  }

  async getAIUsageStats(): Promise<ApiResponse<any>> {
    return request.post('/ai-config-admin', {
      action: 'getUsageStats',
    })
  }

  // 🆕 激活码管理相关
  async getActivationCodes(params: any): Promise<ApiResponse<any>> {
    return request.post('/activation-code', {
      action: 'getList',
      ...params,
    })
  }

  async generateActivationCodes(data: any): Promise<ApiResponse<any>> {
    return request.post('/activation-code', {
      action: 'generate',
      ...data,
    })
  }

  async getActivationCodeStats(params: any): Promise<ApiResponse<any>> {
    return request.post('/activation-code', {
      action: 'getStats',
      ...params,
    })
  }

  async exportActivationCodes(params: any): Promise<ApiResponse<any>> {
    return request.post('/activation-code', {
      action: 'exportCodes',
      ...params,
    })
  }

  async deleteActivationCode(codeId: string): Promise<ApiResponse<void>> {
    return request.post('/activation-code', {
      action: 'delete',
      codeId,
    })
  }

  async validateActivationCode(code: string): Promise<ApiResponse<any>> {
    return request.post('/activation-code', {
      action: 'validate',
      code,
    })
  }

  // 🆕 经销商管理相关
  async getDistributors(params: any): Promise<ApiResponse<any>> {
    return request.post('/distributor-admin', {
      action: 'getDistributors',
      ...params,
    })
  }

  async createDistributor(data: any): Promise<ApiResponse<any>> {
    return request.post('/distributor-admin', {
      action: 'createDistributor',
      ...data,
    })
  }

  async updateDistributor(data: any): Promise<ApiResponse<any>> {
    return request.post('/distributor-admin', {
      action: 'updateDistributor',
      ...data,
    })
  }

  async deleteDistributor(distributorId: string): Promise<ApiResponse<void>> {
    return request.post('/distributor-admin', {
      action: 'deleteDistributor',
      distributorId,
    })
  }

  async getDistributorStats(distributorId: string, params: any): Promise<ApiResponse<any>> {
    return request.post('/distributor-admin', {
      action: 'getDistributorStats',
      distributorId,
      ...params,
    })
  }
}

export const adminAPI = new AdminAPI()

// 通用API响应类型
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// 分页参数
export interface PaginationParams {
  page: number
  pageSize: number
}

// 分页响应
export interface PaginationResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

// 用户管理相关
export interface UserListParams extends PaginationParams {
  keyword?: string
  status?: string
  startDate?: string
  endDate?: string
}

export interface UserInfo {
  id: string
  openid: string
  displayName: string
  avatar: string
  phone: string
  age: number
  province: string
  city: string
  registeredAt: string
  lastActiveAt: string
  status: 'active' | 'inactive' | 'banned'
  totalAttempts: number
  completedAttempts: number
  totalSpent: number
}

export type UserListResponse = ApiResponse<PaginationResponse<UserInfo>>

// 新闻管理相关
export interface NewsListParams extends PaginationParams {
  keyword?: string
  status?: 'draft' | 'published' | 'archived'
  startDate?: string
  endDate?: string
}

export interface NewsInfo {
  id: string
  title: string
  content: string
  summary: string
  coverImage: string
  author: string
  authorId: string
  status: 'draft' | 'published' | 'archived'
  tags: string[]
  viewCount: number
  publishTime?: string
  createdAt: string
  updatedAt: string
}

export interface NewsCreateData {
  title: string
  content: string
  summary: string
  coverImage?: string
  tags?: string[]
  publishTime?: string
}

export interface NewsUpdateData extends Partial<NewsCreateData> {
  status?: 'draft' | 'published' | 'archived'
}

export type NewsListResponse = ApiResponse<PaginationResponse<NewsInfo>>

// 问卷管理相关
export interface PaperListParams extends PaginationParams {
  keyword?: string
  category?: string
  status?: 'draft' | 'published' | 'archived'
}

export interface PaperInfo {
  id: string
  title: string
  description: string
  category: string
  difficulty: number
  estimatedTime: number
  questionCount: number
  price: number
  status: 'draft' | 'published' | 'archived'
  version: number
  createdAt: string
  updatedAt: string
}

export type PaperListResponse = ApiResponse<PaginationResponse<PaperInfo>>

// 订单管理相关
export interface OrderListParams extends PaginationParams {
  keyword?: string
  status?: 'pending' | 'paid' | 'cancelled' | 'refunded'
  startDate?: string
  endDate?: string
}

export interface OrderInfo {
  id: string
  userId: string
  userName: string
  paperId: string
  paperTitle: string
  amount: number
  status: 'pending' | 'paid' | 'cancelled' | 'refunded'
  paymentMethod: string
  transactionId?: string
  createdAt: string
  paidAt?: string
  refundedAt?: string
}

export type OrderListResponse = ApiResponse<PaginationResponse<OrderInfo>>

// 数据分析相关
export interface AnalyticsParams {
  type: 'dashboard' | 'user' | 'revenue' | 'test'
  startDate: string
  endDate: string
  dimensions?: string[]
}

export interface DashboardData {
  keyMetrics: {
    totalUsers: number
    activeUsers: number
    totalRevenue: number
    totalOrders: number
    conversionRate: number
  }
  trends: {
    userGrowth: ChartData
    revenueGrowth: ChartData
    testCompletion: ChartData
  }
  realtimeStats: {
    onlineUsers: number
    todayRegistrations: number
    todayOrders: number
    todayRevenue: number
  }
}

export interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
    backgroundColor?: string
    borderColor?: string
  }[]
}

export type AnalyticsResponse = ApiResponse<DashboardData>

// AI Agent相关
export interface AIAnalysisParams {
  type: 'behavior' | 'preference' | 'prediction' | 'insight'
  userId?: string
  timeRange: {
    start: string
    end: string
  }
  context?: any
}

export interface AIAnalysisResult {
  type: string
  confidence: number
  insights: AIInsight[]
  recommendations: string[]
  data: any
  processingTime: number
  timestamp: string
}

export interface AIInsight {
  id: string
  title: string
  description: string
  confidence: number
  category: string
  data?: Array<{
    key: string
    label: string
    value: string
  }>
  recommendations?: string[]
  timestamp: Date
}

// 系统配置相关
export interface SystemConfig {
  siteName: string
  siteDescription: string
  contactEmail: string
  maintenanceMode: boolean
  allowRegistration: boolean
  defaultUserRole: string
  maxUploadSize: number
  allowedFileTypes: string[]
  emailSettings: {
    smtpHost: string
    smtpPort: number
    smtpUser: string
    smtpPassword: string
    fromEmail: string
  }
  paymentSettings: {
    wechatPayEnabled: boolean
    alipayEnabled: boolean
    testMode: boolean
  }
  aiSettings: {
    enabled: boolean
    apiUrl: string
    apiKey: string
    maxRequestsPerDay: number
  }
}

// 操作日志相关
export interface OperationLog {
  id: string
  adminId: string
  adminName: string
  action: string
  resource: string
  details: any
  ip: string
  userAgent: string
  timestamp: string
}

export interface LogListParams extends PaginationParams {
  adminId?: string
  action?: string
  resource?: string
  startDate?: string
  endDate?: string
}

export type LogListResponse = ApiResponse<PaginationResponse<OperationLog>>

// 文件上传相关
export interface UploadResponse {
  url: string
  fileId: string
  fileName: string
  fileSize: number
  mimeType: string
}

// 导出任务相关
export interface ExportTask {
  id: string
  type: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  progress: number
  downloadUrl?: string
  createdAt: string
  completedAt?: string
  error?: string
}

export interface ExportParams {
  type: 'users' | 'orders' | 'news' | 'tests' | 'analytics'
  params: any
  filters?: any
}

export type ExportTaskResponse = ApiResponse<ExportTask>

// 通知相关
export interface NotificationInfo {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  read: boolean
  createdAt: string
  data?: any
}

export interface NotificationListParams extends PaginationParams {
  read?: boolean
  type?: string
}

export type NotificationListResponse = ApiResponse<PaginationResponse<NotificationInfo>>

// 统计数据相关
export interface StatisticsData {
  totalUsers: number
  activeUsers: number
  newUsersToday: number
  totalTests: number
  completedTests: number
  totalRevenue: number
  todayRevenue: number
  conversionRate: number
}

// 错误响应
export interface ErrorResponse {
  success: false
  error: string
  code?: string
  details?: any
}

// 批量操作
export interface BatchOperation {
  action: 'delete' | 'update' | 'export'
  ids: string[]
  data?: any
}

export interface BatchOperationResult {
  success: boolean
  processed: number
  failed: number
  errors?: Array<{
    id: string
    error: string
  }>
}

// WebSocket消息类型
export interface WebSocketMessage {
  type: 'notification' | 'update' | 'heartbeat'
  data: any
  timestamp: string
}

// 搜索建议
export interface SearchSuggestion {
  text: string
  type: 'user' | 'news' | 'test' | 'order'
  count: number
}

export type SearchSuggestionsResponse = ApiResponse<SearchSuggestion[]>
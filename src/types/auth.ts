// 登录凭据类型
export interface LoginCredentials {
  loginType: 'password' | 'wechat'
  username?: string
  password?: string
  wechatCode?: string
}

// 管理员信息
export interface AdminInfo {
  id: string
  username: string
  name: string
  email: string
  avatar: string
  role: 'super_admin' | 'admin' | 'editor' | 'viewer'
  permissions: string[]
  createdAt: string
  lastLoginAt: string
}

// 登录响应
export interface LoginResponse {
  success: boolean
  token?: string
  adminInfo?: AdminInfo
  error?: string
}

// Token验证响应
export interface TokenVerifyResponse {
  success: boolean
  adminInfo?: AdminInfo
  error?: string
}

// 权限定义
export interface Permission {
  id: string
  name: string
  code: string
  description: string
  resource: string
  actions: string[]
}

// 角色定义
export interface Role {
  id: string
  name: string
  code: string
  description: string
  permissions: Permission[]
  isSystem: boolean
  createdAt: string
}

// 管理员创建数据
export interface AdminCreateData {
  username: string
  name: string
  email: string
  password: string
  role: string
  permissions?: string[]
  wechatOpenId?: string
}

// 管理员更新数据
export interface AdminUpdateData {
  name?: string
  email?: string
  avatar?: string
  role?: string
  permissions?: string[]
  status?: 'active' | 'inactive'
}

// 密码修改数据
export interface PasswordChangeData {
  oldPassword: string
  newPassword: string
  confirmPassword: string
}

// 管理员列表参数
export interface AdminListParams {
  page: number
  pageSize: number
  keyword?: string
  role?: string
  status?: 'active' | 'inactive'
}

// 权限检查结果
export interface PermissionCheckResult {
  hasPermission: boolean
  missingPermissions?: string[]
}

// 登录日志
export interface LoginLog {
  id: string
  adminId: string
  adminName: string
  loginType: 'password' | 'wechat'
  ip: string
  userAgent: string
  status: 'success' | 'failed'
  failReason?: string
  loginTime: string
}

// 会话信息
export interface SessionInfo {
  token: string
  adminId: string
  loginTime: string
  lastActiveTime: string
  ip: string
  userAgent: string
  isActive: boolean
}

// 二维码登录状态
export interface QRCodeLoginStatus {
  qrCodeId: string
  status: 'waiting' | 'scanned' | 'confirmed' | 'expired' | 'cancelled'
  adminInfo?: AdminInfo
  token?: string
  expireTime: string
}

// 微信登录回调数据
export interface WechatLoginCallback {
  code: string
  state: string
}

// 权限树节点
export interface PermissionTreeNode {
  id: string
  label: string
  code: string
  children?: PermissionTreeNode[]
  checked?: boolean
  indeterminate?: boolean
}

// 操作权限映射
export const PERMISSION_ACTIONS = {
  // 用户管理
  USER_VIEW: 'user:view',
  USER_CREATE: 'user:create',
  USER_UPDATE: 'user:update',
  USER_DELETE: 'user:delete',
  USER_EXPORT: 'user:export',
  
  // 内容管理
  CONTENT_VIEW: 'content:view',
  CONTENT_CREATE: 'content:create',
  CONTENT_UPDATE: 'content:update',
  CONTENT_DELETE: 'content:delete',
  CONTENT_PUBLISH: 'content:publish',
  
  // 题库管理
  PAPER_VIEW: 'paper:view',
  PAPER_CREATE: 'paper:create',
  PAPER_UPDATE: 'paper:update',
  PAPER_DELETE: 'paper:delete',
  PAPER_PUBLISH: 'paper:publish',
  
  // 订单管理
  ORDER_VIEW: 'order:view',
  ORDER_UPDATE: 'order:update',
  ORDER_REFUND: 'order:refund',
  ORDER_EXPORT: 'order:export',
  
  // 数据分析
  ANALYTICS_VIEW: 'analytics:view',
  ANALYTICS_EXPORT: 'analytics:export',
  
  // 系统管理
  SYSTEM_CONFIG: 'system:config',
  SYSTEM_LOG: 'system:log',
  SYSTEM_BACKUP: 'system:backup',
  
  // 管理员管理
  ADMIN_VIEW: 'admin:view',
  ADMIN_CREATE: 'admin:create',
  ADMIN_UPDATE: 'admin:update',
  ADMIN_DELETE: 'admin:delete',
  
  // 角色权限管理
  ROLE_VIEW: 'role:view',
  ROLE_CREATE: 'role:create',
  ROLE_UPDATE: 'role:update',
  ROLE_DELETE: 'role:delete'
} as const

// 角色权限预设
export const ROLE_PERMISSIONS = {
  super_admin: Object.values(PERMISSION_ACTIONS),
  admin: [
    PERMISSION_ACTIONS.USER_VIEW,
    PERMISSION_ACTIONS.USER_UPDATE,
    PERMISSION_ACTIONS.USER_EXPORT,
    PERMISSION_ACTIONS.CONTENT_VIEW,
    PERMISSION_ACTIONS.CONTENT_CREATE,
    PERMISSION_ACTIONS.CONTENT_UPDATE,
    PERMISSION_ACTIONS.CONTENT_PUBLISH,
    PERMISSION_ACTIONS.PAPER_VIEW,
    PERMISSION_ACTIONS.PAPER_CREATE,
    PERMISSION_ACTIONS.PAPER_UPDATE,
    PERMISSION_ACTIONS.PAPER_PUBLISH,
    PERMISSION_ACTIONS.ORDER_VIEW,
    PERMISSION_ACTIONS.ORDER_UPDATE,
    PERMISSION_ACTIONS.ORDER_EXPORT,
    PERMISSION_ACTIONS.ANALYTICS_VIEW,
    PERMISSION_ACTIONS.ANALYTICS_EXPORT
  ],
  editor: [
    PERMISSION_ACTIONS.USER_VIEW,
    PERMISSION_ACTIONS.CONTENT_VIEW,
    PERMISSION_ACTIONS.CONTENT_CREATE,
    PERMISSION_ACTIONS.CONTENT_UPDATE,
    PERMISSION_ACTIONS.PAPER_VIEW,
    PERMISSION_ACTIONS.PAPER_CREATE,
    PERMISSION_ACTIONS.PAPER_UPDATE,
    PERMISSION_ACTIONS.ORDER_VIEW,
    PERMISSION_ACTIONS.ANALYTICS_VIEW
  ],
  viewer: [
    PERMISSION_ACTIONS.USER_VIEW,
    PERMISSION_ACTIONS.CONTENT_VIEW,
    PERMISSION_ACTIONS.PAPER_VIEW,
    PERMISSION_ACTIONS.ORDER_VIEW,
    PERMISSION_ACTIONS.ANALYTICS_VIEW
  ]
} as const
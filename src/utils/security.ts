/**
 * 安全工具集
 */

// XSS 防护
export class XSSProtection {
  // HTML 实体编码
  static escapeHtml(text: string): string {
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
  }

  // 清理 HTML 内容
  static sanitizeHtml(html: string): string {
    const div = document.createElement('div')
    div.innerHTML = html
    
    // 移除危险标签
    const dangerousTags = ['script', 'iframe', 'object', 'embed', 'form', 'input']
    dangerousTags.forEach(tag => {
      const elements = div.querySelectorAll(tag)
      elements.forEach(el => el.remove())
    })
    
    // 移除危险属性
    const dangerousAttrs = ['onclick', 'onload', 'onerror', 'onmouseover', 'onfocus', 'onblur']
    const allElements = div.querySelectorAll('*')
    allElements.forEach(el => {
      dangerousAttrs.forEach(attr => {
        if (el.hasAttribute(attr)) {
          el.removeAttribute(attr)
        }
      })
      
      // 清理 href 和 src 属性中的 javascript:
      const href = el.getAttribute('href')
      if (href && href.toLowerCase().startsWith('javascript:')) {
        el.removeAttribute('href')
      }
      
      const src = el.getAttribute('src')
      if (src && src.toLowerCase().startsWith('javascript:')) {
        el.removeAttribute('src')
      }
    })
    
    return div.innerHTML
  }

  // 验证 URL 安全性
  static isUrlSafe(url: string): boolean {
    try {
      const urlObj = new URL(url)
      
      // 检查协议
      const allowedProtocols = ['http:', 'https:', 'mailto:', 'tel:']
      if (!allowedProtocols.includes(urlObj.protocol)) {
        return false
      }
      
      // 检查是否包含危险字符
      const dangerousPatterns = [
        /javascript:/i,
        /data:/i,
        /vbscript:/i,
        /<script/i,
        /on\w+=/i
      ]
      
      return !dangerousPatterns.some(pattern => pattern.test(url))
    } catch {
      return false
    }
  }
}

// CSRF 防护
export class CSRFProtection {
  private static tokenKey = 'csrf-token'
  
  // 获取 CSRF Token
  static getToken(): string {
    return sessionStorage.getItem(this.tokenKey) || this.generateToken()
  }
  
  // 生成新的 CSRF Token
  static generateToken(): string {
    const token = this.randomString(32)
    sessionStorage.setItem(this.tokenKey, token)
    return token
  }
  
  // 验证 CSRF Token
  static validateToken(token: string): boolean {
    const storedToken = sessionStorage.getItem(this.tokenKey)
    return storedToken === token
  }
  
  // 为请求添加 CSRF Token
  static addTokenToHeaders(headers: Record<string, string> = {}): Record<string, string> {
    return {
      ...headers,
      'X-CSRF-Token': this.getToken()
    }
  }
  
  private static randomString(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let result = ''
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  }
}

// 输入验证
export class InputValidator {
  // 邮箱验证
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }
  
  // 手机号验证
  static isValidPhone(phone: string): boolean {
    const phoneRegex = /^1[3-9]\d{9}$/
    return phoneRegex.test(phone)
  }
  
  // 密码强度验证
  static validatePassword(password: string): {
    isValid: boolean
    errors: string[]
  } {
    const errors: string[] = []
    
    if (password.length < 8) {
      errors.push('密码长度至少8位')
    }
    
    if (!/[a-z]/.test(password)) {
      errors.push('密码必须包含小写字母')
    }
    
    if (!/[A-Z]/.test(password)) {
      errors.push('密码必须包含大写字母')
    }
    
    if (!/\d/.test(password)) {
      errors.push('密码必须包含数字')
    }
    
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('密码必须包含特殊字符')
    }
    
    return {
      isValid: errors.length === 0,
      errors
    }
  }
  
  // SQL 注入检测
  static hasSQLInjection(input: string): boolean {
    const sqlPatterns = [
      /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/i,
      /('|(\\')|(;)|(\\;)|(\|)|(\*)|(%)|(<)|(>)|(\{)|(\})|(\[)|(\]))/i,
      /((\%3C)|(<)).*script.*((\%3E)|(>))/i,
      /((\\%3D)|(=))[^\\n]*((\\%27)|(\\')|(\\%3B)|(;))/i
    ]
    
    return sqlPatterns.some(pattern => pattern.test(input))
  }
  
  // 文件类型验证
  static isValidFileType(fileName: string, allowedTypes: string[]): boolean {
    const extension = fileName.split('.').pop()?.toLowerCase()
    return extension ? allowedTypes.includes(extension) : false
  }
  
  // 文件大小验证
  static isValidFileSize(fileSize: number, maxSizeMB: number): boolean {
    const maxSizeBytes = maxSizeMB * 1024 * 1024
    return fileSize <= maxSizeBytes
  }
}

// 内容安全策略
export class ContentSecurityPolicy {
  // 设置 CSP 头部
  static setCSPHeaders(): void {
    const meta = document.createElement('meta')
    meta.httpEquiv = 'Content-Security-Policy'
    meta.content = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self' data:",
      // 允许腾讯云 API 请求（云开发、认证等）
      "connect-src 'self' https://*.tencentcloudapi.com https://*.tcb-api.tencentcloudapi.com https://*.myqcloud.com https://*.cloudbase.net https://*.run.tcloudbase.com https://*.tencentcloud.com https://*.tcloudbaseapp.com https://api.weixin.qq.com",
      "base-uri 'self'",
      "form-action 'self'"
    ].join('; ')
    
    // frame-ancestors 需要通过HTTP头设置，不能通过meta标签
    
    document.head.appendChild(meta)
  }
  
  // 检查资源是否符合 CSP
  static isResourceAllowed(url: string, type: 'script' | 'style' | 'img' | 'font'): boolean {
    try {
      const urlObj = new URL(url)
      
      // 检查协议
      if (!['http:', 'https:', 'data:'].includes(urlObj.protocol)) {
        return false
      }
      
      // 检查域名（这里简化处理，实际应该根据 CSP 策略）
      if (urlObj.origin !== window.location.origin && !urlObj.protocol.startsWith('data:')) {
        console.warn(`Resource from external origin may be blocked by CSP: ${url}`)
      }
      
      return true
    } catch {
      return false
    }
  }
}

// 会话安全
export class SessionSecurity {
  private static readonly SESSION_TIMEOUT = 30 * 60 * 1000 // 30分钟
  private static readonly ACTIVITY_KEY = 'last-activity'
  
  // 更新活动时间
  static updateActivity(): void {
    localStorage.setItem(this.ACTIVITY_KEY, Date.now().toString())
  }
  
  // 检查会话是否过期
  static isSessionExpired(): boolean {
    const lastActivity = localStorage.getItem(this.ACTIVITY_KEY)
    if (!lastActivity) {
      return true
    }
    
    const timeSinceActivity = Date.now() - parseInt(lastActivity)
    return timeSinceActivity > this.SESSION_TIMEOUT
  }
  
  // 清理会话
  static clearSession(): void {
    localStorage.removeItem(this.ACTIVITY_KEY)
    sessionStorage.clear()
  }
  
  // 初始化会话监控
  static initSessionMonitoring(): void {
    // 监听用户活动
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart']
    events.forEach(event => {
      document.addEventListener(event, () => {
        this.updateActivity()
      }, { passive: true })
    })
    
    // 定期检查会话状态
    setInterval(() => {
      if (this.isSessionExpired()) {
        this.handleSessionExpired()
      }
    }, 60000) // 每分钟检查一次
  }
  
  private static handleSessionExpired(): void {
    this.clearSession()
    
    // 通知用户会话过期
    if (window.location.pathname !== '/login') {
      alert('会话已过期，请重新登录')
      window.location.href = '/login'
    }
  }
}

// 安全工具初始化
export function initSecurity(): void {
  // 设置 CSP
  ContentSecurityPolicy.setCSPHeaders()
  
  // 初始化会话监控
  SessionSecurity.initSessionMonitoring()
  
  // 生成 CSRF Token
  CSRFProtection.generateToken()
  
  // 禁用右键菜单（可选）
  if (process.env.NODE_ENV === 'production') {
    document.addEventListener('contextmenu', (e) => {
      e.preventDefault()
    })
    
    // 禁用 F12 开发者工具（可选）
    document.addEventListener('keydown', (e) => {
      if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I')) {
        e.preventDefault()
      }
    })
  }
}

// 所有类已经通过 export class 导出，无需重复导出
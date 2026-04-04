/**
 * 缓存管理工具
 */

interface CacheItem<T> {
  data: T
  timestamp: number
  expiry: number
}

interface CacheOptions {
  ttl?: number // 生存时间（毫秒）
  maxSize?: number // 最大缓存项数
  storage?: 'memory' | 'localStorage' | 'sessionStorage'
}

class CacheManager<T = any> {
  private cache = new Map<string, CacheItem<T>>()
  private options: Required<CacheOptions>
  private accessOrder = new Map<string, number>() // LRU 访问顺序

  constructor(options: CacheOptions = {}) {
    this.options = {
      ttl: 5 * 60 * 1000, // 默认5分钟
      maxSize: 100, // 默认最多100项
      storage: 'memory',
      ...options
    }
  }

  // 设置缓存
  set(key: string, data: T, ttl?: number): void {
    const expiry = Date.now() + (ttl || this.options.ttl)
    const item: CacheItem<T> = {
      data,
      timestamp: Date.now(),
      expiry
    }

    // 如果超过最大大小，删除最久未访问的项
    if (this.cache.size >= this.options.maxSize) {
      this.evictLRU()
    }

    this.cache.set(key, item)
    this.accessOrder.set(key, Date.now())

    // 如果使用持久化存储
    if (this.options.storage !== 'memory') {
      this.persistToStorage(key, item)
    }
  }

  // 获取缓存
  get(key: string): T | null {
    let item = this.cache.get(key)

    // 如果内存中没有，尝试从持久化存储中获取
    if (!item && this.options.storage !== 'memory') {
      item = this.loadFromStorage(key)
      if (item) {
        this.cache.set(key, item)
      }
    }

    if (!item) {
      return null
    }

    // 检查是否过期
    if (Date.now() > item.expiry) {
      this.delete(key)
      return null
    }

    // 更新访问时间
    this.accessOrder.set(key, Date.now())
    return item.data
  }

  // 删除缓存
  delete(key: string): boolean {
    const deleted = this.cache.delete(key)
    this.accessOrder.delete(key)

    if (this.options.storage !== 'memory') {
      this.removeFromStorage(key)
    }

    return deleted
  }

  // 清空缓存
  clear(): void {
    this.cache.clear()
    this.accessOrder.clear()

    if (this.options.storage !== 'memory') {
      this.clearStorage()
    }
  }

  // 检查缓存是否存在且未过期
  has(key: string): boolean {
    return this.get(key) !== null
  }

  // 获取缓存大小
  size(): number {
    return this.cache.size
  }

  // 获取所有缓存键
  keys(): string[] {
    return Array.from(this.cache.keys())
  }

  // 清理过期缓存
  cleanup(): void {
    const now = Date.now()
    const expiredKeys: string[] = []

    this.cache.forEach((item, key) => {
      if (now > item.expiry) {
        expiredKeys.push(key)
      }
    })

    expiredKeys.forEach(key => this.delete(key))
  }

  // LRU 淘汰策略
  private evictLRU(): void {
    let oldestKey = ''
    let oldestTime = Date.now()

    this.accessOrder.forEach((time, key) => {
      if (time < oldestTime) {
        oldestTime = time
        oldestKey = key
      }
    })

    if (oldestKey) {
      this.delete(oldestKey)
    }
  }

  // 持久化到存储
  private persistToStorage(key: string, item: CacheItem<T>): void {
    try {
      const storage = this.getStorage()
      const storageKey = this.getStorageKey(key)
      storage.setItem(storageKey, JSON.stringify(item))
    } catch (error) {
      console.warn('Failed to persist cache to storage:', error)
    }
  }

  // 从存储加载
  private loadFromStorage(key: string): CacheItem<T> | null {
    try {
      const storage = this.getStorage()
      const storageKey = this.getStorageKey(key)
      const data = storage.getItem(storageKey)
      
      if (data) {
        return JSON.parse(data) as CacheItem<T>
      }
    } catch (error) {
      console.warn('Failed to load cache from storage:', error)
    }
    
    return null
  }

  // 从存储删除
  private removeFromStorage(key: string): void {
    try {
      const storage = this.getStorage()
      const storageKey = this.getStorageKey(key)
      storage.removeItem(storageKey)
    } catch (error) {
      console.warn('Failed to remove cache from storage:', error)
    }
  }

  // 清空存储
  private clearStorage(): void {
    try {
      const storage = this.getStorage()
      const prefix = this.getStorageKey('')
      
      const keysToRemove: string[] = []
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i)
        if (key && key.startsWith(prefix)) {
          keysToRemove.push(key)
        }
      }
      
      keysToRemove.forEach(key => storage.removeItem(key))
    } catch (error) {
      console.warn('Failed to clear cache storage:', error)
    }
  }

  // 获取存储对象
  private getStorage(): Storage {
    switch (this.options.storage) {
      case 'localStorage':
        return localStorage
      case 'sessionStorage':
        return sessionStorage
      default:
        throw new Error('Invalid storage type for persistent cache')
    }
  }

  // 获取存储键
  private getStorageKey(key: string): string {
    return `cache_${key}`
  }
}

// 创建不同类型的缓存实例
export const memoryCache = new CacheManager({
  storage: 'memory',
  ttl: 5 * 60 * 1000, // 5分钟
  maxSize: 50
})

export const sessionCache = new CacheManager({
  storage: 'sessionStorage',
  ttl: 30 * 60 * 1000, // 30分钟
  maxSize: 100
})

export const persistentCache = new CacheManager({
  storage: 'localStorage',
  ttl: 24 * 60 * 60 * 1000, // 24小时
  maxSize: 200
})

// API 响应缓存装饰器
export function cacheResponse(
  cache: CacheManager = memoryCache,
  keyGenerator?: (...args: any[]) => string
) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value

    descriptor.value = async function (...args: any[]) {
      // 生成缓存键
      const cacheKey = keyGenerator 
        ? keyGenerator(...args)
        : `${propertyKey}_${JSON.stringify(args)}`

      // 尝试从缓存获取
      const cachedResult = cache.get(cacheKey)
      if (cachedResult !== null) {
        return cachedResult
      }

      // 执行原方法
      const result = await originalMethod.apply(this, args)

      // 缓存结果
      cache.set(cacheKey, result)

      return result
    }

    return descriptor
  }
}

// 定期清理过期缓存
setInterval(() => {
  memoryCache.cleanup()
  sessionCache.cleanup()
  persistentCache.cleanup()
}, 60000) // 每分钟清理一次

export default CacheManager
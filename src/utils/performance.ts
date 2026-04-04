/**
 * 性能监控工具
 */

interface PerformanceMetrics {
  loadTime: number
  domContentLoaded: number
  firstPaint: number
  firstContentfulPaint: number
  largestContentfulPaint: number
  firstInputDelay: number
  cumulativeLayoutShift: number
}

class PerformanceMonitor {
  private metrics: Partial<PerformanceMetrics> = {}
  private observers: PerformanceObserver[] = []

  constructor() {
    this.init()
  }

  private init() {
    // 监听页面加载性能
    this.observeNavigation()
    
    // 监听绘制性能
    this.observePaint()
    
    // 监听布局偏移
    this.observeLayoutShift()
    
    // 监听首次输入延迟
    this.observeFirstInputDelay()
    
    // 监听最大内容绘制
    this.observeLargestContentfulPaint()
  }

  private observeNavigation() {
    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      
      this.metrics.loadTime = navigation.loadEventEnd - navigation.loadEventStart
      this.metrics.domContentLoaded = navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart
      
      this.reportMetrics()
    })
  }

  private observePaint() {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.name === 'first-paint') {
            this.metrics.firstPaint = entry.startTime
          } else if (entry.name === 'first-contentful-paint') {
            this.metrics.firstContentfulPaint = entry.startTime
          }
        }
        this.reportMetrics()
      })
      
      observer.observe({ entryTypes: ['paint'] })
      this.observers.push(observer)
    }
  }

  private observeLayoutShift() {
    if ('PerformanceObserver' in window) {
      let clsValue = 0
      
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!(entry as any).hadRecentInput) {
            clsValue += (entry as any).value
          }
        }
        this.metrics.cumulativeLayoutShift = clsValue
        this.reportMetrics()
      })
      
      observer.observe({ entryTypes: ['layout-shift'] })
      this.observers.push(observer)
    }
  }

  private observeFirstInputDelay() {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          this.metrics.firstInputDelay = (entry as any).processingStart - entry.startTime
        }
        this.reportMetrics()
      })
      
      observer.observe({ entryTypes: ['first-input'] })
      this.observers.push(observer)
    }
  }

  private observeLargestContentfulPaint() {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const lastEntry = entries[entries.length - 1]
        this.metrics.largestContentfulPaint = lastEntry.startTime
        this.reportMetrics()
      })
      
      observer.observe({ entryTypes: ['largest-contentful-paint'] })
      this.observers.push(observer)
    }
  }

  private reportMetrics() {
    // 发送性能数据到服务器
    if (this.shouldReport()) {
      this.sendMetrics()
    }
  }

  private shouldReport(): boolean {
    // 检查是否有足够的指标数据
    const requiredMetrics = ['loadTime', 'firstContentfulPaint']
    return requiredMetrics.every(metric => this.metrics[metric as keyof PerformanceMetrics] !== undefined)
  }

  private async sendMetrics() {
    // 在开发环境中不发送性能数据，只记录到控制台
    if (import.meta.env.DEV) {
      console.log('Performance metrics (dev mode):', this.metrics)
      return
    }

    try {
      const data = {
        ...this.metrics,
        url: window.location.href,
        userAgent: navigator.userAgent,
        timestamp: Date.now()
      }

      // 使用 sendBeacon 或 fetch 发送数据
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/performance', JSON.stringify(data))
      } else {
        fetch('/api/performance', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        }).catch(() => {
          // 忽略发送失败
        })
      }
    } catch (error) {
      console.warn('Failed to send performance metrics:', error)
    }
  }

  // 获取当前性能指标
  getMetrics(): Partial<PerformanceMetrics> {
    return { ...this.metrics }
  }

  // 清理观察器
  disconnect() {
    this.observers.forEach(observer => observer.disconnect())
    this.observers = []
  }

  // 手动记录自定义性能指标
  mark(name: string) {
    if ('performance' in window && 'mark' in performance) {
      performance.mark(name)
    }
  }

  // 测量两个标记之间的时间
  measure(name: string, startMark: string, endMark?: string) {
    if ('performance' in window && 'measure' in performance) {
      performance.measure(name, startMark, endMark)
      
      const measures = performance.getEntriesByName(name, 'measure')
      if (measures.length > 0) {
        const measure = measures[measures.length - 1]
        return measure.duration
      }
    }
    return 0
  }
}

// 创建全局实例
export const performanceMonitor = new PerformanceMonitor()

// 页面可见性变化监听
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    performanceMonitor.mark('page-hidden')
  } else {
    performanceMonitor.mark('page-visible')
  }
})

// 页面卸载时清理
window.addEventListener('beforeunload', () => {
  performanceMonitor.disconnect()
})

export default PerformanceMonitor
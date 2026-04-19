import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'

import App from './App.vue'
import router from './router'
import './styles/index.css'
import { initSecurity } from './utils/security'
import { performanceMonitor } from './utils/performance'
import { initCloud } from './utils/cloud'

// 初始化安全工具
initSecurity()

// 初始化云开发
initCloud().then(() => {
  console.log('[App] 云开发初始化成功')
}).catch((err) => {
  console.error('[App] 云开发初始化失败:', err)
})

// 开始性能监控
performanceMonitor.mark('app-start')

const app = createApp(App)

// 注册Element Plus图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 全局错误处理
app.config.errorHandler = (err, instance, info) => {
  console.error('Global error:', err, info)
  
  // 发送错误报告到服务器
  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/errors', JSON.stringify({
      error: err.toString(),
      info,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: Date.now()
    }))
  }
}

app.use(createPinia())
app.use(router)
app.use(ElementPlus)

app.mount('#app')

performanceMonitor.mark('app-mounted')
performanceMonitor.measure('app-init-time', 'app-start', 'app-mounted')
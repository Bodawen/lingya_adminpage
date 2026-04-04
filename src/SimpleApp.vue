<template>
  <div id="app">
    <div class="welcome-container">
      <h1 class="title">🎯 AISN管理后台</h1>
      <p class="subtitle">职业测评小程序管理系统</p>
      
      <div class="test-section">
        <el-button type="primary" size="large" @click="showMessage">
          <el-icon><Check /></el-icon>
          测试按钮
        </el-button>
        
        <el-button type="success" size="large" @click="goToLogin">
          <el-icon><User /></el-icon>
          进入登录页面
        </el-button>
      </div>
      
      <div class="status-info">
        <el-alert
          title="系统状态正常"
          type="success"
          description="基础环境已经正常工作，Vue3 + Element Plus 已加载完成"
          show-icon
          :closable="false"
        />
      </div>
      
      <div class="feature-list">
        <h3>已完成的功能模块：</h3>
        <ul>
          <li>✅ 项目基础架构搭建</li>
          <li>✅ 管理员身份验证系统</li>
          <li>✅ 权限管理和路由守卫</li>
          <li>✅ 基础布局和导航系统</li>
          <li>✅ 内容管理模块开发</li>
          <li>🔄 正在开发：文件上传和媒体管理</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { Check, User } from '@element-plus/icons-vue'

const showMessage = () => {
  ElMessage.success('系统运行正常！')
}

const goToLogin = () => {
  // 这里可以跳转到登录页面
  ElMessage.info('登录功能开发中...')
}
</script>

<style scoped>
#app {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.welcome-container {
  background: white;
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  text-align: center;
  max-width: 600px;
  width: 100%;
}

.title {
  font-size: 2.5rem;
  color: #2c3e50;
  margin-bottom: 10px;
  font-weight: 700;
}

.subtitle {
  font-size: 1.2rem;
  color: #7f8c8d;
  margin-bottom: 30px;
}

.test-section {
  margin: 30px 0;
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.status-info {
  margin: 30px 0;
}

.feature-list {
  text-align: left;
  margin-top: 30px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 10px;
}

.feature-list h3 {
  color: #2c3e50;
  margin-bottom: 15px;
}

.feature-list ul {
  list-style: none;
  padding: 0;
}

.feature-list li {
  padding: 8px 0;
  font-size: 14px;
  color: #34495e;
}

@media (max-width: 768px) {
  .welcome-container {
    padding: 20px;
  }
  
  .title {
    font-size: 2rem;
  }
  
  .test-section {
    flex-direction: column;
    align-items: center;
  }
  
  .test-section .el-button {
    width: 200px;
  }
}
</style>
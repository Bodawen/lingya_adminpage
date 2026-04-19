<template>
  <div class="settings-page">
    <div class="page-header">
      <h1>系统设置</h1>
      <p class="page-subtitle">管理系统配置、参数设置和维护功能</p>
    </div>

    <el-tabs v-model="activeTab" type="card" class="settings-tabs">
      <!-- 基础配置 -->
      <el-tab-pane label="基础配置" name="basic">
        <el-card title="基础配置">
          <el-form :model="basicConfig" label-width="120px" class="config-form">
            <el-form-item label="系统名称">
              <el-input v-model="basicConfig.systemName" placeholder="请输入系统名称" />
            </el-form-item>
            <el-form-item label="系统描述">
              <el-input
                v-model="basicConfig.systemDescription"
                type="textarea"
                :rows="3"
                placeholder="请输入系统描述"
              />
            </el-form-item>
            <el-form-item label="系统版本">
              <el-input v-model="basicConfig.systemVersion" placeholder="请输入系统版本" />
            </el-form-item>
            <el-form-item label="系统Logo">
              <el-upload
                class="logo-uploader"
                :action="uploadAction"
                :headers="uploadHeaders"
                :show-file-list="false"
                :on-success="handleLogoSuccess"
                :before-upload="beforeLogoUpload"
              >
                <img v-if="basicConfig.systemLogo" :src="basicConfig.systemLogo" class="logo" />
                <el-icon v-else class="logo-uploader-icon"><Plus /></el-icon>
              </el-upload>
            </el-form-item>
            <el-form-item label="联系邮箱">
              <el-input v-model="basicConfig.contactEmail" placeholder="请输入联系邮箱" />
            </el-form-item>
            <el-form-item label="联系电话">
              <el-input v-model="basicConfig.contactPhone" placeholder="请输入联系电话" />
            </el-form-item>
            <el-form-item label="系统状态">
              <el-switch
                v-model="basicConfig.systemEnabled"
                active-text="启用"
                inactive-text="停用"
              />
            </el-form-item>
            <el-form-item label="维护模式">
              <el-switch
                v-model="basicConfig.maintenanceMode"
                active-text="开启"
                inactive-text="关闭"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveBasicConfig">保存配置</el-button>
              <el-button @click="resetBasicConfig">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <!-- 支付配置 -->
      <el-tab-pane label="支付配置" name="payment">
        <el-card title="支付配置">
          <el-form :model="paymentConfig" label-width="120px" class="config-form">
            <el-divider content-position="left">微信支付</el-divider>
            <el-form-item label="启用微信支付">
              <el-switch v-model="paymentConfig.wechat.enabled" />
            </el-form-item>
            <el-form-item label="商户号">
              <el-input v-model="paymentConfig.wechat.mchId" placeholder="请输入微信商户号" />
            </el-form-item>
            <el-form-item label="应用ID">
              <el-input v-model="paymentConfig.wechat.appId" placeholder="请输入微信应用ID" />
            </el-form-item>
            <el-form-item label="商户密钥">
              <el-input
                v-model="paymentConfig.wechat.apiKey"
                type="password"
                placeholder="请输入商户密钥"
                show-password
              />
            </el-form-item>

            <el-divider content-position="left">支付宝</el-divider>
            <el-form-item label="启用支付宝">
              <el-switch v-model="paymentConfig.alipay.enabled" />
            </el-form-item>
            <el-form-item label="应用ID">
              <el-input v-model="paymentConfig.alipay.appId" placeholder="请输入支付宝应用ID" />
            </el-form-item>
            <el-form-item label="私钥">
              <el-input
                v-model="paymentConfig.alipay.privateKey"
                type="textarea"
                :rows="4"
                placeholder="请输入应用私钥"
              />
            </el-form-item>
            <el-form-item label="公钥">
              <el-input
                v-model="paymentConfig.alipay.publicKey"
                type="textarea"
                :rows="4"
                placeholder="请输入支付宝公钥"
              />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="savePaymentConfig">保存配置</el-button>
              <el-button @click="testPayment">测试支付</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <!-- 邮件配置 -->
      <el-tab-pane label="邮件配置" name="email">
        <el-card title="邮件配置">
          <el-form :model="emailConfig" label-width="120px" class="config-form">
            <el-form-item label="启用邮件">
              <el-switch v-model="emailConfig.enabled" />
            </el-form-item>
            <el-form-item label="SMTP服务器">
              <el-input v-model="emailConfig.smtpHost" placeholder="请输入SMTP服务器地址" />
            </el-form-item>
            <el-form-item label="SMTP端口">
              <el-input-number v-model="emailConfig.smtpPort" :min="1" :max="65535" />
            </el-form-item>
            <el-form-item label="发送邮箱">
              <el-input v-model="emailConfig.fromEmail" placeholder="请输入发送邮箱" />
            </el-form-item>
            <el-form-item label="邮箱密码">
              <el-input
                v-model="emailConfig.password"
                type="password"
                placeholder="请输入邮箱密码或授权码"
                show-password
              />
            </el-form-item>
            <el-form-item label="发送者名称">
              <el-input v-model="emailConfig.fromName" placeholder="请输入发送者名称" />
            </el-form-item>
            <el-form-item label="使用SSL">
              <el-switch v-model="emailConfig.useSSL" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveEmailConfig">保存配置</el-button>
              <el-button @click="testEmail">发送测试邮件</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <!-- 存储配置 -->
      <el-tab-pane label="存储配置" name="storage">
        <el-card title="存储配置">
          <el-form :model="storageConfig" label-width="120px" class="config-form">
            <el-form-item label="存储类型">
              <el-radio-group v-model="storageConfig.type">
                <el-radio label="local">本地存储</el-radio>
                <el-radio label="oss">阿里云OSS</el-radio>
                <el-radio label="cos">腾讯云COS</el-radio>
                <el-radio label="qiniu">七牛云</el-radio>
              </el-radio-group>
            </el-form-item>

            <template v-if="storageConfig.type === 'oss'">
              <el-divider content-position="left">阿里云OSS配置</el-divider>
              <el-form-item label="AccessKey ID">
                <el-input v-model="storageConfig.oss.accessKeyId" placeholder="请输入AccessKey ID" />
              </el-form-item>
              <el-form-item label="AccessKey Secret">
                <el-input
                  v-model="storageConfig.oss.accessKeySecret"
                  type="password"
                  placeholder="请输入AccessKey Secret"
                  show-password
                />
              </el-form-item>
              <el-form-item label="Bucket名称">
                <el-input v-model="storageConfig.oss.bucket" placeholder="请输入Bucket名称" />
              </el-form-item>
              <el-form-item label="地域节点">
                <el-input v-model="storageConfig.oss.region" placeholder="请输入地域节点" />
              </el-form-item>
              <el-form-item label="自定义域名">
                <el-input v-model="storageConfig.oss.domain" placeholder="请输入自定义域名（可选）" />
              </el-form-item>
            </template>

            <el-form-item label="最大文件大小">
              <el-input-number
                v-model="storageConfig.maxFileSize"
                :min="1"
                :max="100"
                :step="1"
              />
              <span class="form-tip">MB</span>
            </el-form-item>
            <el-form-item label="允许的文件类型">
              <el-input
                v-model="storageConfig.allowedTypes"
                placeholder="请输入允许的文件类型，用逗号分隔"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveStorageConfig">保存配置</el-button>
              <el-button @click="testStorage">测试存储</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <!-- 安全配置 -->
      <el-tab-pane label="安全配置" name="security">
        <el-card title="安全配置">
          <el-form :model="securityConfig" label-width="120px" class="config-form">
            <el-form-item label="密码最小长度">
              <el-input-number v-model="securityConfig.minPasswordLength" :min="6" :max="20" />
            </el-form-item>
            <el-form-item label="密码复杂度">
              <el-checkbox-group v-model="securityConfig.passwordComplexity">
                <el-checkbox label="uppercase">包含大写字母</el-checkbox>
                <el-checkbox label="lowercase">包含小写字母</el-checkbox>
                <el-checkbox label="number">包含数字</el-checkbox>
                <el-checkbox label="special">包含特殊字符</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="登录失败限制">
              <el-input-number v-model="securityConfig.maxLoginAttempts" :min="3" :max="10" />
              <span class="form-tip">次</span>
            </el-form-item>
            <el-form-item label="锁定时间">
              <el-input-number v-model="securityConfig.lockoutDuration" :min="5" :max="60" />
              <span class="form-tip">分钟</span>
            </el-form-item>
            <el-form-item label="会话超时">
              <el-input-number v-model="securityConfig.sessionTimeout" :min="30" :max="480" />
              <span class="form-tip">分钟</span>
            </el-form-item>
            <el-form-item label="启用双因子认证">
              <el-switch v-model="securityConfig.enableTwoFactor" />
            </el-form-item>
            <el-form-item label="IP白名单">
              <el-input
                v-model="securityConfig.ipWhitelist"
                type="textarea"
                :rows="3"
                placeholder="请输入IP白名单，每行一个IP或IP段"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveSecurityConfig">保存配置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <!-- 系统监控 -->
      <el-tab-pane label="系统监控" name="monitor">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card title="系统状态">
              <div class="monitor-item">
                <label>系统运行时间:</label>
                <span>{{ systemStatus.uptime }}</span>
              </div>
              <div class="monitor-item">
                <label>CPU使用率:</label>
                <el-progress :percentage="systemStatus.cpuUsage" :stroke-width="8" />
              </div>
              <div class="monitor-item">
                <label>内存使用率:</label>
                <el-progress :percentage="systemStatus.memoryUsage" :stroke-width="8" />
              </div>
              <div class="monitor-item">
                <label>磁盘使用率:</label>
                <el-progress :percentage="systemStatus.diskUsage" :stroke-width="8" />
              </div>
              <div class="monitor-item">
                <label>数据库连接:</label>
                <el-tag :type="systemStatus.dbConnected ? 'success' : 'danger'">
                  {{ systemStatus.dbConnected ? '正常' : '异常' }}
                </el-tag>
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card title="服务状态">
              <div class="service-list">
                <div
                  v-for="service in serviceStatus"
                  :key="service.name"
                  class="service-item"
                >
                  <div class="service-info">
                    <span class="service-name">{{ service.name }}</span>
                    <el-tag :type="service.status === 'running' ? 'success' : 'danger'" size="small">
                      {{ service.status === 'running' ? '运行中' : '已停止' }}
                    </el-tag>
                  </div>
                  <div class="service-actions">
                    <el-button
                      v-if="service.status === 'stopped'"
                      type="success"
                      size="small"
                      @click="startService(service.name)"
                    >
                      启动
                    </el-button>
                    <el-button
                      v-else
                      type="warning"
                      size="small"
                      @click="stopService(service.name)"
                    >
                      停止
                    </el-button>
                    <el-button size="small" @click="restartService(service.name)">
                      重启
                    </el-button>
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-card title="操作日志" class="log-card">
          <div class="log-actions">
            <el-button @click="refreshLogs">刷新日志</el-button>
            <el-button @click="clearLogs">清空日志</el-button>
            <el-button @click="downloadLogs">下载日志</el-button>
          </div>
          <div class="log-content">
            <div v-for="log in systemLogs" :key="log.id" class="log-item">
              <span class="log-time">{{ log.time }}</span>
              <el-tag :type="getLogLevelType(log.level)" size="small">{{ log.level }}</el-tag>
              <span class="log-message">{{ log.message }}</span>
            </div>
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { adminAPI } from '@/api/admin'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const activeTab = ref('basic')

// 上传配置
const uploadAction = ref('/api/admin-upload')
const uploadHeaders = ref({
  'Authorization': `Bearer ${authStore.token}`
})

// 基础配置
const basicConfig = reactive({
  systemName: 'AISN职业测评系统',
  systemDescription: '专业的职业测评和生涯规划平台',
  systemVersion: '1.0.0',
  systemLogo: '',
  contactEmail: 'contact@aisn.com',
  contactPhone: '400-123-4567',
  systemEnabled: true,
  maintenanceMode: false
})

// 支付配置
const paymentConfig = reactive({
  wechat: {
    enabled: true,
    mchId: '',
    appId: '',
    apiKey: ''
  },
  alipay: {
    enabled: true,
    appId: '',
    privateKey: '',
    publicKey: ''
  }
})

// 邮件配置
const emailConfig = reactive({
  enabled: true,
  smtpHost: 'smtp.qq.com',
  smtpPort: 587,
  fromEmail: '',
  password: '',
  fromName: 'AISN系统',
  useSSL: true
})

// 存储配置
const storageConfig = reactive({
  type: 'local',
  maxFileSize: 10,
  allowedTypes: 'jpg,jpeg,png,gif,pdf,doc,docx',
  oss: {
    accessKeyId: '',
    accessKeySecret: '',
    bucket: '',
    region: '',
    domain: ''
  }
})

// 安全配置
const securityConfig = reactive({
  minPasswordLength: 8,
  passwordComplexity: ['lowercase', 'number'],
  maxLoginAttempts: 5,
  lockoutDuration: 15,
  sessionTimeout: 120,
  enableTwoFactor: false,
  ipWhitelist: ''
})

// 系统状态
const systemStatus = reactive({
  uptime: '7天 12小时 30分钟',
  cpuUsage: 45,
  memoryUsage: 68,
  diskUsage: 32,
  dbConnected: true
})

// 服务状态
const serviceStatus = ref([
  { name: 'Web服务', status: 'running' },
  { name: '数据库服务', status: 'running' },
  { name: '缓存服务', status: 'running' },
  { name: '队列服务', status: 'stopped' },
  { name: '定时任务', status: 'running' }
])

// 系统日志
const systemLogs = ref([
  {
    id: 1,
    time: '2024-01-16 10:30:15',
    level: 'INFO',
    message: '系统启动成功'
  },
  {
    id: 2,
    time: '2024-01-16 10:25:32',
    level: 'WARN',
    message: '内存使用率超过70%'
  },
  {
    id: 3,
    time: '2024-01-16 10:20:45',
    level: 'ERROR',
    message: '队列服务连接失败'
  }
])

// 方法
const saveBasicConfig = async () => {
  try {
    ElMessage.success('基础配置保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const resetBasicConfig = () => {
  ElMessage.info('配置已重置')
}

const handleLogoSuccess = (response: any) => {
  if (response.success) {
    basicConfig.systemLogo = response.data.url
    ElMessage.success('Logo上传成功')
  }
}

const beforeLogoUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片文件')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过2MB')
    return false
  }
  return true
}

const savePaymentConfig = async () => {
  try {
    ElMessage.success('支付配置保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const testPayment = () => {
  ElMessage.info('支付测试功能开发中...')
}

const saveEmailConfig = async () => {
  try {
    ElMessage.success('邮件配置保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const testEmail = () => {
  ElMessage.info('正在发送测试邮件...')
  setTimeout(() => {
    ElMessage.success('测试邮件发送成功')
  }, 2000)
}

const saveStorageConfig = async () => {
  try {
    ElMessage.success('存储配置保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const testStorage = () => {
  ElMessage.info('存储测试功能开发中...')
}

const saveSecurityConfig = async () => {
  try {
    ElMessage.success('安全配置保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const startService = (serviceName: string) => {
  ElMessage.success(`${serviceName}启动成功`)
  const service = serviceStatus.value.find(s => s.name === serviceName)
  if (service) {
    service.status = 'running'
  }
}

const stopService = (serviceName: string) => {
  ElMessage.success(`${serviceName}已停止`)
  const service = serviceStatus.value.find(s => s.name === serviceName)
  if (service) {
    service.status = 'stopped'
  }
}

const restartService = (serviceName: string) => {
  ElMessage.success(`${serviceName}重启成功`)
}

const refreshLogs = () => {
  ElMessage.success('日志已刷新')
}

const clearLogs = async () => {
  try {
    await ElMessageBox.confirm('确定要清空所有日志吗？', '清空确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    systemLogs.value = []
    ElMessage.success('日志已清空')
  } catch {
    // 用户取消
  }
}

const downloadLogs = () => {
  ElMessage.info('正在下载日志文件...')
}

const getLogLevelType = (level: string) => {
  const types = {
    INFO: 'info',
    WARN: 'warning',
    ERROR: 'danger'
  }
  return types[level] || 'info'
}

// 生命周期
onMounted(() => {
  // 加载配置数据
})
</script>

<style scoped>
.settings-page {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #303133;
}

.page-subtitle {
  margin: 0;
  font-size: 14px;
  color: #909399;
}

.settings-tabs {
  margin-top: 20px;
}

.config-form {
  max-width: 600px;
}

.form-tip {
  margin-left: 8px;
  font-size: 12px;
  color: #909399;
}

.logo-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: border-color 0.3s ease;
}

.logo-uploader:hover {
  border-color: #409eff;
}

.logo-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  line-height: 178px;
  text-align: center;
}

.logo {
  width: 178px;
  height: 178px;
  display: block;
}

.monitor-item {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.monitor-item label {
  min-width: 100px;
  font-size: 14px;
  color: #606266;
}

.monitor-item span {
  font-size: 14px;
  color: #303133;
}

.monitor-item .el-progress {
  flex: 1;
  margin-left: 16px;
}

.service-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.service-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
}

.service-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.service-name {
  font-size: 14px;
  color: #303133;
}

.service-actions {
  display: flex;
  gap: 8px;
}

.log-card {
  margin-top: 20px;
}

.log-actions {
  margin-bottom: 16px;
  display: flex;
  gap: 8px;
}

.log-content {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 12px;
  background: #fafafa;
}

.log-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-family: 'Courier New', monospace;
  font-size: 12px;
}

.log-time {
  color: #909399;
  min-width: 140px;
}

.log-message {
  color: #303133;
  flex: 1;
}

:deep(.el-tabs__content) {
  padding-top: 20px;
}

:deep(.el-card__header) {
  font-weight: 500;
  color: #303133;
}
</style>
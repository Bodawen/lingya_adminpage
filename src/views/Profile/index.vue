<template>
  <div class="profile-page">
    <div class="page-header">
      <h1 class="page-title">个人资料</h1>
      <p class="page-subtitle">管理您的个人信息和账户设置</p>
    </div>
    
    <div class="profile-content">
      <el-row :gutter="20">
        <!-- 基本信息 -->
        <el-col :span="16">
          <el-card class="profile-card">
            <template #header>
              <div class="card-header">
                <span>基本信息</span>
                <el-button type="primary" @click="editMode = !editMode">
                  {{ editMode ? '取消编辑' : '编辑资料' }}
                </el-button>
              </div>
            </template>
            
            <el-form
              ref="profileFormRef"
              :model="profileForm"
              :rules="profileRules"
              label-width="100px"
              :disabled="!editMode"
            >
              <el-form-item label="用户名">
                <el-input v-model="profileForm.username" disabled />
              </el-form-item>
              
              <el-form-item label="姓名" prop="name">
                <el-input v-model="profileForm.name" placeholder="请输入姓名" />
              </el-form-item>
              
              <el-form-item label="邮箱" prop="email">
                <el-input v-model="profileForm.email" placeholder="请输入邮箱" />
              </el-form-item>
              
              <el-form-item label="角色">
                <el-tag :type="getRoleTagType(profileForm.role)">
                  {{ getRoleName(profileForm.role) }}
                </el-tag>
              </el-form-item>
              
              <el-form-item label="创建时间">
                <span>{{ formatTime(profileForm.createdAt) }}</span>
              </el-form-item>
              
              <el-form-item label="最后登录">
                <span>{{ profileForm.lastLoginAt ? formatTime(profileForm.lastLoginAt) : '从未登录' }}</span>
              </el-form-item>
              
              <el-form-item v-if="editMode">
                <el-button type="primary" :loading="saving" @click="saveProfile">
                  保存修改
                </el-button>
                <el-button @click="resetForm">重置</el-button>
              </el-form-item>
            </el-form>
          </el-card>
          
          <!-- 修改密码 -->
          <el-card class="profile-card">
            <template #header>
              <span>修改密码</span>
            </template>
            
            <el-form
              ref="passwordFormRef"
              :model="passwordForm"
              :rules="passwordRules"
              label-width="100px"
            >
              <el-form-item label="当前密码" prop="oldPassword">
                <el-input
                  v-model="passwordForm.oldPassword"
                  type="password"
                  placeholder="请输入当前密码"
                  show-password
                />
              </el-form-item>
              
              <el-form-item label="新密码" prop="newPassword">
                <el-input
                  v-model="passwordForm.newPassword"
                  type="password"
                  placeholder="请输入新密码"
                  show-password
                />
              </el-form-item>
              
              <el-form-item label="确认密码" prop="confirmPassword">
                <el-input
                  v-model="passwordForm.confirmPassword"
                  type="password"
                  placeholder="请再次输入新密码"
                  show-password
                />
              </el-form-item>
              
              <el-form-item>
                <el-button type="primary" :loading="changingPassword" @click="changePassword">
                  修改密码
                </el-button>
                <el-button @click="resetPasswordForm">重置</el-button>
              </el-form-item>
            </el-form>
          </el-card>
        </el-col>
        
        <!-- 头像和统计 -->
        <el-col :span="8">
          <el-card class="profile-card">
            <template #header>
              <span>头像设置</span>
            </template>
            
            <div class="avatar-section">
              <div class="avatar-container">
                <el-avatar :src="profileForm.avatar" :size="120" class="profile-avatar">
                  <el-icon size="40"><User /></el-icon>
                </el-avatar>
                <div class="avatar-overlay" @click="showAvatarUpload">
                  <el-icon><Camera /></el-icon>
                  <span>更换头像</span>
                </div>
              </div>
              
              <div class="avatar-info">
                <h3>{{ profileForm.name || '未设置姓名' }}</h3>
                <p>{{ getRoleName(profileForm.role) }}</p>
              </div>
            </div>
          </el-card>
          
          <el-card class="profile-card">
            <template #header>
              <span>账户统计</span>
            </template>
            
            <div class="stats-grid">
              <div class="stat-item">
                <div class="stat-value">{{ stats.loginCount }}</div>
                <div class="stat-label">登录次数</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ stats.operationCount }}</div>
                <div class="stat-label">操作次数</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ stats.onlineDays }}</div>
                <div class="stat-label">在线天数</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ stats.lastActiveHours }}</div>
                <div class="stat-label">最近活跃(小时)</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    
    <!-- 头像上传对话框 -->
    <el-dialog v-model="avatarDialogVisible" title="更换头像" width="400px">
      <div class="avatar-upload">
        <el-upload
          ref="uploadRef"
          :auto-upload="false"
          :show-file-list="false"
          :on-change="handleAvatarChange"
          accept="image/*"
        >
          <div class="upload-area">
            <el-icon size="40"><Plus /></el-icon>
            <div>点击选择图片</div>
          </div>
        </el-upload>
        
        <div v-if="previewAvatar" class="avatar-preview">
          <img :src="previewAvatar" alt="预览" />
        </div>
      </div>
      
      <template #footer>
        <el-button @click="avatarDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="uploadingAvatar" @click="uploadAvatar">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { User, Camera, Plus } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { adminAPI } from '@/api/admin'
import dayjs from 'dayjs'
import type { FormInstance, FormRules, UploadFile } from 'element-plus'

const authStore = useAuthStore()

// 响应式数据
const editMode = ref(false)
const saving = ref(false)
const changingPassword = ref(false)
const avatarDialogVisible = ref(false)
const uploadingAvatar = ref(false)
const previewAvatar = ref('')

const profileFormRef = ref<FormInstance>()
const passwordFormRef = ref<FormInstance>()
const uploadRef = ref()

const profileForm = reactive({
  username: '',
  name: '',
  email: '',
  avatar: '',
  role: '',
  createdAt: '',
  lastLoginAt: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const stats = reactive({
  loginCount: 0,
  operationCount: 0,
  onlineDays: 0,
  lastActiveHours: 0
})

// 表单验证规则
const profileRules: FormRules = {
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { min: 2, max: 10, message: '姓名长度在 2 到 10 个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ]
}

const passwordRules: FormRules = {
  oldPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于 6 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 方法
const loadProfile = () => {
  const adminInfo = authStore.adminInfo
  if (adminInfo) {
    Object.assign(profileForm, {
      username: adminInfo.username,
      name: adminInfo.name,
      email: adminInfo.email,
      avatar: adminInfo.avatar,
      role: adminInfo.role,
      createdAt: adminInfo.createdAt,
      lastLoginAt: adminInfo.lastLoginAt
    })
  }
  
  // 模拟统计数据
  Object.assign(stats, {
    loginCount: 156,
    operationCount: 2340,
    onlineDays: 45,
    lastActiveHours: 2
  })
}

const saveProfile = async () => {
  if (!profileFormRef.value) return
  
  try {
    await profileFormRef.value.validate()
    
    saving.value = true
    
    // 这里应该调用API更新用户信息
    // const result = await adminAPI.updateProfile(profileForm)
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 更新store中的用户信息
    authStore.updateAdminInfo({
      name: profileForm.name,
      email: profileForm.email,
      avatar: profileForm.avatar
    })
    
    ElMessage.success('个人资料更新成功')
    editMode.value = false
  } catch (error) {
    console.error('保存失败:', error)
  } finally {
    saving.value = false
  }
}

const resetForm = () => {
  loadProfile()
}

const changePassword = async () => {
  if (!passwordFormRef.value) return
  
  try {
    await passwordFormRef.value.validate()
    
    changingPassword.value = true
    
    // 这里应该调用API修改密码
    // const result = await adminAPI.changePassword(passwordForm)
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success('密码修改成功')
    resetPasswordForm()
  } catch (error) {
    console.error('修改密码失败:', error)
  } finally {
    changingPassword.value = false
  }
}

const resetPasswordForm = () => {
  if (passwordFormRef.value) {
    passwordFormRef.value.resetFields()
  }
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
}

const showAvatarUpload = () => {
  avatarDialogVisible.value = true
}

const handleAvatarChange = (file: UploadFile) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    previewAvatar.value = e.target?.result as string
  }
  reader.readAsDataURL(file.raw!)
}

const uploadAvatar = async () => {
  if (!previewAvatar.value) {
    ElMessage.warning('请先选择头像')
    return
  }
  
  uploadingAvatar.value = true
  
  try {
    // 这里应该调用API上传头像
    // const result = await adminAPI.uploadAvatar(file)
    
    // 模拟上传
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    profileForm.avatar = previewAvatar.value
    authStore.updateAdminInfo({ avatar: previewAvatar.value })
    
    ElMessage.success('头像更新成功')
    avatarDialogVisible.value = false
    previewAvatar.value = ''
  } catch (error) {
    ElMessage.error('头像上传失败')
  } finally {
    uploadingAvatar.value = false
  }
}

const getRoleName = (roleCode: string) => {
  const roleNames = {
    super_admin: '超级管理员',
    admin: '管理员',
    editor: '编辑员',
    viewer: '查看员'
  }
  return roleNames[roleCode as keyof typeof roleNames] || roleCode
}

const getRoleTagType = (roleCode: string) => {
  const tagTypes = {
    super_admin: 'danger',
    admin: 'warning',
    editor: 'success',
    viewer: 'info'
  }
  return tagTypes[roleCode as keyof typeof tagTypes] || 'info'
}

const formatTime = (time: string) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

// 生命周期
onMounted(() => {
  loadProfile()
})
</script>

<style scoped>
.profile-page {
  padding: 0;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--aisn-text-primary);
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 14px;
  color: var(--aisn-text-secondary);
  margin: 0;
}

.profile-content {
  width: 100%;
}

.profile-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.avatar-section {
  text-align: center;
}

.avatar-container {
  position: relative;
  display: inline-block;
  margin-bottom: 16px;
}

.profile-avatar {
  border: 3px solid var(--aisn-border-light);
}

.avatar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: opacity 0.3s ease;
  cursor: pointer;
}

.avatar-container:hover .avatar-overlay {
  opacity: 1;
}

.avatar-overlay span {
  font-size: 12px;
  margin-top: 4px;
}

.avatar-info h3 {
  margin: 0 0 4px 0;
  font-size: 18px;
  color: var(--aisn-text-primary);
}

.avatar-info p {
  margin: 0;
  font-size: 14px;
  color: var(--aisn-text-secondary);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.stat-item {
  text-align: center;
  padding: 16px;
  background: var(--aisn-bg-secondary);
  border-radius: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: var(--aisn-primary);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: var(--aisn-text-secondary);
}

.avatar-upload {
  text-align: center;
}

.upload-area {
  width: 200px;
  height: 200px;
  border: 2px dashed var(--aisn-border-light);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 0.3s ease;
  margin: 0 auto 20px;
}

.upload-area:hover {
  border-color: var(--aisn-primary);
}

.avatar-preview {
  margin-top: 20px;
}

.avatar-preview img {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--aisn-border-light);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .profile-content :deep(.el-col) {
    width: 100%;
    margin-bottom: 20px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
  
  .stat-item {
    padding: 12px 8px;
  }
  
  .stat-value {
    font-size: 18px;
  }
}
</style>
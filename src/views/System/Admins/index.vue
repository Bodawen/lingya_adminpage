<template>
  <div class="admins-page">
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">管理员管理</h1>
        <p class="page-subtitle">管理系统管理员账户和权限</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="showCreateDialog">
          <el-icon><Plus /></el-icon>
          新建管理员
        </el-button>
      </div>
    </div>
    
    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索用户名、姓名或邮箱"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="searchForm.role" placeholder="选择角色" clearable>
            <el-option
              v-for="role in roleOptions"
              :key="role.code"
              :label="role.name"
              :value="role.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="选择状态" clearable>
            <el-option label="正常" value="active" />
            <el-option label="禁用" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card> 
   
    <!-- 管理员列表 -->
    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="adminList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="头像" width="80">
          <template #default="{ row }">
            <el-avatar :src="row.avatar" :size="40">
              <el-icon><User /></el-icon>
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column prop="email" label="邮箱" min-width="180" />
        <el-table-column label="角色" width="120">
          <template #default="{ row }">
            <el-tag :type="getRoleTagType(row.role)">
              {{ getRoleName(row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
              {{ row.status === 'active' ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastLoginAt" label="最后登录" width="180">
          <template #default="{ row }">
            {{ row.lastLoginAt ? formatTime(row.lastLoginAt) : '从未登录' }}
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="editAdmin(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="text" size="small" @click="assignRole(row)">
              <el-icon><Setting /></el-icon>
              分配角色
            </el-button>
            <el-button
              v-if="row.role !== 'super_admin'"
              type="text"
              size="small"
              class="danger-button"
              @click="deleteAdmin(row)"
            >
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>    
  
      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 创建/编辑管理员对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="resetForm"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入用户名"
            :disabled="isEdit"
          />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item v-if="!isEdit" label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" placeholder="选择角色">
            <el-option
              v-for="role in roleOptions"
              :key="role.code"
              :label="role.name"
              :value="role.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item v-if="isEdit" label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="active">正常</el-radio>
            <el-radio label="inactive">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="微信OpenID">
          <el-input v-model="form.wechatOpenId" placeholder="可选，用于微信登录" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ isEdit ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>    

    <!-- 分配角色对话框 -->
    <el-dialog
      v-model="roleDialogVisible"
      title="分配角色"
      width="400px"
    >
      <el-form label-width="80px">
        <el-form-item label="管理员">
          <span>{{ currentAdmin?.name }} ({{ currentAdmin?.username }})</span>
        </el-form-item>
        <el-form-item label="当前角色">
          <el-tag :type="getRoleTagType(currentAdmin?.role)">
            {{ getRoleName(currentAdmin?.role) }}
          </el-tag>
        </el-form-item>
        <el-form-item label="新角色">
          <el-select v-model="newRole" placeholder="选择新角色">
            <el-option
              v-for="role in roleOptions"
              :key="role.code"
              :label="role.name"
              :value="role.code"
            />
          </el-select>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="roleDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleRoleAssign">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Search,
  Refresh,
  User,
  Edit,
  Setting,
  Delete
} from '@element-plus/icons-vue'
import { systemApi } from '@/api/cloud'
import dayjs from 'dayjs'
import type { FormInstance, FormRules } from 'element-plus'

// 响应式数据
const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const roleDialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()

const searchForm = reactive({
  keyword: '',
  role: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const form = reactive<any>({
  username: '',
  name: '',
  email: '',
  password: '',
  role: 'viewer',
  status: 'active',
  wechatOpenId: '',
  id: ''
})

const adminList = ref<any[]>([])
const selectedAdmins = ref<any[]>([])
const roleOptions = ref<any[]>([])
const currentAdmin = ref<any>(null)
const newRole = ref('')

// 计算属性
const dialogTitle = computed(() => {
  return isEdit.value ? '编辑管理员' : '新建管理员'
})

// 表单验证规则
const formRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { min: 2, max: 10, message: '姓名长度在 2 到 10 个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于 6 个字符', trigger: 'blur' }
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' }
  ]
}

// 方法
const loadAdmins = async () => {
  loading.value = true
  try {
    const result = await systemApi.getAdminList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      role: searchForm.role,
      status: searchForm.status
    })
    
    if (result.success) {
      adminList.value = result.data.list
      pagination.total = result.data.total
    } else {
      ElMessage.error(result.error || '获取管理员列表失败')
    }
  } catch (error) {
    ElMessage.error('获取管理员列表失败')
  } finally {
    loading.value = false
  }
}

const loadRoles = async () => {
  try {
    const result = await systemApi.getRoles()
    if (result.success) {
      roleOptions.value = result.data.list
    }
  } catch (error) {
    console.error('获取角色列表失败:', error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadAdmins()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.role = ''
  searchForm.status = ''
  pagination.page = 1
  loadAdmins()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  loadAdmins()
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
  loadAdmins()
}

const handleSelectionChange = (selection: any[]) => {
  selectedAdmins.value = selection
}

const showCreateDialog = () => {
  isEdit.value = false
  dialogVisible.value = true
}

const editAdmin = (admin: any) => {
  isEdit.value = true
  form.username = admin.username
  form.name = admin.name
  form.email = admin.email
  form.role = admin.role
  form.status = admin.status
  form.wechatOpenId = admin.wechatOpenId || ''
  form.id = admin._id
  dialogVisible.value = true
}

const deleteAdmin = async (admin: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除管理员 "${admin.name}" 吗？此操作不可恢复。`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const result = await systemApi.deleteAdmin(admin._id)
    if (result.success) {
      ElMessage.success('管理员删除成功')
      loadAdmins()
    } else {
      ElMessage.error(result.error || '删除失败')
    }
  } catch {
    // 用户取消
  }
}

const assignRole = (admin: any) => {
  currentAdmin.value = admin
  newRole.value = admin.role
  roleDialogVisible.value = true
}

const handleRoleAssign = async () => {
  if (!newRole.value || newRole.value === currentAdmin.value?.role) {
    ElMessage.warning('请选择不同的角色')
    return
  }
  
  submitting.value = true
  try {
    const result = await systemApi.assignRole({
      adminId: currentAdmin.value._id,
      roleCode: newRole.value
    })
    
    if (result.success) {
      ElMessage.success('角色分配成功')
      roleDialogVisible.value = false
      loadAdmins()
    } else {
      ElMessage.error(result.error || '角色分配失败')
    }
  } catch (error) {
    ElMessage.error('角色分配失败')
  } finally {
    submitting.value = false
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    submitting.value = true
    
    let result
    if (isEdit.value) {
      result = await systemApi.updateAdmin({
        adminId: form.id,
        name: form.name,
        email: form.email,
        role: form.role,
        status: form.status,
        wechatOpenId: form.wechatOpenId
      })
    } else {
      result = await systemApi.createAdmin({
        username: form.username,
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        wechatOpenId: form.wechatOpenId
      })
    }
    
    if (result.success) {
      ElMessage.success(isEdit.value ? '管理员更新成功' : '管理员创建成功')
      dialogVisible.value = false
      loadAdmins()
    } else {
      ElMessage.error(result.error || '操作失败')
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  } finally {
    submitting.value = false
  }
}

const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  form.username = ''
  form.name = ''
  form.email = ''
  form.password = ''
  form.role = 'viewer'
  form.status = 'active'
  form.wechatOpenId = ''
  form.id = ''
}

const formatTime = (time: string) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

const getRoleName = (roleCode: string) => {
  const roleNames = {
    super_admin: '超级管理员',
    admin: '管理员',
    editor: '编辑员',
    viewer: '查看员'
  }
  return roleNames[roleCode] || roleCode
}

const getRoleTagType = (roleCode: string) => {
  const tagTypes = {
    super_admin: 'danger',
    admin: 'warning',
    editor: 'success',
    viewer: 'info'
  }
  return tagTypes[roleCode] || 'info'
}

// 生命周期
onMounted(() => {
  loadAdmins()
  loadRoles()
})
</script>

<style scoped>
.admins-page {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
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

.search-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.danger-button {
  color: var(--aisn-danger);
}

.danger-button:hover {
  color: var(--aisn-danger-light);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .header-right {
    width: 100%;
  }
  
  .header-right .el-button {
    width: 100%;
  }
}
</style>
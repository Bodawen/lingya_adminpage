<template>
  <div class="roles-page">
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">角色权限管理</h1>
        <p class="page-subtitle">管理系统角色和权限分配</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="showCreateDialog">
          <el-icon><Plus /></el-icon>
          新建角色
        </el-button>
      </div>
    </div>
    
    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索角色名称或描述"
            clearable
            @keyup.enter="handleSearch"
          />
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
    
    <!-- 角色列表 -->
    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="roleList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="name" label="角色名称" min-width="120">
          <template #default="{ row }">
            <div class="role-name">
              <span>{{ row.name }}</span>
              <el-tag v-if="row.isSystem" type="info" size="small">系统</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="code" label="角色代码" width="120" />
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column label="权限数量" width="100">
          <template #default="{ row }">
            <el-tag type="success" size="small">
              {{ row.permissions?.length || 0 }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="viewPermissions(row)">
              <el-icon><View /></el-icon>
              查看权限
            </el-button>
            <el-button
              v-if="!row.isSystem"
              type="text"
              size="small"
              @click="editRole(row)"
            >
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button
              v-if="!row.isSystem"
              type="text"
              size="small"
              class="danger-button"
              @click="deleteRole(row)"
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
    
    <!-- 创建/编辑角色对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      @close="resetForm"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色代码" prop="code">
          <el-input
            v-model="form.code"
            placeholder="请输入角色代码（英文）"
            :disabled="isEdit"
          />
        </el-form-item>
        <el-form-item label="角色描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
          />
        </el-form-item>
        <el-form-item label="权限配置">
          <div class="permissions-tree">
            <el-tree
              ref="permissionTreeRef"
              :data="permissionTree"
              :props="treeProps"
              show-checkbox
              node-key="code"
              :default-checked-keys="form.permissions"
              @check="handlePermissionCheck"
            >
              <template #default="{ node, data }">
                <div class="permission-node">
                  <span class="permission-name">{{ data.name }}</span>
                  <span class="permission-description">{{ data.description }}</span>
                </div>
              </template>
            </el-tree>
          </div>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ isEdit ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 权限查看对话框 -->
    <el-dialog
      v-model="permissionDialogVisible"
      title="角色权限"
      width="600px"
    >
      <div class="permission-list">
        <div v-if="currentRolePermissions.length === 0" class="empty-permissions">
          <el-empty description="该角色暂无权限" />
        </div>
        <div v-else>
          <div
            v-for="permission in currentRolePermissions"
            :key="permission.code"
            class="permission-item"
          >
            <div class="permission-info">
              <h4>{{ permission.name }}</h4>
              <p>{{ permission.description }}</p>
              <el-tag size="small">{{ permission.resource }}</el-tag>
            </div>
          </div>
        </div>
      </div>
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
  View,
  Edit,
  Delete
} from '@element-plus/icons-vue'
import { systemApi } from '@/api/cloud'
import dayjs from 'dayjs'
import type { FormInstance, FormRules } from 'element-plus'

// 响应式数据
const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const permissionDialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const permissionTreeRef = ref()

const searchForm = reactive({
  keyword: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const form = reactive<any>({
  name: '',
  code: '',
  description: '',
  permissions: [] as string[],
  id: ''
})

const roleList = ref<any[]>([])
const selectedRoles = ref<any[]>([])
const allPermissions = ref<any[]>([])
const currentRolePermissions = ref<any[]>([])

// 计算属性
const dialogTitle = computed(() => {
  return isEdit.value ? '编辑角色' : '新建角色'
})

const permissionTree = computed(() => {
  // 将权限列表转换为树形结构
  const tree = []
  const resourceMap = new Map()
  
  allPermissions.value.forEach(permission => {
    if (!resourceMap.has(permission.resource)) {
      resourceMap.set(permission.resource, {
        name: getResourceName(permission.resource),
        code: permission.resource,
        children: []
      })
    }
    
    resourceMap.get(permission.resource).children.push({
      name: permission.name,
      code: permission.code,
      description: permission.description,
      resource: permission.resource
    })
  })
  
  return Array.from(resourceMap.values())
})

const treeProps = {
  children: 'children',
  label: 'name'
}

// 表单验证规则
const formRules: FormRules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' },
    { min: 2, max: 20, message: '角色名称长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入角色代码', trigger: 'blur' },
    { pattern: /^[a-zA-Z_][a-zA-Z0-9_]*$/, message: '角色代码只能包含字母、数字和下划线，且以字母或下划线开头', trigger: 'blur' }
  ]
}

// 方法
const loadRoles = async () => {
  loading.value = true
  try {
    const result = await systemApi.getRoles()
    
    if (result.success) {
      roleList.value = result.data.list
      pagination.total = result.data.total
    } else {
      ElMessage.error(result.error || '获取角色列表失败')
    }
  } catch (error) {
    ElMessage.error('获取角色列表失败')
  } finally {
    loading.value = false
  }
}

const loadPermissions = async () => {
  try {
    const result = await systemApi.getPermissions()
    if (result.success) {
      allPermissions.value = result.data
    }
  } catch (error) {
    console.error('获取权限列表失败:', error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadRoles()
}

const handleReset = () => {
  searchForm.keyword = ''
  pagination.page = 1
  loadRoles()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  loadRoles()
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
  loadRoles()
}

const handleSelectionChange = (selection: any[]) => {
  selectedRoles.value = selection
}

const showCreateDialog = () => {
  isEdit.value = false
  dialogVisible.value = true
}

const editRole = (role: any) => {
  isEdit.value = true
  form.name = role.name
  form.code = role.code
  form.description = role.description
  form.permissions = role.permissions || []
  form.id = role._id
  dialogVisible.value = true
  
  // 设置权限树选中状态
  setTimeout(() => {
    if (permissionTreeRef.value) {
      permissionTreeRef.value.setCheckedKeys(form.permissions)
    }
  }, 100)
}

const deleteRole = async (role: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除角色 "${role.name}" 吗？此操作不可恢复。`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const result = await systemApi.deleteRole(role._id)
    if (result.success) {
      ElMessage.success('角色删除成功')
      loadRoles()
    } else {
      ElMessage.error(result.error || '删除失败')
    }
  } catch {
    // 用户取消
  }
}

const viewPermissions = (role: any) => {
  currentRolePermissions.value = allPermissions.value.filter(
    permission => role.permissions?.includes(permission.code)
  )
  permissionDialogVisible.value = true
}

const handlePermissionCheck = () => {
  if (permissionTreeRef.value) {
    const checkedKeys = permissionTreeRef.value.getCheckedKeys()
    const halfCheckedKeys = permissionTreeRef.value.getHalfCheckedKeys()
    form.permissions = [...checkedKeys, ...halfCheckedKeys]
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    submitting.value = true
    
    let result
    if (isEdit.value) {
      result = await systemApi.updateRole({
        roleId: form.id,
        name: form.name,
        description: form.description,
        permissions: form.permissions
      })
    } else {
      result = await systemApi.createRole({
        name: form.name,
        code: form.code,
        description: form.description,
        permissions: form.permissions
      })
    }
    
    if (result.success) {
      ElMessage.success(isEdit.value ? '角色更新成功' : '角色创建成功')
      dialogVisible.value = false
      loadRoles()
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
  form.name = ''
  form.code = ''
  form.description = ''
  form.permissions = []
  form.id = ''
}

const formatTime = (time: string) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

const getResourceName = (resource: string) => {
  const resourceNames = {
    user: '用户管理',
    content: '内容管理',
    paper: '题库管理',
    order: '订单管理',
    analytics: '数据分析',
    system: '系统管理',
    admin: '管理员管理',
    role: '角色管理'
  }
  return resourceNames[resource] || resource
}

// 生命周期
onMounted(() => {
  loadRoles()
  loadPermissions()
})
</script>

<style scoped>
.roles-page {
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

.role-name {
  display: flex;
  align-items: center;
  gap: 8px;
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

.permissions-tree {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid var(--aisn-border-light);
  border-radius: 4px;
  padding: 10px;
}

.permission-node {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.permission-name {
  font-weight: 500;
  color: var(--aisn-text-primary);
}

.permission-description {
  font-size: 12px;
  color: var(--aisn-text-tertiary);
}

.permission-list {
  max-height: 400px;
  overflow-y: auto;
}

.permission-item {
  padding: 12px;
  border-bottom: 1px solid var(--aisn-border-light);
}

.permission-item:last-child {
  border-bottom: none;
}

.permission-info h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: var(--aisn-text-primary);
}

.permission-info p {
  margin: 0 0 8px 0;
  font-size: 12px;
  color: var(--aisn-text-secondary);
  line-height: 1.4;
}

.empty-permissions {
  text-align: center;
  padding: 40px 0;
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
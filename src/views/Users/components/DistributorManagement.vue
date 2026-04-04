<template>
  <div class="distributor-management">
    <div class="page-header">
      <h1>分销商管理</h1>
      <p>管理分销商账户和激活码</p>
    </div>
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ stats.totalDistributors }}</div>
            <div class="stat-label">总分销商</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ stats.activeDistributors }}</div>
            <div class="stat-label">活跃分销商</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ stats.totalActivationCodes }}</div>
            <div class="stat-label">激活码总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-value">{{ stats.usedActivationCodes }}</div>
            <div class="stat-label">已使用激活码</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 操作栏 -->
    <div class="action-bar">
      <el-button type="primary" @click="showCreateDialog">
        <el-icon><Plus /></el-icon>
        新增分销商
      </el-button>
      <el-button type="success" @click="showGenerateCodeDialog">
        <el-icon><Tickets /></el-icon>
        批量生成激活码
      </el-button>
    </div>
    
    <!-- 分销商列表 -->
    <el-card v-loading="loading">
      <template #header>
        <span>分销商列表</span>
      </template>
      <el-table :data="distributorsList" stripe>
        <el-table-column prop="code" label="分销商代码" width="120">
          <template #default="{ row }">
            {{ row.code || row._id?.substring(0, 8).toUpperCase() }}
          </template>
        </el-table-column>
        <el-table-column prop="name" label="分销商名称" min-width="150">
          <template #default="{ row }">
            {{ row.name || row.distributorName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="contactPerson" label="联系人" width="100">
          <template #default="{ row }">
            {{ row.contactPerson || row.contact || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="contactPhone" label="联系电话" width="130">
          <template #default="{ row }">
            {{ row.contactPhone || row.phone || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
              {{ row.status === 'active' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="userCount" label="用户数" width="80">
          <template #default="{ row }">
            {{ row.userCount || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="editDistributor(row)">编辑</el-button>
            <el-button type="text" size="small" @click="viewCodes(row)">查看激活码</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @size-change="loadDistributors"
          @current-change="loadDistributors"
        />
      </div>
    </el-card>
    
    <!-- 新增/编辑分销商弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑分销商' : '新增分销商'" width="500px">
      <el-form :model="distributorForm" label-width="100px">
        <el-form-item label="分销商名称" required>
          <el-input v-model="distributorForm.name" placeholder="请输入分销商名称" />
        </el-form-item>
        <el-form-item label="联系人">
          <el-input v-model="distributorForm.contactPerson" placeholder="请输入联系人姓名" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="distributorForm.contactPhone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="distributorForm.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="inactive">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitDistributor" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>
    
    <!-- 生成激活码弹窗 -->
    <el-dialog v-model="codeDialogVisible" title="批量生成激活码" width="500px">
      <el-form :model="codeForm" label-width="100px">
        <el-form-item label="分销商" required>
          <el-select v-model="codeForm.distributorId" placeholder="选择分销商" style="width: 100%">
            <el-option 
              v-for="d in distributorsList" 
              :key="d._id" 
              :label="d.name || d.distributorName" 
              :value="d._id" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="生成数量" required>
          <el-input-number v-model="codeForm.count" :min="1" :max="1000" />
        </el-form-item>
        <el-form-item label="可用模块">
          <el-checkbox-group v-model="codeForm.modules">
            <el-checkbox label="major">选专业</el-checkbox>
            <el-checkbox label="subject">选科</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="有效期">
          <el-date-picker 
            v-model="codeForm.expiresAt" 
            type="date" 
            placeholder="选择有效期"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="codeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="generateCodes" :loading="generating">生成</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Plus, Tickets } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { activationCodeApi, distributorApi } from '@/api/cloud'

const loading = ref(false)
const submitting = ref(false)
const generating = ref(false)
const dialogVisible = ref(false)
const codeDialogVisible = ref(false)
const isEdit = ref(false)

const stats = reactive({
  totalDistributors: 0,
  activeDistributors: 0,
  totalActivationCodes: 0,
  usedActivationCodes: 0
})

const distributorsList = ref<any[]>([])

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const distributorForm = reactive({
  _id: '',
  name: '',
  contactPerson: '',
  contactPhone: '',
  status: 'active'
})

const codeForm = reactive({
  distributorId: '',
  count: 10,
  modules: ['major', 'subject'],
  expiresAt: ''
})

const loadDistributors = async () => {
  loading.value = true
  try {
    // 从云数据库获取分销商列表
    const distRes = await distributorApi.getDistributors({
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    
    if (distRes.success) {
      distributorsList.value = distRes.data?.list || []
      pagination.total = distRes.data?.total || 0
      
      // 更新统计
      stats.totalDistributors = pagination.total
      stats.activeDistributors = distributorsList.value.filter(d => d.status === 'active').length
    }
    
    // 获取激活码统计
    const codeStatsRes = await activationCodeApi.getActivationCodeStats()
    if (codeStatsRes.success) {
      const data = codeStatsRes.data || {}
      stats.totalActivationCodes = data.total || 0
      stats.usedActivationCodes = data.used || 0
    }
  } catch (error) {
    console.error('加载分销商列表失败:', error)
    ElMessage.error('加载分销商列表失败')
  } finally {
    loading.value = false
  }
}

const showCreateDialog = () => {
  isEdit.value = false
  distributorForm._id = ''
  distributorForm.name = ''
  distributorForm.contactPerson = ''
  distributorForm.contactPhone = ''
  distributorForm.status = 'active'
  dialogVisible.value = true
}

const editDistributor = (row: any) => {
  isEdit.value = true
  distributorForm._id = row._id
  distributorForm.name = row.name || ''
  distributorForm.contactPerson = row.contactPerson || ''
  distributorForm.contactPhone = row.contactPhone || ''
  distributorForm.status = row.status || 'active'
  dialogVisible.value = true
}

const submitDistributor = async () => {
  if (!distributorForm.name) {
    ElMessage.warning('请输入分销商名称')
    return
  }
  
  submitting.value = true
  try {
    if (isEdit.value) {
      // 更新分销商
      const res = await distributorApi.updateDistributor(distributorForm._id, {
        name: distributorForm.name,
        contactPerson: distributorForm.contactPerson,
        contactPhone: distributorForm.contactPhone,
        status: distributorForm.status
      })
      if (res.success) {
        ElMessage.success('分销商信息已更新')
        dialogVisible.value = false
        loadDistributors()
      } else {
        throw new Error(res.error || '更新失败')
      }
    } else {
      // 创建分销商
      const res = await distributorApi.createDistributor({
        name: distributorForm.name,
        contactPerson: distributorForm.contactPerson || '',
        contactPhone: distributorForm.contactPhone || '',
        status: distributorForm.status
      })
      if (res.success) {
        ElMessage.success('分销商已创建')
        dialogVisible.value = false
        loadDistributors()
      } else {
        throw new Error(res.error || '创建失败')
      }
    }
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  } finally {
    submitting.value = false
  }
}

const showGenerateCodeDialog = () => {
  codeForm.distributorId = ''
  codeForm.count = 10
  codeForm.modules = ['major', 'subject']
  codeForm.expiresAt = ''
  codeDialogVisible.value = true
}

const generateCodes = async () => {
  if (!codeForm.distributorId) {
    ElMessage.warning('请选择分销商')
    return
  }
  
  generating.value = true
  try {
    const distributor = distributorsList.value.find(d => d._id === codeForm.distributorId)
    const res = await activationCodeApi.generateActivationCodes({
      count: codeForm.count,
      distributorId: codeForm.distributorId,
      distributorName: distributor?.name || '',
      modules: codeForm.modules,
      expiresAt: codeForm.expiresAt
    })
    
    if (res.success) {
      ElMessage.success(`成功生成 ${codeForm.count} 个激活码`)
      codeDialogVisible.value = false
      loadDistributors()
    } else {
      throw new Error(res.error || '生成失败')
    }
  } catch (error: any) {
    ElMessage.error(error.message || '生成激活码失败')
  } finally {
    generating.value = false
  }
}

const viewCodes = (row: any) => {
  ElMessage.info(`查看 ${row.name} 的激活码`)
}

onMounted(() => {
  loadDistributors()
})
</script>

<style scoped>
.distributor-management {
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

.page-header p {
  margin: 0;
  font-size: 14px;
  color: #909399;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
  padding: 20px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.action-bar {
  margin-bottom: 20px;
  display: flex;
  gap: 12px;
}

.pagination-wrapper {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>

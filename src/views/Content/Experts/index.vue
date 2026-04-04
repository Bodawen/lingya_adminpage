<template>
  <div class="experts-page">
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">专家团队管理</h1>
        <p class="page-subtitle">管理专家信息，上传头像，配置展示顺序</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="showCreateDialog">
          <el-icon><Plus /></el-icon>
          添加专家
        </el-button>
      </div>
    </div>
    
    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon active">
          <el-icon><User /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.active }}</div>
          <div class="stat-label">已上线</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon inactive">
          <el-icon><UserFilled /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.inactive }}</div>
          <div class="stat-label">已下线</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon total">
          <el-icon><DataAnalysis /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">总数</div>
        </div>
      </div>
    </div>
    
    <!-- 专家列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>专家列表</span>
          <el-input
            v-model="searchKeyword"
            placeholder="搜索专家姓名"
            clearable
            style="width: 200px"
            @keyup.enter="loadExperts"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
      </template>
      
      <el-table v-loading="loading" :data="expertList" stripe>
        <el-table-column label="头像" width="100">
          <template #default="{ row }">
            <el-image
              v-if="row.photoUrl"
              :src="row.photoUrl"
              :preview-src-list="[row.photoUrl]"
              class="avatar-image"
              fit="cover"
            />
            <div v-else class="no-avatar">
              <el-icon><User /></el-icon>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column prop="position" label="职位" min-width="180" show-overflow-tooltip />
        <el-table-column label="身份标签" min-width="200">
          <template #default="{ row }">
            <el-tag v-for="(tag, idx) in row.identity || []" :key="idx" size="small" style="margin: 2px;">
              {{ tag }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'info'">
              {{ row.status === 'active' ? '已上线' : '已下线' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="order" label="排序" width="80" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="editExpert(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button 
              type="text" 
              size="small" 
              @click="toggleStatus(row)"
            >
              {{ row.status === 'active' ? '下线' : '上线' }}
            </el-button>
            <el-popconfirm title="确定删除该专家吗？" @confirm="deleteExpert(row)">
              <template #reference>
                <el-button type="text" size="small" style="color: #f56c6c;">
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
              </template>
            </el-popconfirm>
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
          @size-change="loadExperts"
          @current-change="loadExperts"
        />
      </div>
    </el-card>
    
    <!-- 新建/编辑专家弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑专家' : '添加专家'"
      width="600px"
    >
      <el-form :model="expertForm" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="姓名" prop="name">
          <el-input v-model="expertForm.name" placeholder="请输入专家姓名" />
        </el-form-item>
        <el-form-item label="职位" prop="position">
          <el-input v-model="expertForm.position" placeholder="如：同济大学特聘讲师" />
        </el-form-item>
        <el-form-item label="身份标签">
          <el-select
            v-model="expertForm.identity"
            multiple
            filterable
            allow-create
            default-first-option
            placeholder="输入后回车添加"
            style="width: 100%"
          >
          </el-select>
        </el-form-item>
        <el-form-item label="荣誉资质">
          <el-select
            v-model="expertForm.honors"
            multiple
            filterable
            allow-create
            default-first-option
            placeholder="输入后回车添加"
            style="width: 100%"
          >
          </el-select>
        </el-form-item>
        <el-form-item label="简介" prop="intro">
          <el-input
            v-model="expertForm.intro"
            type="textarea"
            :rows="3"
            placeholder="请输入专家简介"
          />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input 
            v-model="expertForm.contact.phone" 
            placeholder="请输入联系电话，如：400-888-0001"
          >
            <template #prefix>
              <el-icon><Phone /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="微信号">
          <el-input 
            v-model="expertForm.contact.wechat" 
            placeholder="请输入微信号"
          >
            <template #prefix>
              <el-icon><ChatDotRound /></el-icon>
            </template>
          </el-input>
          <div class="form-tip">用于小程序端"立即咨询"按钮显示</div>
        </el-form-item>
        <el-form-item label="头像">
          <div class="avatar-upload">
            <el-upload
              class="avatar-uploader"
              action="#"
              :show-file-list="false"
              :before-upload="beforeAvatarUpload"
              :http-request="uploadAvatar"
            >
              <el-image v-if="expertForm.photoUrl" :src="expertForm.photoUrl" class="avatar-preview" fit="cover" />
              <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
            </el-upload>
            <div class="upload-tip">支持 JPG/PNG，建议尺寸 280x400</div>
          </div>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="expertForm.order" :min="0" :max="100" />
          <span style="margin-left: 10px; color: #999;">数字越小越靠前</span>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="expertForm.status">
            <el-radio label="active">上线</el-radio>
            <el-radio label="inactive">下线</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitting">
          {{ isEdit ? '保存' : '创建' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, User, UserFilled, DataAnalysis, Search, Edit, Delete, Phone, ChatDotRound } from '@element-plus/icons-vue'
import { contentApi } from '@/api/cloud'

// 状态
const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const searchKeyword = ref('')
const formRef = ref()

// 专家列表
const expertList = ref<any[]>([])

// 统计
const stats = reactive({
  active: 0,
  inactive: 0,
  total: 0
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

// 表单
const expertForm = reactive({
  _id: '',
  name: '',
  position: '',
  identity: [] as string[],
  honors: [] as string[],
  intro: '',
  photoUrl: '',
  contact: {
    phone: '',
    wechat: ''
  },
  order: 0,
  status: 'active'
})

// 表单验证规则
const formRules = {
  name: [{ required: true, message: '请输入专家姓名', trigger: 'blur' }]
}

// 加载专家列表
const loadExperts = async () => {
  loading.value = true
  try {
    const response = await contentApi.getExperts({
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    
    if (response.success) {
      expertList.value = response.data?.list || response.data || []
      pagination.total = response.data?.total || expertList.value.length
      
      // 计算统计
      stats.total = pagination.total
      stats.active = expertList.value.filter((e: any) => e.status === 'active').length
      stats.inactive = expertList.value.filter((e: any) => e.status !== 'active').length
    }
  } catch (error) {
    console.error('加载专家列表失败:', error)
    ElMessage.error('加载专家列表失败')
  } finally {
    loading.value = false
  }
}

// 显示创建弹窗
const showCreateDialog = () => {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

// 编辑专家
const editExpert = (row: any) => {
  isEdit.value = true
  Object.assign(expertForm, {
    _id: row._id,
    name: row.name || '',
    position: row.position || '',
    identity: row.identity || [],
    honors: row.honors || [],
    intro: row.intro || '',
    photoUrl: row.photoUrl || '',
    contact: {
      phone: row.contact?.phone || '',
      wechat: row.contact?.wechat || ''
    },
    order: row.order || 0,
    status: row.status || 'active'
  })
  dialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  expertForm._id = ''
  expertForm.name = ''
  expertForm.position = ''
  expertForm.identity = []
  expertForm.honors = []
  expertForm.intro = ''
  expertForm.photoUrl = ''
  expertForm.contact = { phone: '', wechat: '' }
  expertForm.order = 0
  expertForm.status = 'active'
}

// 上传头像前校验
const beforeAvatarUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  return true
}

// 上传头像
const uploadAvatar = async (options: any) => {
  try {
    // 调用文件上传API - 暂时使用模拟URL
    // TODO: 后续集成真正的文件上传
    const reader = new FileReader()
    reader.onload = (e) => {
      expertForm.photoUrl = e.target?.result as string
      ElMessage.success('头像已选择')
    }
    reader.readAsDataURL(options.file)
  } catch (error: any) {
    console.error('上传头像失败:', error)
    ElMessage.error('上传头像失败: ' + (error.message || '未知错误'))
  }
}

// 提交表单
const submitForm = async () => {
  try {
    await formRef.value?.validate()
    
    submitting.value = true
    
    const data = {
      name: expertForm.name,
      position: expertForm.position,
      identity: expertForm.identity,
      honors: expertForm.honors,
      intro: expertForm.intro,
      photoUrl: expertForm.photoUrl,
      contact: expertForm.contact,
      order: expertForm.order,
      status: expertForm.status
    }
    
    let response
    if (isEdit.value) {
      response = await contentApi.updateExpert(expertForm._id, data)
    } else {
      response = await contentApi.createExpert(data)
    }
    
    if (response.success) {
      ElMessage.success(isEdit.value ? '专家信息已更新' : '专家已创建')
      dialogVisible.value = false
      loadExperts()
    } else {
      throw new Error(response.error || '操作失败')
    }
  } catch (error: any) {
    if (error.message) {
      ElMessage.error(error.message)
    }
  } finally {
    submitting.value = false
  }
}

// 切换状态
const toggleStatus = async (row: any) => {
  try {
    const newStatus = row.status === 'active' ? 'inactive' : 'active'
    const response = await contentApi.updateExpert(row._id, { status: newStatus })
    
    if (response.success) {
      row.status = newStatus
      ElMessage.success(newStatus === 'active' ? '专家已上线' : '专家已下线')
    }
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

// 删除专家
const deleteExpert = async (row: any) => {
  try {
    const response = await contentApi.deleteExpert(row._id)
    
    if (response.success) {
      ElMessage.success('专家已删除')
      loadExperts()
    }
  } catch (error) {
    ElMessage.error('删除失败')
  }
}

onMounted(() => {
  loadExperts()
})
</script>

<style scoped lang="scss">
.experts-page {
  padding: 20px;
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
  margin: 0;
}

.page-subtitle {
  color: #909399;
  margin: 8px 0 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  
  &.active {
    background: #e8f5e9;
    color: #4caf50;
  }
  
  &.inactive {
    background: #fafafa;
    color: #9e9e9e;
  }
  
  &.total {
    background: #e3f2fd;
    color: #2196f3;
  }
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
}

.stat-label {
  color: #909399;
  font-size: 14px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-card {
  margin-bottom: 20px;
}

.avatar-image {
  width: 60px;
  height: 80px;
  border-radius: 8px;
}

.no-avatar {
  width: 60px;
  height: 80px;
  border-radius: 8px;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c0c4cc;
  font-size: 24px;
}

.pagination-wrapper {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.avatar-upload {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.avatar-uploader {
  :deep(.el-upload) {
    border: 1px dashed #d9d9d9;
    border-radius: 8px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: border-color 0.3s;
    
    &:hover {
      border-color: #409eff;
    }
  }
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 120px;
  height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-preview {
  width: 120px;
  height: 160px;
}

.upload-tip {
  color: #909399;
  font-size: 12px;
  line-height: 160px;
}

.form-tip {
  color: #909399;
  font-size: 12px;
  margin-top: 4px;
}
</style>

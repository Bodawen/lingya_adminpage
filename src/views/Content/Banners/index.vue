<template>
  <div class="banners-page">
    <div class="page-header">
      <div class="header-left">
        <h1>轮播图管理</h1>
        <p class="page-subtitle">管理小程序首页轮播图展示内容</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="showCreateDialog">
          <el-icon><Plus /></el-icon>
          新建轮播图
        </el-button>
      </div>
    </div>
    
    <el-card>
      <el-table v-loading="loading" :data="bannersList" stripe>
        <el-table-column prop="title" label="标题" min-width="150" />
        <el-table-column label="图片" width="150">
          <template #default="{ row }">
            <el-image 
              v-if="row.imageUrl" 
              :src="row.imageUrl" 
              style="width: 120px; height: 60px"
              fit="cover"
            />
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="link" label="链接" min-width="200" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'info'">
              {{ row.status === 'active' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="editBanner(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="text" size="small" @click="toggleStatus(row)">
              {{ row.status === 'active' ? '禁用' : '启用' }}
            </el-button>
            <el-button type="text" size="small" class="danger-text" @click="deleteBanner(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 创建/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑轮播图' : '新建轮播图'" width="500px">
      <el-form :model="bannerForm" label-width="80px">
        <el-form-item label="标题" required>
          <el-input v-model="bannerForm.title" placeholder="请输入标题" />
        </el-form-item>
        <el-form-item label="图片URL" required>
          <el-input v-model="bannerForm.imageUrl" placeholder="请输入图片URL" />
        </el-form-item>
        <el-form-item label="链接">
          <el-input v-model="bannerForm.link" placeholder="点击跳转链接（可选）" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="bannerForm.sort" :min="0" :max="999" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="bannerForm.status">
            <el-radio value="active">启用</el-radio>
            <el-radio value="inactive">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveBanner">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit } from '@element-plus/icons-vue'
import { contentApi } from '@/api/cloud'
import dayjs from 'dayjs'

const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const bannersList = ref<any[]>([])
const currentBannerId = ref('')

const bannerForm = reactive({
  title: '',
  imageUrl: '',
  link: '',
  sort: 0,
  status: 'active'
})

const loadBanners = async () => {
  loading.value = true
  try {
    const response = await contentApi.getBanners()
    if (response.success) {
      bannersList.value = response.data || []
    } else {
      bannersList.value = []
    }
  } catch (error) {
    console.error('获取轮播图列表失败:', error)
    ElMessage.error('获取轮播图列表失败')
    bannersList.value = []
  } finally {
    loading.value = false
  }
}

const showCreateDialog = () => {
  isEdit.value = false
  currentBannerId.value = ''
  Object.assign(bannerForm, {
    title: '',
    imageUrl: '',
    link: '',
    sort: 0,
    status: 'active'
  })
  dialogVisible.value = true
}

const editBanner = (banner: any) => {
  isEdit.value = true
  currentBannerId.value = banner._id
  Object.assign(bannerForm, {
    title: banner.title,
    imageUrl: banner.imageUrl,
    link: banner.link || '',
    sort: banner.sort || 0,
    status: banner.status || 'active'
  })
  dialogVisible.value = true
}

const saveBanner = async () => {
  if (!bannerForm.title || !bannerForm.imageUrl) {
    ElMessage.warning('请填写必填项')
    return
  }

  try {
    let response
    if (isEdit.value) {
      response = await contentApi.updateBanner(currentBannerId.value, bannerForm)
    } else {
      response = await contentApi.createBanner(bannerForm)
    }

    if (response.success) {
      ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
      dialogVisible.value = false
      loadBanners()
    } else {
      ElMessage.error(response.message || '操作失败')
    }
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const toggleStatus = async (banner: any) => {
  try {
    const newStatus = banner.status === 'active' ? 'inactive' : 'active'
    const response = await contentApi.updateBanner(banner._id, { status: newStatus })
    if (response.success) {
      ElMessage.success(`已${newStatus === 'active' ? '启用' : '禁用'}`)
      loadBanners()
    } else {
      ElMessage.error(response.message || '操作失败')
    }
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const deleteBanner = async (banner: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除轮播图 "${banner.title}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const response = await contentApi.deleteBanner(banner._id)
    if (response.success) {
      ElMessage.success('删除成功')
      loadBanners()
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const formatTime = (time: string) => {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
}

onMounted(() => {
  loadBanners()
})
</script>

<style scoped>
.banners-page {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.header-left h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #303133;
}

.page-subtitle {
  margin: 0;
  font-size: 14px;
  color: #909399;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.danger-text {
  color: #f56c6c;
}
</style>

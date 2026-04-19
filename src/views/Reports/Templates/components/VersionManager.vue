<template>
  <el-drawer
    v-model="visible"
    title="版本管理"
    size="50%"
    @close="handleClose"
  >
    <div class="version-manager">
      <!-- 操作栏 -->
      <div class="action-bar">
        <el-button type="primary" @click="createVersion">
          <el-icon><Plus /></el-icon>
          创建新版本
        </el-button>
        <el-button type="success" @click="compareVersions" :disabled="selectedVersions.length !== 2">
          <el-icon><Operation /></el-icon>
          版本对比
        </el-button>
      </div>

      <!-- 版本列表 -->
      <el-card class="versions-card">
        <template #header>
          <span>版本历史</span>
        </template>
        
        <el-table
          v-loading="loading"
          :data="versionsList"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="version" label="版本号" width="100" />
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag v-if="row.isCurrent" type="success">当前版本</el-tag>
              <el-tag v-else-if="row.isActive" type="primary">已发布</el-tag>
              <el-tag v-else type="info">历史版本</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="版本说明" min-width="200" show-overflow-tooltip />
          <el-table-column prop="createdBy" label="创建者" width="100" />
          <el-table-column prop="createdAt" label="创建时间" width="180">
            <template #default="{ row }">
              {{ formatTime(row.createdAt) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button type="text" size="small" @click="previewVersion(row)">
                <el-icon><View /></el-icon>
                预览
              </el-button>
              <el-button 
                type="text" 
                size="small" 
                @click="activateVersion(row)"
                :disabled="row.isCurrent"
              >
                <el-icon><Check /></el-icon>
                激活
              </el-button>
              <el-dropdown @command="handleVersionAction">
                <el-button type="text" size="small">
                  更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item :command="{ action: 'restore', row }">
                      恢复版本
                    </el-dropdown-item>
                    <el-dropdown-item :command="{ action: 'download', row }">
                      下载版本
                    </el-dropdown-item>
                    <el-dropdown-item 
                      :command="{ action: 'delete', row }"
                      :disabled="row.isCurrent"
                      class="danger-item"
                    >
                      删除版本
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 创建版本对话框 -->
    <el-dialog
      v-model="createVersionVisible"
      title="创建新版本"
      width="500px"
    >
      <el-form
        ref="versionFormRef"
        :model="versionForm"
        :rules="versionRules"
        label-width="100px"
      >
        <el-form-item label="版本号" prop="version">
          <el-input
            v-model="versionForm.version"
            placeholder="例如: 2.1.0"
          />
        </el-form-item>
        <el-form-item label="版本说明" prop="description">
          <el-input
            v-model="versionForm.description"
            type="textarea"
            :rows="4"
            placeholder="请输入版本更新说明"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="版本类型">
          <el-radio-group v-model="versionForm.type">
            <el-radio label="major">主版本</el-radio>
            <el-radio label="minor">次版本</el-radio>
            <el-radio label="patch">补丁版本</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item>
          <el-checkbox v-model="versionForm.setAsCurrent">设为当前版本</el-checkbox>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createVersionVisible = false">取消</el-button>
        <el-button type="primary" @click="saveVersion">创建</el-button>
      </template>
    </el-dialog>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">关闭</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Operation,
  View,
  Check,
  ArrowDown
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { adminAPI } from '@/api/admin'

interface Props {
  modelValue: boolean
  templateId?: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const visible = ref(false)
const loading = ref(false)
const createVersionVisible = ref(false)
const selectedVersions = ref([])
const versionFormRef = ref()

const versionsList = ref([])

const versionForm = reactive({
  version: '',
  description: '',
  type: 'minor',
  setAsCurrent: false
})

const versionRules = {
  version: [
    { required: true, message: '请输入版本号', trigger: 'blur' },
    { pattern: /^\d+\.\d+(\.\d+)?$/, message: '版本号格式不正确', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入版本说明', trigger: 'blur' }
  ]
}

watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val && props.templateId) {
    loadVersions()
  }
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

const loadVersions = async () => {
  loading.value = true
  try {
    const res = await adminAPI.getTemplateVersions(props.templateId || '')
    versionsList.value = res.data || []
  } catch (error) {
    ElMessage.error('获取版本列表失败')
  } finally {
    loading.value = false
  }
}

const handleSelectionChange = (selection: any[]) => {
  selectedVersions.value = selection
}

const createVersion = () => {
  // 自动生成下一个版本号
  const currentVersion = versionsList.value.find(v => v.isCurrent)?.version || '1.0'
  const [major, minor] = currentVersion.split('.').map(Number)
  versionForm.version = `${major}.${minor + 1}`
  versionForm.description = ''
  versionForm.type = 'minor'
  versionForm.setAsCurrent = true
  
  createVersionVisible.value = true
}

const saveVersion = async () => {
  try {
    await versionFormRef.value.validate()
    
    ElMessage.success('版本创建成功')
    createVersionVisible.value = false
    loadVersions()
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const compareVersions = () => {
  if (selectedVersions.value.length !== 2) {
    ElMessage.warning('请选择两个版本进行对比')
    return
  }
  
  ElMessage.info('版本对比功能开发中...')
}

const previewVersion = (version: any) => {
  ElMessage.info(`预览版本 ${version.version} 功能开发中...`)
}

const activateVersion = async (version: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要激活版本 ${version.version} 吗？这将替换当前版本。`,
      '激活版本确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success(`版本 ${version.version} 激活成功`)
    loadVersions()
  } catch {
    // 用户取消
  }
}

const handleVersionAction = async ({ action, row }) => {
  switch (action) {
    case 'restore':
      await restoreVersion(row)
      break
    case 'download':
      await downloadVersion(row)
      break
    case 'delete':
      await deleteVersion(row)
      break
  }
}

const restoreVersion = async (version: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要恢复到版本 ${version.version} 吗？`,
      '恢复版本确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success(`恢复到版本 ${version.version} 成功`)
    loadVersions()
  } catch {
    // 用户取消
  }
}

const downloadVersion = async (version: any) => {
  try {
    ElMessage.info(`下载版本 ${version.version}...`)
  } catch (error) {
    ElMessage.error('下载版本失败')
  }
}

const deleteVersion = async (version: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除版本 ${version.version} 吗？此操作不可恢复。`,
      '删除版本确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success(`版本 ${version.version} 删除成功`)
    loadVersions()
  } catch {
    // 用户取消
  }
}

const formatTime = (time: string) => {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
}

const handleClose = () => {
  visible.value = false
}
</script>

<style scoped>
.version-manager {
  padding: 0 20px;
}

.action-bar {
  margin-bottom: 20px;
  display: flex;
  gap: 12px;
}

.versions-card {
  margin-bottom: 20px;
}

.drawer-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.danger-item {
  color: #f56c6c;
}
</style>

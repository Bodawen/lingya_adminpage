<template>
  <div class="activation-codes-container">
    <!-- 页面头部 -->
    <el-card class="header-card" shadow="never">
      <div class="header-content">
        <div>
          <h2>激活码管理</h2>
          <p class="sub-title">管理激活码的生成、分配和使用情况</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" :icon="Plus" @click="showGenerateDialog">
            批量生成激活码
          </el-button>
          <el-button :icon="Download" @click="exportCodes">
            导出激活码
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <el-statistic title="总激活码数" :value="stats.total">
            <template #suffix>
              <el-icon><Tickets /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <el-statistic title="未使用" :value="stats.unused">
            <template #suffix>
              <el-icon><Check /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <el-statistic title="已使用" :value="stats.used">
            <template #suffix>
              <el-icon><CircleCheck /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <el-statistic title="使用率" :value="stats.usageRate" suffix="%">
            <template #suffix>
              <span>%</span>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选和表格 -->
    <el-card shadow="never" class="table-card">
      <!-- 筛选条件 -->
      <div class="filter-container">
        <el-form :inline="true" :model="filterForm" class="filter-form">
          <el-form-item label="经销商">
            <el-select v-model="filterForm.distributorId" placeholder="全部" clearable style="width: 200px">
              <el-option label="全部" value="" />
              <el-option
                v-for="dist in distributors"
                :key="dist.id"
                :label="dist.name"
                :value="dist.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 150px">
              <el-option label="全部" value="" />
              <el-option label="未使用" value="unused" />
              <el-option label="已使用" value="used" />
              <el-option label="已过期" value="expired" />
            </el-select>
          </el-form-item>
          <el-form-item label="创建时间">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              @change="handleDateRangeChange"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
            <el-button :icon="Refresh" @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 激活码表格 -->
      <el-table
        :data="codesList"
        style="width: 100%"
        v-loading="loading"
        stripe
      >
        <el-table-column prop="code" label="激活码" min-width="180" fixed>
          <template #default="{ row }">
            <el-text class="code-text">{{ row.code }}</el-text>
            <el-button
              link
              type="primary"
              :icon="CopyDocument"
              @click="copyCode(row.code)"
              size="small"
              style="margin-left: 8px"
            >
              复制
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="distributorName" label="经销商" min-width="120" />
        <el-table-column label="授权模块" min-width="200">
          <template #default="{ row }">
            <el-tag
              v-for="module in row.modules"
              :key="module"
              size="small"
              style="margin-right: 4px"
            >
              {{ getModuleName(module) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag
              :type="getStatusType(row.status)"
              size="small"
            >
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="使用信息" min-width="200">
          <template #default="{ row }">
            <div v-if="row.status === 'used'">
              <div>用户：{{ row.usedByUserName }}</div>
              <div style="color: #909399; font-size: 12px">
                {{ formatDate(row.usedAt) }}
              </div>
            </div>
            <el-text v-else type="info">-</el-text>
          </template>
        </el-table-column>
        <el-table-column prop="expiresAt" label="过期时间" width="180">
          <template #default="{ row }">
            <span v-if="row.expiresAt">{{ formatDate(row.expiresAt) }}</span>
            <el-text v-else type="success">永久有效</el-text>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              size="small"
              @click="viewDetails(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="row.status === 'unused'"
              link
              type="danger"
              size="small"
              @click="deleteCode(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 生成激活码对话框 -->
    <el-dialog
      v-model="generateDialog.visible"
      title="批量生成激活码"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="generateFormRef"
        :model="generateDialog.form"
        :rules="generateDialog.rules"
        label-width="120px"
      >
        <el-form-item label="生成数量" prop="count">
          <el-input-number
            v-model="generateDialog.form.count"
            :min="1"
            :max="1000"
            placeholder="请输入生成数量"
          />
          <el-text type="info" size="small" style="margin-left: 12px">
            一次最多生成1000个
          </el-text>
        </el-form-item>
        <el-form-item label="经销商" prop="distributorId">
          <el-select
            v-model="generateDialog.form.distributorId"
            placeholder="请选择经销商"
            clearable
            filterable
            style="width: 100%"
          >
            <el-option label="直营" value="" />
            <el-option
              v-for="dist in distributors"
              :key="dist.id"
              :label="dist.name"
              :value="dist.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="授权模块" prop="modules">
          <el-checkbox-group v-model="generateDialog.form.modules">
            <el-checkbox label="major-selection">我要选专业</el-checkbox>
            <el-checkbox label="subject-selection">我要选科</el-checkbox>
            <el-checkbox label="assessment">测评模块</el-checkbox>
            <el-checkbox label="career-path">升学路径</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="有效期">
          <el-radio-group v-model="generateDialog.form.expirationType">
            <el-radio label="永久">永久有效</el-radio>
            <el-radio label="自定义">自定义时间</el-radio>
          </el-radio-group>
          <el-date-picker
            v-if="generateDialog.form.expirationType === '自定义'"
            v-model="generateDialog.form.expiresAt"
            type="datetime"
            placeholder="选择过期时间"
            style="margin-top: 12px; width: 100%"
          />
        </el-form-item>
        <el-form-item label="前缀" prop="prefix">
          <el-input
            v-model="generateDialog.form.prefix"
            placeholder="激活码前缀，如LY"
            maxlength="4"
            style="width: 200px"
          />
          <el-text type="info" size="small" style="margin-left: 12px">
            格式：{{ generateDialog.form.prefix }}-XXXX-XXXX-XXXX
          </el-text>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="generateDialog.visible = false">取消</el-button>
          <el-button type="primary" @click="handleGenerate" :loading="generateDialog.loading">
            生成
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 激活码详情对话框 -->
    <el-dialog
      v-model="detailDialog.visible"
      title="激活码详情"
      width="600px"
    >
      <el-descriptions :column="1" border v-if="detailDialog.data">
        <el-descriptions-item label="激活码">
          <el-text class="code-text">{{ detailDialog.data.code }}</el-text>
        </el-descriptions-item>
        <el-descriptions-item label="经销商">
          {{ detailDialog.data.distributorName || '直营' }}
        </el-descriptions-item>
        <el-descriptions-item label="授权模块">
          <el-tag
            v-for="module in detailDialog.data.modules"
            :key="module"
            size="small"
            style="margin-right: 4px"
          >
            {{ getModuleName(module) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(detailDialog.data.status)">
            {{ getStatusText(detailDialog.data.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ formatDate(detailDialog.data.createdAt) }}
        </el-descriptions-item>
        <el-descriptions-item label="创建人">
          {{ detailDialog.data.createdBy || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="过期时间">
          <span v-if="detailDialog.data.expiresAt">
            {{ formatDate(detailDialog.data.expiresAt) }}
          </span>
          <el-text v-else type="success">永久有效</el-text>
        </el-descriptions-item>
        <el-descriptions-item label="使用用户" v-if="detailDialog.data.status === 'used'">
          {{ detailDialog.data.usedByUserName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="使用时间" v-if="detailDialog.data.status === 'used'">
          {{ formatDate(detailDialog.data.usedAt) }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  Plus,
  Download,
  Search,
  Refresh,
  Tickets,
  Check,
  CircleCheck,
  CopyDocument
} from '@element-plus/icons-vue'
import { activationCodeApi } from '@/api/cloud'
import dayjs from 'dayjs'

// 数据定义
const loading = ref(false)
const codesList = ref<any[]>([])
const distributors = ref<any[]>([])

// 统计数据
const stats = reactive({
  total: 0,
  unused: 0,
  used: 0,
  expired: 0,
  usageRate: 0
})

// 筛选表单
const filterForm = reactive({
  distributorId: '',
  status: '',
  startDate: '',
  endDate: ''
})

const dateRange = ref<[string, string] | null>(null)

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

// 生成对话框
const generateDialog = reactive({
  visible: false,
  loading: false,
  form: {
    count: 10,
    distributorId: '',
    distributorName: '',
    modules: [] as string[],
    expirationType: '永久',
    expiresAt: null as Date | null,
    prefix: 'LY'
  },
  rules: {
    count: [{ required: true, message: '请输入生成数量', trigger: 'blur' }],
    modules: [{ required: true, message: '请选择授权模块', trigger: 'change' }]
  } as FormRules
})

const generateFormRef = ref<FormInstance>()

// 详情对话框
const detailDialog = reactive({
  visible: false,
  data: null as any
})

// 生命周期
onMounted(() => {
  loadCodesList()
  loadStats()
  loadDistributors()
})

// 方法定义
async function loadCodesList() {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      distributorId: filterForm.distributorId,
      status: filterForm.status
    }
    const response = await activationCodeApi.getActivationCodes(params)
    if (response.success) {
      codesList.value = response.data?.list || []
      pagination.total = response.data?.total || 0
    }
  } catch (error) {
    console.error('加载激活码列表失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

async function loadStats() {
  try {
    const response = await activationCodeApi.getActivationCodeStats()
    if (response.success) {
      const data = response.data || {}
      stats.total = data.total || 0
      stats.unused = data.unused || 0
      stats.used = data.used || 0
      stats.expired = data.expired || 0
      stats.usageRate = data.total > 0 ? Number(((data.used / data.total) * 100).toFixed(1)) : 0
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

async function loadDistributors() {
  try {
    // 从激活码统计中获取分销商信息
    const response = await activationCodeApi.getActivationCodeStats()
    if (response.success) {
      const codes = response.data?.codes || []
      const distributorMap = new Map<string, any>()
      codes.forEach((code: any) => {
        if (code.distributorId && !distributorMap.has(code.distributorId)) {
          distributorMap.set(code.distributorId, {
            _id: code.distributorId,
            name: code.distributorName || `分销商${code.distributorId.substring(0, 6)}`
          })
        }
      })
      distributors.value = Array.from(distributorMap.values())
    }
  } catch (error) {
    console.error('加载经销商列表失败:', error)
  }
}

function handleDateRangeChange(dates: [string, string] | null) {
  if (dates) {
    filterForm.startDate = dates[0]
    filterForm.endDate = dates[1]
  } else {
    filterForm.startDate = ''
    filterForm.endDate = ''
  }
}

function handleSearch() {
  pagination.page = 1
  loadCodesList()
  loadStats()
}

function handleReset() {
  Object.assign(filterForm, {
    distributorId: '',
    status: '',
    startDate: '',
    endDate: ''
  })
  dateRange.value = null
  handleSearch()
}

function handleSizeChange() {
  pagination.page = 1
  loadCodesList()
}

function handlePageChange() {
  loadCodesList()
}

function showGenerateDialog() {
  generateDialog.visible = true
  // 重置表单
  Object.assign(generateDialog.form, {
    count: 10,
    distributorId: '',
    distributorName: '',
    modules: [],
    expirationType: '永久',
    expiresAt: null,
    prefix: 'LY'
  })
}

async function handleGenerate() {
  if (!generateFormRef.value) return

  await generateFormRef.value.validate(async (valid) => {
    if (valid) {
      generateDialog.loading = true
      try {
        const params = {
          count: generateDialog.form.count,
          distributorId: generateDialog.form.distributorId,
          distributorName: distributors.value.find(d => d.id === generateDialog.form.distributorId)?.name || '直营',
          modules: generateDialog.form.modules,
          expiresAt: generateDialog.form.expirationType === '自定义' ? generateDialog.form.expiresAt : null,
          prefix: generateDialog.form.prefix
        }
        
        const response = await activationCodeApi.generateActivationCodes(params)
        
        if (response.success) {
          ElMessage.success(`成功生成 ${params.count} 个激活码`)
          generateDialog.visible = false
          loadCodesList()
          loadStats()
        } else {
          ElMessage.error(response.message || '生成失败')
        }
      } catch (error) {
        console.error('生成激活码失败:', error)
        ElMessage.error('生成失败')
      } finally {
        generateDialog.loading = false
      }
    }
  })
}

async function exportCodes() {
  try {
    const response = await activationCodeApi.exportActivationCodes(filterForm)
    if (response.success) {
      // 导出为CSV
      const csvContent = convertToCSV(response.data.records)
      downloadCSV(csvContent, `激活码导出_${dayjs().format('YYYYMMDD_HHmmss')}.csv`)
      ElMessage.success('导出成功')
    }
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

function convertToCSV(data: any[]): string {
  if (data.length === 0) return ''
  
  const headers = Object.keys(data[0])
  const rows = data.map(row => headers.map(header => row[header]).join(','))
  return [headers.join(','), ...rows].join('\n')
}

function downloadCSV(content: string, filename: string) {
  const blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
}

function copyCode(code: string) {
  navigator.clipboard.writeText(code).then(() => {
    ElMessage.success('复制成功')
  }).catch(() => {
    ElMessage.error('复制失败')
  })
}

function viewDetails(row: any) {
  detailDialog.data = row
  detailDialog.visible = true
}

async function deleteCode(row: any) {
  try {
    await ElMessageBox.confirm(
      `确定要删除激活码 ${row.code} 吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await activationCodeApi.deleteActivationCode(row._id)
    if (response.success) {
      ElMessage.success('删除成功')
      loadCodesList()
      loadStats()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

function getModuleName(module: string): string {
  const moduleNames: Record<string, string> = {
    'major-selection': '选专业',
    'subject-selection': '选科',
    'assessment': '测评',
    'career-path': '升学路径'
  }
  return moduleNames[module] || module
}

function getStatusText(status: string): string {
  const statusMap: Record<string, string> = {
    unused: '未使用',
    used: '已使用',
    expired: '已过期'
  }
  return statusMap[status] || status
}

function getStatusType(status: string): 'success' | 'info' | 'warning' | 'danger' {
  const typeMap: Record<string, 'success' | 'info' | 'warning' | 'danger'> = {
    unused: 'success',
    used: 'info',
    expired: 'danger'
  }
  return typeMap[status] || 'info'
}

function formatDate(date: any): string {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}
</script>

<style scoped lang="scss">
.activation-codes-container {
  padding: 20px;
}

.header-card {
  margin-bottom: 20px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;

  h2 {
    margin: 0 0 8px 0;
    font-size: 20px;
    font-weight: 600;
  }

  .sub-title {
    margin: 0;
    color: #909399;
    font-size: 14px;
  }
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  :deep(.el-card__body) {
    padding: 20px;
  }
}

.table-card {
  .filter-container {
    margin-bottom: 20px;
  }

  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}

.code-text {
  font-family: 'Courier New', monospace;
  font-weight: 600;
  font-size: 14px;
}
</style>










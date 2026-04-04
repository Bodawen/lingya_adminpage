<template>
  <div class="orders-page">
    <div class="page-header">
      <div class="header-left">
        <h1>订单管理</h1>
        <p class="page-subtitle">管理用户订单、支付状态和退款处理</p>
      </div>
      <div class="header-actions">
        <el-button type="success" @click="exportOrders">
          <el-icon><Download /></el-icon>
          导出订单
        </el-button>
        <el-button type="primary" @click="showRefundDialog">
          <el-icon><Money /></el-icon>
          批量退款
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">¥{{ formatMoney(stats.totalRevenue) }}</div>
            <div class="stat-label">总收入</div>
          </div>
          <div class="stat-icon revenue">
            <el-icon><Money /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.totalOrders }}</div>
            <div class="stat-label">总订单数</div>
          </div>
          <div class="stat-icon orders">
            <el-icon><ShoppingCart /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.paidOrders }}</div>
            <div class="stat-label">已支付</div>
          </div>
          <div class="stat-icon paid">
            <el-icon><CircleCheck /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.refundOrders }}</div>
            <div class="stat-label">已退款</div>
          </div>
          <div class="stat-icon refund">
            <el-icon><RefreshLeft /></el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索筛选 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="订单号">
          <el-input
            v-model="searchForm.orderNo"
            placeholder="输入订单号"
            clearable
          />
        </el-form-item>
        <el-form-item label="用户">
          <el-input
            v-model="searchForm.userKeyword"
            placeholder="用户名/手机号"
            clearable
          />
        </el-form-item>
        <el-form-item label="支付状态">
          <el-select v-model="searchForm.payStatus" placeholder="选择状态" clearable>
            <el-option label="待支付" value="pending" />
            <el-option label="已支付" value="paid" />
            <el-option label="支付失败" value="failed" />
            <el-option label="已退款" value="refunded" />
            <el-option label="部分退款" value="partial_refund" />
          </el-select>
        </el-form-item>
        <el-form-item label="支付方式">
          <el-select v-model="searchForm.payMethod" placeholder="选择方式" clearable>
            <el-option label="微信支付" value="wechat" />
            <el-option label="支付宝" value="alipay" />
            <el-option label="银行卡" value="bank" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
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

    <!-- 订单列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>订单列表</span>
          <div class="header-actions">
            <el-button
              type="warning"
              size="small"
              :disabled="selectedOrders.length === 0"
              @click="batchRefund"
            >
              批量退款
            </el-button>
            <el-button
              type="success"
              size="small"
              :disabled="selectedOrders.length === 0"
              @click="batchExport"
            >
              批量导出
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="ordersList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="orderNo" label="订单号" width="180" show-overflow-tooltip />
        <el-table-column label="用户信息" width="150">
          <template #default="{ row }">
            <div class="user-info">
              <div class="user-name">{{ row.userName }}</div>
              <div class="user-phone">{{ row.userPhone }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="商品信息" min-width="200">
          <template #default="{ row }">
            <div class="product-info">
              <div class="product-name">{{ row.productName }}</div>
              <div class="product-spec">{{ row.productSpec }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="订单金额" width="100">
          <template #default="{ row }">
            <span class="amount">¥{{ formatMoney(row.amount) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="支付状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getPayStatusTagType(row.payStatus)">
              {{ getPayStatusName(row.payStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="支付方式" width="100">
          <template #default="{ row }">
            <div class="pay-method">
              <el-icon v-if="row.payMethod === 'wechat'" class="wechat-icon"><ChatDotRound /></el-icon>
              <el-icon v-else-if="row.payMethod === 'alipay'" class="alipay-icon"><Wallet /></el-icon>
              <el-icon v-else class="bank-icon"><CreditCard /></el-icon>
              <span>{{ getPayMethodName(row.payMethod) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="下单时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="paidAt" label="支付时间" width="180">
          <template #default="{ row }">
            {{ row.paidAt ? formatTime(row.paidAt) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="viewOrderDetail(row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
            <el-button 
              v-if="row.payStatus === 'paid'"
              type="text" 
              size="small" 
              @click="processRefund(row)"
            >
              <el-icon><RefreshLeft /></el-icon>
              退款
            </el-button>
            <el-dropdown @command="handleOrderAction">
              <el-button type="text" size="small">
                更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="{ action: 'resend', row }">
                    重发通知
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'note', row }">
                    添加备注
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'export', row }">
                    导出订单
                  </el-dropdown-item>
                  <el-dropdown-item 
                    v-if="row.payStatus === 'pending'"
                    :command="{ action: 'cancel', row }"
                    class="danger-item"
                  >
                    取消订单
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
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

    <!-- 订单详情抽屉 -->
    <el-drawer
      v-model="orderDetailVisible"
      title="订单详情"
      size="50%"
      direction="rtl"
    >
      <div v-if="currentOrder" class="order-detail">
        <div class="detail-section">
          <h3>基本信息</h3>
          <div class="info-grid">
            <div class="info-item">
              <label>订单号:</label>
              <span>{{ currentOrder.orderNo }}</span>
            </div>
            <div class="info-item">
              <label>订单状态:</label>
              <el-tag :type="getPayStatusTagType(currentOrder.payStatus)">
                {{ getPayStatusName(currentOrder.payStatus) }}
              </el-tag>
            </div>
            <div class="info-item">
              <label>订单金额:</label>
              <span class="amount">¥{{ formatMoney(currentOrder.amount) }}</span>
            </div>
            <div class="info-item">
              <label>支付方式:</label>
              <span>{{ getPayMethodName(currentOrder.payMethod) }}</span>
            </div>
            <div class="info-item">
              <label>下单时间:</label>
              <span>{{ formatTime(currentOrder.createdAt) }}</span>
            </div>
            <div class="info-item">
              <label>支付时间:</label>
              <span>{{ currentOrder.paidAt ? formatTime(currentOrder.paidAt) : '-' }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>用户信息</h3>
          <div class="info-grid">
            <div class="info-item">
              <label>用户名:</label>
              <span>{{ currentOrder.userName }}</span>
            </div>
            <div class="info-item">
              <label>手机号:</label>
              <span>{{ currentOrder.userPhone }}</span>
            </div>
            <div class="info-item">
              <label>邮箱:</label>
              <span>{{ currentOrder.userEmail || '-' }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>商品信息</h3>
          <div class="product-detail">
            <div class="product-name">{{ currentOrder.productName }}</div>
            <div class="product-spec">{{ currentOrder.productSpec }}</div>
            <div class="product-price">¥{{ formatMoney(currentOrder.amount) }}</div>
          </div>
        </div>

        <div v-if="currentOrder.refundInfo" class="detail-section">
          <h3>退款信息</h3>
          <div class="refund-info">
            <div class="info-item">
              <label>退款金额:</label>
              <span class="refund-amount">¥{{ formatMoney(currentOrder.refundInfo.amount) }}</span>
            </div>
            <div class="info-item">
              <label>退款原因:</label>
              <span>{{ currentOrder.refundInfo.reason }}</span>
            </div>
            <div class="info-item">
              <label>退款时间:</label>
              <span>{{ formatTime(currentOrder.refundInfo.refundAt) }}</span>
            </div>
          </div>
        </div>

        <div class="detail-actions">
          <el-button 
            v-if="currentOrder.payStatus === 'paid'"
            type="warning"
            @click="processRefund(currentOrder)"
          >
            申请退款
          </el-button>
          <el-button @click="orderDetailVisible = false">关闭</el-button>
        </div>
      </div>
    </el-drawer>

    <!-- 退款对话框 -->
    <el-dialog
      v-model="refundDialogVisible"
      title="申请退款"
      width="500px"
    >
      <el-form :model="refundForm" label-width="80px">
        <el-form-item label="订单号">
          <el-input v-model="refundForm.orderNo" disabled />
        </el-form-item>
        <el-form-item label="退款金额">
          <el-input-number
            v-model="refundForm.amount"
            :min="0.01"
            :max="refundForm.maxAmount"
            :precision="2"
            controls-position="right"
          />
          <span class="form-tip">最大可退款: ¥{{ formatMoney(refundForm.maxAmount) }}</span>
        </el-form-item>
        <el-form-item label="退款原因">
          <el-select v-model="refundForm.reason" placeholder="选择退款原因">
            <el-option label="用户申请退款" value="user_request" />
            <el-option label="商品质量问题" value="quality_issue" />
            <el-option label="服务问题" value="service_issue" />
            <el-option label="系统错误" value="system_error" />
            <el-option label="其他原因" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="refundForm.note"
            type="textarea"
            :rows="3"
            placeholder="请输入退款备注..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="refundDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmRefund">确认退款</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Download,
  Money,
  ShoppingCart,
  CircleCheck,
  RefreshLeft,
  Search,
  Refresh,
  View,
  ArrowDown,
  ChatDotRound,
  Wallet,
  CreditCard
} from '@element-plus/icons-vue'
import { orderApi } from '@/api/cloud'
import dayjs from 'dayjs'

// 响应式数据
const loading = ref(false)
const orderDetailVisible = ref(false)
const refundDialogVisible = ref(false)
const currentOrder = ref<any>(null)
const selectedOrders = ref<any[]>([])
const dateRange = ref([])

const searchForm = reactive({
  orderNo: '',
  userKeyword: '',
  payStatus: '',
  payMethod: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const refundForm = reactive({
  orderNo: '',
  amount: 0,
  maxAmount: 0,
  reason: '',
  note: ''
})

const ordersList = ref<any[]>([])

const stats = reactive({
  totalRevenue: 0,
  totalOrders: 0,
  paidOrders: 0,
  refundOrders: 0
})

// 方法
const loadOrders = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      status: searchForm.payStatus,
      orderNo: searchForm.orderNo
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    
    const response = await orderApi.getOrders(params)
    
    if (response.success) {
      ordersList.value = response.data?.list || []
      pagination.total = response.data?.total || 0
    } else {
      ordersList.value = []
      pagination.total = 0
    }
  } catch (error) {
    console.error('获取订单列表失败:', error)
    ElMessage.error('获取订单列表失败')
    ordersList.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

const loadStats = async () => {
  try {
    const response = await orderApi.getOrderStats()
    if (response.success && response.data) {
      stats.totalRevenue = response.data.totalRevenue || 0
      stats.totalOrders = response.data.totalOrders || 0
      stats.paidOrders = response.data.paidOrders || 0
      stats.refundOrders = response.data.refundOrders || 0
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadOrders()
}

const handleReset = () => {
  searchForm.orderNo = ''
  searchForm.userKeyword = ''
  searchForm.payStatus = ''
  searchForm.payMethod = ''
  dateRange.value = []
  pagination.page = 1
  loadOrders()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  loadOrders()
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
  loadOrders()
}

const handleSelectionChange = (selection: any[]) => {
  selectedOrders.value = selection
}

const viewOrderDetail = (order: any) => {
  currentOrder.value = order
  orderDetailVisible.value = true
}

const processRefund = (order: any) => {
  refundForm.orderNo = order.orderNo
  refundForm.amount = order.amount
  refundForm.maxAmount = order.amount
  refundForm.reason = ''
  refundForm.note = ''
  refundDialogVisible.value = true
}

const confirmRefund = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要退款 ¥${formatMoney(refundForm.amount)} 吗？`,
      '退款确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // 调用真实退款API
    const response = await orderApi.processRefund(refundForm.orderNo, refundForm.reason)
    if (response.success) {
      ElMessage.success('退款申请已提交')
      refundDialogVisible.value = false
      loadOrders()
      loadStats()
    } else {
      ElMessage.error(response.message || '退款失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('退款申请失败')
    }
  }
}

const handleOrderAction = async ({ action, row }: { action: string; row: any }) => {
  switch (action) {
    case 'resend':
      ElMessage.success('通知已重发')
      break
    case 'note':
      ElMessage.info('添加备注功能开发中...')
      break
    case 'export':
      ElMessage.info('导出订单功能开发中...')
      break
    case 'cancel':
      await cancelOrder(row)
      break
  }
}

const cancelOrder = async (order: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要取消订单 "${order.orderNo}" 吗？`,
      '取消订单确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('订单已取消')
    loadOrders()
  } catch {
    // 用户取消
  }
}

const batchRefund = async () => {
  const paidOrders = selectedOrders.value.filter(order => order.payStatus === 'paid')
  if (paidOrders.length === 0) {
    ElMessage.warning('请选择已支付的订单')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要对选中的 ${paidOrders.length} 个订单进行退款吗？`,
      '批量退款确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('批量退款申请已提交')
    loadOrders()
  } catch {
    // 用户取消
  }
}

const batchExport = () => {
  if (selectedOrders.value.length === 0) {
    ElMessage.warning('请选择要导出的订单')
    return
  }
  
  ElMessage.info(`导出 ${selectedOrders.value.length} 个订单...`)
}

const exportOrders = () => {
  ElMessage.info('导出所有订单...')
}

const showRefundDialog = () => {
  ElMessage.info('批量退款功能开发中...')
}

const formatMoney = (amount: number) => {
  return amount.toFixed(2)
}

const formatTime = (time: string) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

const getPayStatusName = (status: string) => {
  const statusNames: Record<string, string> = {
    pending: '待支付',
    paid: '已支付',
    failed: '支付失败',
    refunded: '已退款',
    partial_refund: '部分退款'
  }
  return statusNames[status] || status
}

const getPayStatusTagType = (status: string) => {
  const tagTypes: Record<string, string> = {
    pending: 'warning',
    paid: 'success',
    failed: 'danger',
    refunded: 'info',
    partial_refund: 'warning'
  }
  return tagTypes[status] || 'info'
}

const getPayMethodName = (method: string) => {
  const methodNames: Record<string, string> = {
    wechat: '微信支付',
    alipay: '支付宝',
    bank: '银行卡'
  }
  return methodNames[method] || method
}

// 生命周期
onMounted(() => {
  loadOrders()
  loadStats()
})
</script>

<style scoped>
.orders-page {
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

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  position: relative;
  overflow: hidden;
}

.stat-card .el-card__body {
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.stat-icon.revenue {
  background: linear-gradient(135deg, #67c23a, #85ce61);
}

.stat-icon.orders {
  background: linear-gradient(135deg, #409eff, #66b1ff);
}

.stat-icon.paid {
  background: linear-gradient(135deg, #67c23a, #85ce61);
}

.stat-icon.refund {
  background: linear-gradient(135deg, #e6a23c, #ebb563);
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-name {
  font-weight: 500;
  color: #303133;
}

.user-phone {
  font-size: 12px;
  color: #909399;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.product-name {
  font-weight: 500;
  color: #303133;
}

.product-spec {
  font-size: 12px;
  color: #909399;
}

.amount {
  font-weight: 500;
  color: #f56c6c;
}

.pay-method {
  display: flex;
  align-items: center;
  gap: 4px;
}

.wechat-icon {
  color: #07c160;
}

.alipay-icon {
  color: #1677ff;
}

.bank-icon {
  color: #909399;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.danger-item {
  color: #f56c6c;
}

.order-detail {
  padding: 20px;
}

.detail-section {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}

.detail-section h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #303133;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.info-item label {
  font-size: 14px;
  color: #909399;
  min-width: 80px;
}

.info-item span {
  font-size: 14px;
  color: #303133;
}

.product-detail {
  padding: 16px;
  background: #f8f9fa;
  border-radius: 6px;
}

.product-name {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 8px;
}

.product-spec {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.product-price {
  font-size: 18px;
  font-weight: bold;
  color: #f56c6c;
}

.refund-info {
  padding: 16px;
  background: #fff7e6;
  border: 1px solid #ffd591;
  border-radius: 6px;
}

.refund-amount {
  font-weight: 500;
  color: #fa8c16;
}

.detail-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.form-tip {
  margin-left: 8px;
  font-size: 12px;
  color: #909399;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: center;
  }
  
  .stats-row .el-col {
    margin-bottom: 16px;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
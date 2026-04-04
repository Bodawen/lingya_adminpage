<template>
  <div class="orders-page">
    <div class="page-header">
      <h1>订单管理</h1>
      <el-button type="primary" @click="exportOrders">导出订单</el-button>
    </div>
    
    <el-card>
      <el-table :data="ordersList" stripe v-loading="loading">
        <el-table-column prop="_id" label="订单号" width="200" />
        <el-table-column prop="userName" label="用户" />
        <el-table-column prop="amount" label="金额">
          <template #default="{ row }">
            ¥{{ row.amount || 0 }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusName(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间">
          <template #default="{ row }">
            {{ formatTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="viewOrder(row)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { orderApi } from '@/api/cloud'
import dayjs from 'dayjs'

const loading = ref(false)
const ordersList = ref<any[]>([])

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const loadOrders = async () => {
  loading.value = true
  try {
    const response = await orderApi.getOrders({
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    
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
  } finally {
    loading.value = false
  }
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

const exportOrders = () => {
  ElMessage.info('正在导出订单...')
}

const viewOrder = (order: any) => {
  ElMessage.info(`查看订单: ${order._id}`)
}

const formatTime = (time: string | Date) => {
  if (!time) return '-'
  return dayjs(time).format('YYYY-MM-DD HH:mm')
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    'pending': 'warning',
    'paid': 'success',
    'completed': 'success',
    'refunded': 'info',
    'cancelled': 'danger'
  }
  return types[status] || 'info'
}

const getStatusName = (status: string) => {
  const names: Record<string, string> = {
    'pending': '待支付',
    'paid': '已支付',
    'completed': '已完成',
    'refunded': '已退款',
    'cancelled': '已取消'
  }
  return names[status] || status
}

onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.orders-page {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  color: #303133;
}
</style>

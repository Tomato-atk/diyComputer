<template>
  <div class="admin-orders">
    <Sidebar />

    <div class="main-content">
      <TopNav title="订单管理" />

      <!-- 搜索和筛选 -->
      <div class="search-filter">
        <el-input v-model="searchQuery" placeholder="搜索订单ID或客户名" class="search-input" clearable />
        <el-select v-model="statusFilter" placeholder="筛选状态" class="filter-select" clearable>
          <el-option v-for="s in orderStatuses" :key="s.status_id" :label="s.status_name" :value="s.status_name" />
        </el-select>
        <el-button type="primary" @click="fetchOrders" :loading="loading">刷新</el-button>
      </div>

      <!-- 错误信息显示 -->
      <ErrorAlert v-if="error" :message="error" @retry="fetchOrders" @close="error = ''" />

      <!-- 订单列表 -->
      <div class="orders-table">
        <el-table v-loading="loading" :data="paginatedOrders" style="width: 100%">
          <el-table-column prop="order_id" label="订单ID" width="80" />
          <el-table-column prop="customer" label="客户名" width="120" />
          <el-table-column label="总价" width="120">
            <template #default="{ row }">¥{{ row.total_price }}</template>
          </el-table-column>
          <el-table-column label="下单时间" min-width="160">
            <template #default="{ row }">{{ formatDateTime(row.order_time) }}</template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status_name)">{{ row.status_name }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="220" fixed="right">
            <template #default="{ row }">
              <el-button size="small" @click="viewOrder(row)">详情</el-button>
              <el-button size="small" type="primary" @click="openUpdateStatus(row)">状态</el-button>
              <el-button size="small" type="danger" @click="cancelOrder(row)"
                v-if="row.status_name === '待处理'">取消</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 分页 -->
      <el-pagination v-if="filteredOrders.length > 0" class="pagination" layout="total, prev, pager, next"
        :total="filteredOrders.length" v-model:current-page="currentPage" :page-size="pageSize" />

      <!-- 订单详情对话框 -->
      <el-dialog v-model="orderDetailVisible" title="订单详情" width="600px" destroy-on-close>
        <div v-if="selectedOrder" v-loading="loadingDetail">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="订单ID">{{ selectedOrder.order_id }}</el-descriptions-item>
            <el-descriptions-item label="客户名">{{ selectedOrder.customer }}</el-descriptions-item>
            <el-descriptions-item label="状态">{{ selectedOrder.status_name }}</el-descriptions-item>
            <el-descriptions-item label="总金额">¥{{ selectedOrder.total_price }}</el-descriptions-item>
            <el-descriptions-item label="下单时间" :span="2">{{ formatDateTime(selectedOrder.order_time)
            }}</el-descriptions-item>
            <el-descriptions-item label="收货人">{{ selectedOrder.receiver_name }}</el-descriptions-item>
            <el-descriptions-item label="联系电话">{{ selectedOrder.phone }}</el-descriptions-item>
            <el-descriptions-item label="收货地址" :span="2">
              {{ selectedOrder.province }}{{ selectedOrder.city }}{{ selectedOrder.district }}{{
                selectedOrder.detail_address
              }}
            </el-descriptions-item>
          </el-descriptions>

          <h4 style="margin: 20px 0 10px">硬件配置清单</h4>
          <el-table :data="selectedOrder.items" size="small" border>
            <el-table-column prop="brand" label="品牌" width="100" />
            <el-table-column prop="model" label="型号" />
            <el-table-column prop="price" label="单价" width="100">
              <template #default="{ row }">¥{{ row.price }}</template>
            </el-table-column>
          </el-table>
        </div>
      </el-dialog>

      <!-- 更新状态对话框 -->
      <el-dialog v-model="updateStatusVisible" title="更新订单状态" width="350px">
        <el-form label-width="70px">
          <el-form-item label="新状态">
            <el-select v-model="statusForm.status_id" style="width: 100%">
              <el-option v-for="s in orderStatuses" :key="s.status_id" :label="s.status_name" :value="s.status_id" />
            </el-select>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="updateStatusVisible = false">取消</el-button>
          <el-button type="primary" @click="saveOrderStatus" :loading="submitting">确定</el-button>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import Sidebar from '../../components/Sidebar.vue'
import TopNav from '../../components/common/TopNav.vue'
import ErrorAlert from '../../components/common/ErrorAlert.vue'
import ApiService from '../../services/ApiService.js'

// 订单数据（从API获取）
const orders = ref([])

// 订单状态列表
const orderStatuses = [
  { status_id: 1, status_name: '待处理' },
  { status_id: 2, status_name: '已备货' },
  { status_id: 3, status_name: '已装配' },
  { status_id: 4, status_name: '已发货' },
  { status_id: 5, status_name: '已完成' },
  { status_id: 6, status_name: '已取消' }
]

// 状态控制
const loading = ref(false)
const loadingDetail = ref(false)
const submitting = ref(false)
const error = ref('')
const orderDetailVisible = ref(false)
const updateStatusVisible = ref(false)

// 筛选与分页
const searchQuery = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = 10

const selectedOrder = ref(null)
const statusForm = ref({ status_id: null })

// 获取数据
const fetchOrders = async () => {
  loading.value = true
  error.value = ''
  try {
    orders.value = await ApiService.getOrders()
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchOrders)

// 逻辑过滤
const filteredOrders = computed(() => {
  return orders.value.filter(order => {
    const matchSearch = !searchQuery.value ||
      order.order_id.toString().includes(searchQuery.value) ||
      (order.customer && order.customer.toLowerCase().includes(searchQuery.value.toLowerCase()))
    const matchStatus = !statusFilter.value || order.status_name === statusFilter.value
    return matchSearch && matchStatus
  })
})

// 分页后的数据
const paginatedOrders = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredOrders.value.slice(start, start + pageSize)
})

// 查看详情 (合并了硬件查询)
const viewOrder = async (order) => {
  selectedOrder.value = null
  orderDetailVisible.value = true
  loadingDetail.value = true
  try {
    selectedOrder.value = await ApiService.getOrderById(order.order_id)
  } catch (err) {
    ElMessage.error('获取详情失败: ' + err.message)
    orderDetailVisible.value = false
  } finally {
    loadingDetail.value = false
  }
}

// 状态更新
const openUpdateStatus = (order) => {
  selectedOrder.value = order
  statusForm.value.status_id = order.status_id
  updateStatusVisible.value = true
}

const saveOrderStatus = async () => {
  submitting.value = true
  try {
    await ApiService.updateOrderStatus(selectedOrder.value.order_id, statusForm.value.status_id)
    ElMessage.success('状态更新成功')
    updateStatusVisible.value = false
    fetchOrders() // 刷新列表
  } catch (err) {
    ElMessage.error(err.message)
  } finally {
    submitting.value = false
  }
}

const cancelOrder = async (order) => {
  try {
    await ElMessageBox.confirm('确定要取消该订单吗？', '提示', { type: 'warning' })
    await ApiService.updateOrderStatus(order.order_id, 6)
    ElMessage.success('订单已取消')
    fetchOrders()
  } catch (err) {
    if (err !== 'cancel') ElMessage.error(err.message)
  }
}

// 辅助函数
const getStatusType = (s) => {
  const map = { '待处理': 'warning', '已发货': 'success', '已完成': 'success', '已取消': 'danger' }
  return map[s] || ''
}

const formatDateTime = (ts) => ts ? new Date(ts).toLocaleString() : '-'
</script>

<style scoped>
.admin-orders {
  display: flex;
  min-height: 100vh;
  background: #f5f7fa;
}

.main-content {
  flex: 1;
  margin-left: 250px;
  padding: 24px;
}

.search-filter {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.search-input {
  width: 240px;
}

.filter-select {
  width: 140px;
}

.orders-table {
  background: #fff;
  border-radius: 4px;
  padding: 12px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.pagination {
  margin-top: 20px;
  justify-content: flex-end;
}
</style>
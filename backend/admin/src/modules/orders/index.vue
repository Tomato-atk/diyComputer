<template>
  <div class="admin-orders">
    <!-- 侧边栏组件 -->
    <Sidebar />

    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 顶部导航 -->
      <TopNav title="订单管理" />

      <!-- 搜索和筛选 -->
      <div class="search-filter">
        <el-input v-model="searchQuery" placeholder="搜索订单ID或用户" class="search-input">
          <template #append>
            <el-button @click="searchOrders"><i class="el-icon-search"></i></el-button>
          </template>
        </el-input>
        <el-select v-model="statusFilter" placeholder="筛选状态" class="filter-select">
          <el-option label="全部" value=""></el-option>
          <el-option label="待处理" value="待处理"></el-option>
          <el-option label="已备货" value="已备货"></el-option>
          <el-option label="已装配" value="已装配"></el-option>
          <el-option label="已发货" value="已发货"></el-option>
          <el-option label="已完成" value="已完成"></el-option>
          <el-option label="已取消" value="已取消"></el-option>
        </el-select>
      </div>

      <!-- 错误信息显示 -->
      <ErrorAlert
        v-if="error"
        :message="error"
        @retry="fetchOrders"
        @close="error = ''"
      />

      <!-- 订单列表 -->
      <div class="orders-table" v-if="!error">
        <!-- 加载状态 -->
        <Loading
          v-if="loading"
          :model-value="loading"
          text="获取订单数据中..."
        >
          <div class="loading-placeholder">
            <!-- 占位内容，确保加载动画可见 -->
          </div>
        </Loading>
        <el-table v-loading="loading" :data="filteredOrders" style="width: 100%" v-if="!loading && filteredOrders.length > 0">
          <el-table-column prop="order_id" label="订单ID" width="100"></el-table-column>
          <el-table-column prop="user_id" label="用户ID" width="100"></el-table-column>
          <el-table-column prop="total_price" label="总价" width="120">
            <template #default="scope">
              ¥{{ scope.row.total_price }}
            </template>
          </el-table-column>
          <el-table-column prop="order_time" label="下单时间"></el-table-column>
          <el-table-column prop="status_name" label="状态" width="120">
            <template #default="scope">
              <el-tag :type="getStatusType(scope.row.status_name)">
                {{ scope.row.status_name }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="250">
            <template #default="scope">
              <el-button size="small" @click="viewOrder(scope.row)">查看</el-button>
              <el-button size="small" type="primary" @click="updateOrderStatus(scope.row)">更新状态</el-button>
              <el-button size="small" type="danger" @click="cancelOrder(scope.row)" v-if="scope.row.status_name === '待处理'">取消订单</el-button>
            </template>
          </el-table-column>
        </el-table>
        <!-- 没有订单时的提示 -->
        <div v-else-if="!loading && filteredOrders.length === 0" class="no-orders">
          <el-empty description="暂无订单数据" />
        </div>
      </div>

      <!-- 分页 -->
      <div v-if="!error && filteredOrders.length > 0" class="pagination">
        <el-pagination
          layout="total, sizes, prev, pager, next, jumper"
          :total="filteredOrders.length"
          :page-size="pageSize"
          :current-page="currentPage"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        ></el-pagination>
      </div>

      <!-- 订单详情对话框 -->
      <el-dialog
        v-model="orderDetailVisible"
        title="订单详情"
        width="700px"
      >
        <div v-if="selectedOrder" class="order-detail">
          <div class="detail-section">
            <h4>订单信息</h4>
            <div class="detail-item">
              <span class="detail-label">订单ID:</span>
              <span class="detail-value">{{ selectedOrder.order_id }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">用户ID:</span>
              <span class="detail-value">{{ selectedOrder.user_id }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">方案ID:</span>
              <span class="detail-value">{{ selectedOrder.plan_id || '无' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">订单时间:</span>
              <span class="detail-value">{{ selectedOrder.order_time }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">状态:</span>
              <span class="detail-value">{{ selectedOrder.status_name }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">总价:</span>
              <span class="detail-value">¥{{ selectedOrder.total_price }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">支付方式:</span>
              <span class="detail-value">{{ selectedOrder.payment_method || '未支付' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">支付时间:</span>
              <span class="detail-value">{{ selectedOrder.payment_time || '未支付' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">发货时间:</span>
              <span class="detail-value">{{ selectedOrder.delivery_time || '未发货' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">完成时间:</span>
              <span class="detail-value">{{ selectedOrder.completion_time || '未完成' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">收货地址:</span>
              <span class="detail-value">{{ selectedOrder.shipping_address || '未知' }}</span>
            </div>
          </div>
          <div class="detail-section">
            <h4>硬件配置</h4>
            <div v-loading="loadingHardware" class="hardware-list">
              <div v-if="selectedOrder.hardwares && selectedOrder.hardwares.length > 0">
                <div v-for="(item, index) in selectedOrder.hardwares" :key="index" class="hardware-item">
                  <span class="hardware-name">{{ item.brand }} {{ item.model }}</span>
                  <span class="hardware-quantity">x{{ item.quantity }}</span>
                  <span class="hardware-price">¥{{ item.price }}</span>
                </div>
              </div>
              <div v-else class="no-hardware">暂无硬件信息</div>
            </div>
          </div>
        </div>
      </el-dialog>

      <!-- 更新订单状态对话框 -->
      <el-dialog
        v-model="updateStatusVisible"
        title="更新订单状态"
        width="400px"
      >
        <div v-if="selectedOrder" class="update-status">
          <p>当前状态: {{ selectedOrder.status_name }}</p>
          <el-form :model="statusForm" label-width="80px">
            <el-form-item label="新状态">
              <el-select v-model="statusForm.status_id" placeholder="请选择新状态">
                <el-option v-for="status in orderStatuses" :key="status.status_id" :label="status.status_name" :value="status.status_id"></el-option>
              </el-select>
            </el-form-item>
          </el-form>
        </div>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="updateStatusVisible = false">取消</el-button>
            <el-button type="primary" @click="saveOrderStatus">保存</el-button>
          </span>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import Sidebar from '../../components/Sidebar.vue'
import TopNav from '../../components/common/TopNav.vue'
import ErrorAlert from '../../components/common/ErrorAlert.vue'
import Loading from '../../components/common/Loading.vue'
import ApiService from '../../services/ApiService.js'

// 当前用户
const adminUser = ref({ username: '' })

// 订单数据（从API获取）
const orders = ref([])

// 订单状态列表
const orderStatuses = ref([
  { status_id: 1, status_name: '待处理' },
  { status_id: 2, status_name: '已备货' },
  { status_id: 3, status_name: '已装配' },
  { status_id: 4, status_name: '已发货' },
  { status_id: 5, status_name: '已完成' },
  { status_id: 6, status_name: '已取消' }
])

// 加载状态
const loading = ref(false)
const loadingHardware = ref(false)
const error = ref('')

// 从API获取订单数据
const fetchOrders = async () => {
  loading.value = true
  error.value = ''
  try {
    const data = await ApiService.getOrders()
    
    // 确保数据是数组格式
    if (Array.isArray(data)) {
      orders.value = data
    } else {
      // 兼容后端返回的格式
      orders.value = data.data || []
    }
    
  } catch (err) {
    error.value = '获取订单数据失败: ' + err.message
    console.error('获取订单数据失败:', err)
    // 直接显示失败，不使用模拟数据
    orders.value = []
  } finally {
    loading.value = false
  }
}

// 从本地存储获取管理员用户信息
const getAdminUserFromLocalStorage = () => {
  try {
    const adminUserStr = localStorage.getItem('adminUser')
    if (adminUserStr) {
      adminUser.value = JSON.parse(adminUserStr)
    }
  } catch (error) {
    console.error('从本地存储获取管理员用户信息失败:', error)
  }
}

// 页面加载时获取订单数据
onMounted(() => {
  getAdminUserFromLocalStorage()
  fetchOrders()
})

const searchQuery = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const orderDetailVisible = ref(false)
const updateStatusVisible = ref(false)
const selectedOrder = ref(null)

const statusForm = ref({
  status_id: ''
})

// 筛选订单
const filteredOrders = computed(() => {
  let result = orders.value
  
  // 按搜索关键词筛选
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(order => 
      order.order_id.toString().includes(query) ||
      order.user_id.toString().includes(query)
    )
  }
  
  // 按状态筛选
  if (statusFilter.value) {
    result = result.filter(order => order.status_name === statusFilter.value)
  }
  
  return result
})

// 获取状态对应的标签类型
const getStatusType = (status) => {
  switch (status) {
    case '待处理':
      return 'warning'
    case '已备货':
      return 'info'
    case '已装配':
      return 'primary'
    case '已发货':
      return 'success'
    case '已完成':
      return 'success'
    case '已取消':
      return 'danger'
    default:
      return ''
  }
}

// 搜索订单
const searchOrders = () => {
  // 搜索逻辑已在computed中处理
}

// 查看订单详情
const viewOrder = async (order) => {
  selectedOrder.value = order
  loadingHardware.value = true
  
  try {
    // 从API获取订单硬件信息
    const hardwareData = await ApiService.getOrderHardware(order.order_id)
    selectedOrder.value.hardwares = hardwareData.data || []
  } catch (err) {
    console.error('获取订单硬件信息失败:', err)
    selectedOrder.value.hardwares = []
  } finally {
    loadingHardware.value = false
  }
  
  orderDetailVisible.value = true
}

// 更新订单状态
const updateOrderStatus = (order) => {
  selectedOrder.value = order
  statusForm.value = {
    status_id: order.status_id
  }
  updateStatusVisible.value = true
}

// 保存订单状态
const saveOrderStatus = async () => {
  if (selectedOrder.value) {
    try {
      await ApiService.updateOrderStatus(selectedOrder.value.order_id, statusForm.value.status_id)
      
      // 更新本地订单状态
      const updatedOrder = orders.value.find(o => o.order_id === selectedOrder.value.order_id)
      if (updatedOrder) {
        updatedOrder.status_id = statusForm.value.status_id
        const status = orderStatuses.value.find(s => s.status_id === statusForm.value.status_id)
        if (status) {
          updatedOrder.status_name = status.status_name
        }
      }
      
      // 更新选中的订单状态
      selectedOrder.value.status_id = statusForm.value.status_id
      const status = orderStatuses.value.find(s => s.status_id === statusForm.value.status_id)
      if (status) {
        selectedOrder.value.status_name = status.status_name
      }
      
      alert('订单状态更新成功！')
      updateStatusVisible.value = false
    } catch (err) {
      error.value = '更新订单状态失败: ' + err.message
      console.error('更新订单状态失败:', err)
    }
  }
}

// 取消订单
const cancelOrder = async (order) => {
  if (confirm('确定要取消订单吗？')) {
    try {
      await ApiService.updateOrderStatus(order.order_id, 6) // 6是已取消状态ID
      
      // 更新本地订单状态
      order.status_id = 6
      order.status_name = '已取消'
      alert('订单已取消！')
    } catch (err) {
      error.value = '取消订单失败: ' + err.message
      console.error('取消订单失败:', err)
    }
  }
}

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

</script>

<style scoped>
.admin-orders {
  display: flex;
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 主内容区 */
.main-content {
  flex: 1;
  margin-left: 250px;
  padding: 20px;
}



/* 搜索和筛选 */
.search-filter {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.search-input {
  width: 300px;
}

.filter-select {
  width: 150px;
}

/* 订单列表 */
.orders-table {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  overflow: hidden;
  margin-bottom: 20px;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

/* 订单详情 */
.order-detail {
  padding: 20px 0;
}

.detail-section {
  margin-bottom: 30px;
}

.detail-section h4 {
  font-size: 16px;
  margin: 0 0 15px 0;
  color: #333;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

.detail-item {
  display: flex;
  margin-bottom: 15px;
}

.detail-label {
  width: 120px;
  font-weight: bold;
  color: #333;
}

.detail-value {
  flex: 1;
  color: #666;
}

.hardware-list {
  border: 1px solid #eee;
  border-radius: 4px;
  overflow: hidden;
}

.hardware-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 15px;
  border-bottom: 1px solid #eee;
}

.hardware-item:last-child {
  border-bottom: none;
}

.hardware-name {
  color: #333;
  flex: 1;
}

.hardware-quantity {
  width: 60px;
  text-align: center;
  color: #666;
}

.hardware-price {
  color: #f00;
  font-weight: bold;
  width: 80px;
  text-align: right;
}

.no-hardware {
  padding: 20px;
  text-align: center;
  color: #999;
}

/* 更新订单状态 */
.update-status {
  margin-top: 20px;
}

/* 错误信息样式 */
.error-message {
  margin-bottom: 20px;
}

/* 加载状态 */
.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.loading-placeholder {
  min-height: 200px;
  width: 100%;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .sidebar {
    width: 200px;
  }
  
  .main-content {
    margin-left: 200px;
  }
  
  .search-filter {
    flex-direction: column;
  }
  
  .search-input,
  .filter-select {
    width: 100%;
  }
  
  .hardware-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .hardware-quantity {
    margin: 5px 0;
  }
}

@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    height: auto;
    position: relative;
  }
  
  .main-content {
    margin-left: 0;
    padding: 10px;
  }
  
  .sidebar-menu {
    display: flex;
    overflow-x: auto;
    padding: 10px 0;
  }
  
  .menu-item {
    white-space: nowrap;
    border-left: none;
    border-bottom: 4px solid transparent;
  }
  
  .menu-item:hover,
  .menu-item.active {
    border-left: none;
    border-bottom: 4px solid #f00;
  }
  
  .menu-item.logout {
    border-top: none;
    margin-top: 0;
    padding-top: 15px;
  }
  
  .detail-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .detail-label {
    width: 100%;
    margin-bottom: 5px;
  }
  
  .hardware-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .hardware-quantity {
    margin: 5px 0;
  }
}
</style>
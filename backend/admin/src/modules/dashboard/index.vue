<template>
  <div class="admin-dashboard">
    <!-- 侧边栏组件 -->
    <Sidebar />

    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 顶部导航 -->
      <TopNav title="仪表盘" />

      <!-- 统计卡片 -->
      <div class="stats-cards">
        <StatusCard title="用户数量" :value="stats.users" icon="User" iconClass="user-icon" />
        <StatusCard title="硬件数量" :value="stats.hardwares" icon="Grid" iconClass="hardware-icon" />
        <StatusCard title="订单数量" :value="stats.orders" icon="Ticket" iconClass="order-icon" />
        <StatusCard title="总销售额" :value="stats.revenue" icon="Money" iconClass="revenue-icon" prefix="¥" />
      </div>

      <!-- 图表区域 -->
      <div class="charts-section">
        <div class="chart-item">
          <h4>订单趋势</h4>
          <div ref="orderTrendChart" class="chart-container"></div>
        </div>
        <div class="chart-item">
          <h4>订单状态分布</h4>
          <div ref="orderStatusChart" class="chart-container"></div>
        </div>
      </div>

      <!-- 最近订单 -->
      <div class="recent-orders">
        <h4>最近订单</h4>
        <el-table :data="recentOrders" style="width: 100%">
          <el-table-column prop="id" label="订单ID" width="100"></el-table-column>
          <el-table-column prop="userId" label="用户ID" width="100"></el-table-column>
          <el-table-column prop="totalPrice" label="总价" width="100">
            <template #default="scope">
              ¥{{ scope.row.totalPrice }}
            </template>
          </el-table-column>
          <el-table-column label="下单时间">
            <template #default="scope">
              {{ formatDateTime(scope.row.orderTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="120"></el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="scope">
              <el-button size="small" type="primary" @click="() => {
                console.log('按钮点击事件触发，订单信息:', scope.row);
                alert('按钮点击事件已触发，正在执行viewOrder函数...');
                viewOrder(scope.row);
              }">查看</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>

  <!-- 订单详情对话框 -->
  <el-dialog v-model="orderDetailVisible" title="订单详情" width="700px">
    <div v-if="selectedOrder" class="order-detail">
      <div class="detail-section">
        <h4>订单信息</h4>
        <div class="detail-item">
          <span class="detail-label">订单ID:</span>
          <span class="detail-value">{{ selectedOrder.id }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">用户ID:</span>
          <span class="detail-value">{{ selectedOrder.userId }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">总价:</span>
          <span class="detail-value">¥{{ selectedOrder.totalPrice }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">下单时间:</span>
          <span class="detail-value">{{ formatDateTime(selectedOrder.orderTime) }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">状态:</span>
          <span class="detail-value">{{ selectedOrder.status }}</span>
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
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import Sidebar from '../../components/Sidebar.vue'
import TopNav from '../../components/common/TopNav.vue'
import StatusCard from '../../components/common/StatusCard.vue'
import ApiService from '../../services/ApiService.js'
import echarts from '../../utils/echarts'

// 当前用户
const adminUser = ref({ username: '' })

// 统计数据（从API获取）
const stats = ref({
  users: 0,
  hardwares: 0,
  orders: 0,
  revenue: 0,
  orderTrend: [],
  orderStatus: []
})

// 最近订单数据（从API获取）
const recentOrders = ref([])

// 图表容器引用
const orderTrendChart = ref(null)
const orderStatusChart = ref(null)

// 图表实例
let orderTrendChartInstance = null
let orderStatusChartInstance = null

// 订单详情相关状态
const orderDetailVisible = ref(false)
const selectedOrder = ref(null)
const loadingHardware = ref(false)

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return ''
  const date = new Date(dateTime)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

// 从API获取仪表盘数据
const fetchDashboardData = async () => {
  try {
    console.log('开始获取仪表盘数据...')
    // 从API获取统计数据
    const statsData = await ApiService.getStats()
    console.log('获取到的统计数据:', statsData)

    // 更新统计数据
    if (statsData) {
      console.log('更新统计数据...')
      stats.value = {
        users: statsData.userCount || 0,
        hardwares: statsData.hardwareCount || 0,
        orders: statsData.orderCount || 0,
        revenue: parseFloat(statsData.revenue) || 0,
        orderTrend: statsData.orderTrend || [],
        orderStatus: statsData.orderStatus || []
      }
      console.log('更新后的统计数据:', stats.value)

      // 初始化图表
      setTimeout(() => {
        initOrderTrendChart()
        initOrderStatusChart()
      }, 100)
    }

    // 从API获取最近订单
    const ordersData = await ApiService.getOrders()
    console.log('获取到的订单数据:', ordersData)

    // 更新最近订单数据
    if (ordersData) {
      // 转换订单数据格式以匹配模板
      const formattedOrders = ordersData.map(order => ({
        id: order.order_id,
        userId: order.user_id,
        totalPrice: order.total_price,
        orderTime: order.order_time,
        status: order.status_name
      }))

      // 按照订单时间倒序排序
      formattedOrders.sort((a, b) => new Date(b.orderTime) - new Date(a.orderTime))

      // 只取最近5个订单
      recentOrders.value = formattedOrders.slice(0, 5)
    }
  } catch (error) {
    console.error('获取仪表盘数据失败:', error)
  }
}

// 初始化订单趋势图表
const initOrderTrendChart = () => {
  if (orderTrendChart.value) {
    orderTrendChartInstance = echarts.init(orderTrendChart.value)

    // 订单趋势数据
    const orderTrendData = stats.value.orderTrend || []

    // 提取月份、订单数量和销售额数据
    const months = orderTrendData.map(item => item.month)
    const orderCounts = orderTrendData.map(item => item.order_count || 0)
    const revenues = orderTrendData.map(item => item.revenue || 0)

    // 如果没有数据，使用默认数据
    const defaultMonths = ['1月', '2月', '3月', '4月', '5月', '6月']
    const defaultOrderCounts = [120, 132, 101, 134, 90, 230]
    const defaultRevenues = [12000, 13200, 10100, 13400, 9000, 23000]

    const option = {
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: ['订单数量', '销售额']
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%'
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: months.length > 0 ? months : defaultMonths
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: '订单数量',
          type: 'line',
          data: orderCounts.length > 0 ? orderCounts : defaultOrderCounts
        },
        {
          name: '销售额',
          type: 'line',
          data: revenues.length > 0 ? revenues : defaultRevenues
        }
      ]
    }

    orderTrendChartInstance.setOption(option)
  }
}

// 初始化订单状态分布图表
const initOrderStatusChart = () => {
  if (orderStatusChart.value) {
    orderStatusChartInstance = echarts.init(orderStatusChart.value)

    // 使用真实的订单状态分布数据
    const orderStatusData = stats.value.orderStatus || []

    // 转换数据格式
    const pieData = orderStatusData.map(item => ({
      value: item.count || 0,
      name: item.status_name || '未知'
    }))

    // 如果没有数据，使用默认数据
    const defaultPieData = [
      { value: 12, name: '待处理' },
      { value: 23, name: '已备货' },
      { value: 34, name: '已装配' },
      { value: 45, name: '已发货' },
      { value: 56, name: '已完成' },
      { value: 6, name: '已取消' }
    ]

    const option = {
      tooltip: {
        trigger: 'item'
      },
      legend: {
        orient: 'vertical',
        left: 'left'
      },
      series: [
        {
          name: '订单状态',
          type: 'pie',
          radius: '50%',
          data: pieData.length > 0 ? pieData : defaultPieData,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    }

    orderStatusChartInstance.setOption(option)
  }
}

// 从本地存储获取管理员用户信息
const getAdminUserFromLocalStorage = () => {
  try {
    const user = ApiService.getAdminUser()
    if (user) {
      adminUser.value = user
    }
  } catch (error) {
    console.error('从本地存储获取管理员用户信息失败:', error)
  }
}

// 组件挂载时初始化
onMounted(() => {
  getAdminUserFromLocalStorage()
  fetchDashboardData()
})

// 查看订单详情
const viewOrder = async (order) => {
  console.log('=== 开始执行viewOrder函数 ===');
  console.log('点击了查看按钮，订单信息:', order);

  // 验证order参数
  if (!order) {
    console.error('错误: order参数为空');
    console.error('错误: 订单信息为空');
    return;
  }

  console.log('订单ID:', order.id);

  // 设置选中的订单
  selectedOrder.value = order;
  console.log('selectedOrder.value:', selectedOrder.value);

  // 先显示对话框
  orderDetailVisible.value = true;
  console.log('orderDetailVisible.value:', orderDetailVisible.value);
  console.log('对话框应该已经显示');

  // 开始加载硬件信息
  loadingHardware.value = true;
  console.log('loadingHardware.value:', loadingHardware.value);

  try {
    console.log('开始获取订单硬件信息，订单ID:', order.id);

    // 验证ApiService是否存在
    if (!ApiService) {
      throw new Error('ApiService未定义');
    }

    // 验证getOrderHardware方法是否存在
    if (!ApiService.getOrderHardware) {
      throw new Error('ApiService.getOrderHardware方法未定义');
    }

    // 检查本地存储中的认证信息
    const adminUserStr = localStorage.getItem('adminUser');
    console.log('本地存储中的adminUser:', adminUserStr);

    if (!adminUserStr) {
      throw new Error('未登录或登录信息已过期');
    }

    try {
      const adminUser = JSON.parse(adminUserStr);
      console.log('解析后的adminUser:', adminUser);
      console.log('是否有token:', !!adminUser.token);
    } catch (error) {
      console.error('解析adminUser失败:', error);
    }

    // 调用API获取硬件信息
    console.log('调用ApiService.getOrderHardware方法');

    // 直接使用fetch API测试
    console.log('直接使用fetch API测试...');
    const API_BASE_URL = '/api/admin';
    const url = `${API_BASE_URL}/orders/${order.id}/hardware`;
    console.log('测试URL:', url);

    // 构建请求头
    const headers = {
      'Content-Type': 'application/json'
    };

    // 添加认证token
    if (adminUserStr) {
      try {
        const adminUser = JSON.parse(adminUserStr);
        if (adminUser.token) {
          headers.Authorization = `Bearer ${adminUser.token}`;
          console.log('已添加认证token');
        }
      } catch (error) {
        console.error('解析adminUser失败:', error);
      }
    }

    // 发送请求
    console.log('发送测试请求...');
    const response = await fetch(url, {
      method: 'GET',
      headers: headers
    });

    console.log('测试请求响应状态:', response.status);
    console.log('测试请求响应状态文本:', response.statusText);

    if (!response.ok) {
      throw new Error(`HTTP错误! 状态: ${response.status}`);
    }

    // 解析响应数据
    const testData = await response.json();
    console.log('测试请求获取到的数据:', testData);

    // 更新硬件信息
    selectedOrder.value.hardwares = testData.data || [];
    console.log('selectedOrder.value.hardwares:', selectedOrder.value.hardwares);
    console.log('硬件信息加载完成');

  } catch (err) {
    console.error('=== 获取订单硬件信息失败 ===');
    console.error('错误类型:', err.name);
    console.error('错误消息:', err.message);
    console.error('错误堆栈:', err.stack);

    // 显示错误提示
    console.error('获取订单硬件信息失败: ' + err.message);

    // 设置空的硬件信息
    selectedOrder.value.hardwares = [];
    console.log('已设置空的硬件信息');

  } finally {
    // 无论成功失败，都停止加载
    loadingHardware.value = false;
    console.log('loadingHardware.value:', loadingHardware.value);
    console.log('=== viewOrder函数执行完成 ===');
  }
}

// 组件卸载时销毁图表实例
onUnmounted(() => {
  if (orderTrendChartInstance) {
    orderTrendChartInstance.dispose()
  }
  if (orderStatusChartInstance) {
    orderStatusChartInstance.dispose()
  }
})

</script>

<style scoped>
.admin-dashboard {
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

/* 统计卡片 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

/* 图表区域 */
.charts-section {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

.chart-item {
  background-color: #fff;
  border-radius: 8px;
  padding: 25px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.chart-item h4 {
  font-size: 18px;
  margin: 0 0 20px 0;
  color: #333;
}

.chart-container {
  width: 100%;
  height: 300px;
}

/* 最近订单 */
.recent-orders {
  background-color: #fff;
  border-radius: 8px;
  padding: 25px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.recent-orders h4 {
  font-size: 18px;
  margin: 0 0 20px 0;
  color: #333;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }

  .charts-section {
    grid-template-columns: 1fr;
  }
}

/* 订单详情样式 */
.order-detail {
  padding: 10px 0;
}

.detail-section {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e0e0e0;
}

.detail-section h4 {
  margin-bottom: 10px;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.detail-item {
  margin-bottom: 8px;
  display: flex;
  align-items: center;
}

.detail-label {
  width: 100px;
  font-weight: 500;
  color: #666;
}

.detail-value {
  flex: 1;
  color: #333;
}

.hardware-list {
  margin-top: 10px;
}

.hardware-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.hardware-name {
  flex: 1;
  font-size: 14px;
}

.hardware-quantity {
  width: 60px;
  text-align: center;
  font-size: 14px;
}

.hardware-price {
  width: 100px;
  text-align: right;
  font-size: 14px;
  font-weight: 500;
  color: #409eff;
}

.no-hardware {
  text-align: center;
  padding: 20px;
  color: #999;
  font-size: 14px;
}
</style>
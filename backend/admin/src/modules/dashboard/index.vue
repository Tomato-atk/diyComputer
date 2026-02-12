<template>
  <div class="admin-dashboard">
    <Sidebar />

    <div class="main-content">
      <TopNav title="控制台概览" />

      <!-- 统计卡片 -->
      <div class="stats-cards" v-loading="loadingStats">
        <StatusCard title="用户总数" :value="stats.total.users" icon="User" iconClass="user-icon" />
        <StatusCard title="硬件品类" :value="stats.total.hardware" icon="Grid" iconClass="hardware-icon" />
        <StatusCard title="订单总量" :value="stats.total.orders" icon="Ticket" iconClass="order-icon" />
        <StatusCard title="累计营收" :value="stats.total.revenue" icon="Money" iconClass="revenue-icon" prefix="¥" />
      </div>

      <!-- 图表区域 -->
      <div class="charts-section">
        <div class="chart-item">
          <h4>近30天订单趋势</h4>
          <div ref="orderTrendRef" class="chart-container"></div>
        </div>
        <div class="chart-item">
          <h4>最近动态</h4>
          <!-- 最近订单简表 -->
          <el-table :data="recentOrders" style="width: 100%" size="small">
            <el-table-column prop="order_id" label="ID" width="60" />
            <el-table-column prop="customer" label="客户" width="100" show-overflow-tooltip />
            <el-table-column label="金额">
              <template #default="{ row }">¥{{ row.total_price }}</template>
            </el-table-column>
            <el-table-column label="状态" width="90">
              <template #default="{ row }">
                <el-tag size="small" :type="getStatusType(row.status_name)">{{ row.status_name }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="viewOrder(row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <!-- 订单详情对话框 -->
      <el-dialog v-model="orderDetailVisible" title="订单详细快照" width="650px" destroy-on-close>
        <div v-if="selectedOrder" v-loading="loadingDetail">
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="订单编号">{{ selectedOrder.order_id }}</el-descriptions-item>
            <el-descriptions-item label="当前状态">
              <el-tag size="small">{{ selectedOrder.status_name }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="下单客户">{{ selectedOrder.customer_name }}</el-descriptions-item>
            <el-descriptions-item label="结算总额">¥{{ selectedOrder.total_price }}</el-descriptions-item>
            <el-descriptions-item label="下单时间" :span="2">{{ formatDateTime(selectedOrder.order_time)
              }}</el-descriptions-item>
            <el-descriptions-item label="收货信息" :span="2">
              {{ selectedOrder.receiver_name }} ({{ selectedOrder.phone }})<br />
              {{ selectedOrder.province }}{{ selectedOrder.city }}{{ selectedOrder.district }}{{
                selectedOrder.detail_address
              }}
            </el-descriptions-item>
          </el-descriptions>

          <h5 style="margin: 20px 0 10px; color: #606266;">配置清单</h5>
          <el-table :data="selectedOrder.items" size="small" border stripe>
            <el-table-column prop="brand" label="品牌" width="100" />
            <el-table-column prop="model" label="型号" />
            <el-table-column label="单价" width="100">
              <template #default="{ row }">¥{{ row.price }}</template>
            </el-table-column>
          </el-table>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import Sidebar from '../../components/Sidebar.vue'
import TopNav from '../../components/common/TopNav.vue'
import StatusCard from '../../components/common/StatusCard.vue'
import ApiService from '../../services/ApiService.js'
import echarts from '../../utils/echarts'

// 数据状态
const loadingStats = ref(false)
const loadingDetail = ref(false)
const orderDetailVisible = ref(false)
const selectedOrder = ref(null)
const recentOrders = ref([])
const stats = ref({
  total: { users: 0, hardware: 0, orders: 0, revenue: 0 },
  trend: []
})

// 图表实例
const orderTrendRef = ref(null)
let trendChart = null

// 初始化仪表盘数据
const initDashboard = async () => {
  loadingStats.value = true
  try {
    const [statsData, ordersData] = await Promise.all([
      ApiService.getStats(),
      ApiService.getOrders()
    ])

    stats.value = statsData
    recentOrders.value = ordersData.slice(0, 6) // 取最近6条

    await nextTick()
    renderCharts()
  } catch (err) {
    ElMessage.error('数据加载失败: ' + err.message)
  } finally {
    loadingStats.value = false
  }
}

// 渲染图表
const renderCharts = () => {
  if (!orderTrendRef.value) return

  trendChart = echarts.init(orderTrendRef.value)
  const option = {
    tooltip: { trigger: 'axis', backgroundColor: 'rgba(255, 255, 255, 0.9)' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: stats.value.trend.map(i => i.date),
      axisLine: { lineStyle: { color: '#E4E7ED' } },
      axisLabel: { color: '#909399' }
    },
    yAxis: { type: 'value', axisLine: { show: false }, splitLine: { lineStyle: { type: 'dashed' } } },
    series: [{
      name: '订单数',
      type: 'line',
      smooth: true,
      showSymbol: false,
      data: stats.value.trend.map(i => i.val),
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
          { offset: 1, color: 'rgba(64, 158, 255, 0)' }
        ])
      },
      lineStyle: { width: 3, color: '#409EFF' }
    }]
  }
  trendChart.setOption(option)
}

// 查看详情 (极其精简)
const viewOrder = async (order) => {
  selectedOrder.value = null
  orderDetailVisible.value = true
  loadingDetail.value = true
  try {
    // 直接使用 Service 封装好的方法，不再手动 fetch
    selectedOrder.value = await ApiService.getOrderById(order.order_id)
  } catch (err) {
    ElMessage.error('详情加载失败')
    orderDetailVisible.value = false
  } finally {
    loadingDetail.value = false
  }
}

// 辅助函数
const getStatusType = (s) => {
  const map = { '待处理': 'warning', '已完成': 'success', '已取消': 'info' }
  return map[s] || ''
}

const formatDateTime = (ts) => ts ? new Date(ts).toLocaleString() : '-'

// 生命周期
onMounted(initDashboard)
onUnmounted(() => trendChart?.dispose())

</script>

<style scoped>
.admin-dashboard {
  display: flex;
  min-height: 100vh;
  background: #f5f7fa;
}

.main-content {
  flex: 1;
  margin-left: 250px;
  padding: 24px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.charts-section {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 24px;
}

.chart-item {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.chart-item h4 {
  margin: 0 0 15px;
  font-size: 16px;
  color: #303133;
}

.chart-container {
  height: 320px;
  width: 100%;
}

@media (max-width: 1200px) {
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }

  .charts-section {
    grid-template-columns: 1fr;
  }
}
</style>

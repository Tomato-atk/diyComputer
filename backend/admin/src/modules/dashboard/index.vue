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
        <StatusCard title="用户数量" :value="stats.users" :growth="stats.userGrowth" icon="el-icon-user"
          iconClass="user-icon" />
        <StatusCard title="硬件数量" :value="stats.hardwares" :growth="stats.hardwareGrowth" icon="el-icon-s-grid"
          iconClass="hardware-icon" />
        <StatusCard title="订单数量" :value="stats.orders" :growth="stats.orderGrowth" icon="el-icon-s-order"
          iconClass="order-icon" />
        <StatusCard title="总销售额" :value="stats.revenue" :growth="stats.revenueGrowth" icon="el-icon-s-finance"
          iconClass="revenue-icon" prefix="¥" />
      </div>

      <!-- 数据图表 -->
      <div class="charts-section">
        <div class="chart-card">
          <h4>销售趋势</h4>
          <div class="chart-container">
            <div ref="salesChartRef" class="chart"></div>
          </div>
        </div>
        <div class="chart-card">
          <h4>硬件分类占比</h4>
          <div class="chart-container">
            <div ref="hardwareChartRef" class="chart"></div>
          </div>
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
          <el-table-column prop="orderTime" label="下单时间"></el-table-column>
          <el-table-column prop="status" label="状态" width="120"></el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="scope">
              <el-button size="small" type="primary">查看</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import Sidebar from '../../components/Sidebar.vue'
import TopNav from '../../components/common/TopNav.vue'
import StatusCard from '../../components/common/StatusCard.vue'
import ApiService from '../../services/ApiService.js'

// 当前用户
const adminUser = ref({ username: '' })
const salesChartRef = ref(null)
const hardwareChartRef = ref(null)
let salesChart = null
let hardwareChart = null

// 统计数据（从API获取）
const stats = ref({
  users: 0,
  userGrowth: 0,
  hardwares: 0,
  hardwareGrowth: 0,
  orders: 0,
  orderGrowth: 0,
  revenue: 0,
  revenueGrowth: 0
})

// 最近订单数据（从API获取）
const recentOrders = ref([])

// 销售趋势数据
const salesData = {
  months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  sales: [12000, 19000, 15000, 25000, 22000, 30000, 35000, 40000, 45000, 50000, 55000, 60000]
}

// 硬件分类数据
const hardwareData = [
  { name: 'CPU', value: 20 },
  { name: '主板', value: 15 },
  { name: '显卡', value: 25 },
  { name: '内存', value: 10 },
  { name: '硬盘', value: 15 },
  { name: '电源', value: 5 },
  { name: '机箱', value: 10 }
]

// 从API获取仪表盘数据
const fetchDashboardData = async () => {
  try {
    // 这里应该调用实际的API端点获取数据
    // 暂时使用模拟数据
    console.log('从API获取仪表盘数据')
  } catch (error) {
    console.error('获取仪表盘数据失败:', error)
  }
}

// 初始化销售趋势图表
const initSalesChart = () => {
  if (salesChartRef.value) {
    salesChart = echarts.init(salesChartRef.value)
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          label: {
            backgroundColor: '#6a7985'
          }
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: [
        {
          type: 'category',
          boundaryGap: false,
          data: salesData.months,
          axisLabel: {
            rotate: 45
          }
        }
      ],
      yAxis: [
        {
          type: 'value',
          axisLabel: {
            formatter: '¥{value}'
          }
        }
      ],
      series: [
        {
          name: '销售额',
          type: 'line',
          stack: 'Total',
          areaStyle: {
            opacity: 0.3
          },
          emphasis: {
            focus: 'series'
          },
          data: salesData.sales,
          itemStyle: {
            color: '#409eff'
          },
          lineStyle: {
            width: 3
          },
          smooth: true
        }
      ]
    }
    salesChart.setOption(option)
  }
}

// 初始化硬件分类图表
const initHardwareChart = () => {
  if (hardwareChartRef.value) {
    hardwareChart = echarts.init(hardwareChartRef.value)
    const option = {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)'
      },
      legend: {
        orient: 'vertical',
        left: 'left',
        data: hardwareData.map(item => item.name)
      },
      series: [
        {
          name: '硬件分类',
          type: 'pie',
          radius: '50%',
          center: ['60%', '50%'],
          data: hardwareData,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          },
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2
          }
        }
      ]
    }
    hardwareChart.setOption(option)
  }
}

// 响应式调整
const handleResize = () => {
  salesChart?.resize()
  hardwareChart?.resize()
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

// 组件挂载时初始化图表
onMounted(() => {
  getAdminUserFromLocalStorage()
  fetchDashboardData()
  initSalesChart()
  initHardwareChart()
  window.addEventListener('resize', handleResize)
})

// 组件卸载时清理
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  salesChart?.dispose()
  hardwareChart?.dispose()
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

/* 数据图表 */
.charts-section {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 30px;
  margin-bottom: 30px;
}

.chart-card {
  background-color: #fff;
  border-radius: 8px;
  padding: 25px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.chart-card h4 {
  font-size: 18px;
  margin: 0 0 20px 0;
  color: #333;
}

.chart-container {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart {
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

@media (max-width: 768px) {
  .sidebar {
    width: 200px;
  }

  .main-content {
    margin-left: 200px;
    padding: 10px;
  }

  .stats-cards {
    grid-template-columns: 1fr;
  }

  .stat-card {
    flex-direction: column;
    text-align: center;
  }
}
</style>
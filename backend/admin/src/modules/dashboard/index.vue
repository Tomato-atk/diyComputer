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
import { ref, onMounted } from 'vue'
import Sidebar from '../../components/Sidebar.vue'
import TopNav from '../../components/common/TopNav.vue'
import StatusCard from '../../components/common/StatusCard.vue'
import ApiService from '../../services/ApiService.js'

// 当前用户
const adminUser = ref({ username: '' })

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
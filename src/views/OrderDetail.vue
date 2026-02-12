<template>
  <div class="order-detail-page">
    <Header />

    <div class="container" v-loading="loading"> <!-- 面包屑导航 -->
      <el-breadcrumb separator="/" class="breadcrumb">
        <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item :to="{ path: '/profile' }">个人中心</el-breadcrumb-item>
        <el-breadcrumb-item>订单详情</el-breadcrumb-item>
      </el-breadcrumb>

      <template v-if="order">
        <!-- 1. 状态进度条 -->
        <el-card class="status-steps-card" shadow="never">
          <el-steps :active="getStepActive(order.status_name)" align-center finish-status="success">
            <el-step title="提交订单" :description="formatDateTime(order.order_time)" />
            <el-step title="已备货" />
            <el-step title="已装配" />
            <el-step title="已发货" />
            <el-step title="交易完成" />
          </el-steps>

          <div class="status-summary">
            <div class="current-status">
              <span>当前状态：</span>
              <el-tag :type="getStatusType(order.status_name)" effect="dark" size="large">
                {{ order.status_name }}
              </el-tag>
            </div>
            <div class="status-actions">
              <el-button v-if="order.status_name === '待处理'" type="danger" @click="handleCancelOrder">取消订单</el-button>
              <el-button v-if="order.status_name === '已完成'" type="primary" plain @click="reorder">再次购买</el-button>
            </div>
          </div>
        </el-card>

        <div class="detail-grid">
          <!-- 2. 收货信息与订单信息 -->
          <div class="info-column">
            <el-card header="订单信息" class="info-card">
              <el-descriptions :column="1" border size="small">
                <el-descriptions-item label="订单编号">{{ order.order_id }}</el-descriptions-item>
                <el-descriptions-item label="下单时间">{{ formatDateTime(order.order_time) }}</el-descriptions-item>
                <el-descriptions-item label="支付方式">在线支付</el-descriptions-item>
                <el-descriptions-item label="订单金额">
                  <span class="price-text">¥{{ order.total_price }}</span>
                </el-descriptions-item>
              </el-descriptions>
            </el-card>

            <el-card header="收货信息" class="info-card">
              <el-descriptions :column="1" border size="small">
                <el-descriptions-item label="收货人">{{ order.receiver_name }}</el-descriptions-item>
                <el-descriptions-item label="联系电话">{{ order.phone }}</el-descriptions-item>
                <el-descriptions-item label="收货地址">
                  {{ order.province }}{{ order.city }}{{ order.district }}{{ order.detail_address }}
                </el-descriptions-item>
              </el-descriptions>
            </el-card>
          </div>

          <!-- 3. 商品清单 -->
          <div class="goods-column">
            <el-card header="配置清单" class="goods-card">
              <el-table :data="order.items" stripe style="width: 100%">
                <el-table-column label="硬件" width="100">
                  <template #default="{ row }">
                    <el-image :src="row.image_url" fit="contain" class="goods-img"
                      :preview-src-list="[row.image_url]" />
                  </template>
                </el-table-column>
                <el-table-column label="详情">
                  <template #default="{ row }">
                    <div class="goods-info">
                      <h4 class="goods-name">{{ row.brand }} {{ row.model }}</h4>
                      <p class="goods-price">¥{{ row.price }}</p>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column prop="quantity" label="数量" width="80" align="center" />
                <el-table-column label="小计" width="120" align="right">
                  <template #default="{ row }">¥{{ (row.price * row.quantity).toFixed(2) }}</template>
                </el-table-column>
              </el-table>

              <div class="order-total-bar">
                <div class="total-item">
                  <span>商品总额：</span>
                  <span>¥{{ order.total_price }}</span>
                </div>
                <div class="total-item">
                  <span>运费：</span>
                  <span>¥0.00</span>
                </div>
                <div class="total-item final">
                  <span>实付款：</span>
                  <span class="big-price">¥{{ order.total_price }}</span>
                </div>
              </div>
            </el-card>
          </div>
        </div>
      </template>

      <!-- 4. 404 状态 -->
      <el-result v-else-if="!loading" icon="warning" title="订单不存在" sub-title="抱歉，未能找到该订单的详细记录">
        <template #extra>
          <el-button type="primary" @click="router.push('/profile')">返回个人中心</el-button>
        </template>
      </el-result>
    </div>

    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'
import { UserFilled, Picture } from '@element-plus/icons-vue'
import Header from '../components/Header.vue'
import Footer from '../components/Footer.vue'
import ApiService from '../services/ApiService.js'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const order = ref(null)

// 逻辑：获取订单详情
const fetchOrderDetail = async () => {
  const { id } = route.params
  if (!id) return

  loading.value = true
  try {
    // 适配 ApiService.getOrderById
    order.value = await ApiService.getOrderById(id)
  } catch (err) {
    ElMessage.error(err.message || '获取订单详情失败')
  } finally {
    loading.value = false
  }
}

// 逻辑：计算步骤激活项
const getStepActive = (statusName) => {
  const map = { '待处理': 1, '已备货': 2, '已装配': 3, '已发货': 4, '已完成': 5 }
  return map[statusName] || 1
}

const getStatusType = (statusName) => {
  const map = { '待处理': 'warning', '已完成': 'success', '已取消': 'info', '已发货': 'success' }
  return map[statusName] || ''
}

// 逻辑：取消订单
const handleCancelOrder = async () => {
  try {
    await ElMessageBox.confirm('确定要取消该订单吗？此操作不可撤销。', '取消订单确认', { type: 'warning' })
    // 注意：假设后端已实现取消订单的 status_id = 6
    await ApiService.updateOrderStatus(order.value.order_id, 6)
    ElNotification({ title: '已提交取消', type: 'info' })
    await fetchOrderDetail()
  } catch (err) {
    if (err !== 'cancel') ElMessage.error('操作失败')
  }
}

const reorder = () => {
  const ids = order.value.items.map(i => i.hardware_id).join(',')
  router.push({ path: '/assembly', query: { addHardware: ids } })
}

const formatDateTime = (ts) => ts ? new Date(ts).toLocaleString() : '-'

onMounted(fetchOrderDetail)
</script>

<style scoped>
.order-detail-page {
  min-height: 100vh;
  background-color: #f8f9fa;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.breadcrumb {
  margin-bottom: 24px;
}

/* 状态卡片 */
.status-steps-card {
  margin-bottom: 24px;
  border: none;
  border-radius: 12px;
}

.status-summary {
  margin-top: 40px;
  padding: 20px;
  background-color: #fafafa;
  border-radius: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.current-status {
  font-size: 16px;
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 详情布局 */
.detail-grid {
  display: flex;
  gap: 24px;
}

.info-column {
  width: 350px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.goods-column {
  flex: 1;
}

.info-card,
.goods-card {
  border: none;
  border-radius: 12px;
}

.price-text {
  color: #f56c6c;
  font-weight: bold;
}

/* 商品列表 */
.goods-img {
  width: 60px;
  height: 60px;
  border-radius: 4px;
}

.goods-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.goods-name {
  margin: 0;
  font-size: 14px;
  color: #303133;
}

.goods-price {
  margin: 0;
  color: #909399;
  font-size: 12px;
}

.order-total-bar {
  margin-top: 24px;
  padding: 20px;
  background-color: #fafafa;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
}

.total-item {
  font-size: 14px;
  color: #606266;
}

.total-item.final {
  margin-top: 8px;
  border-top: 1px solid #eee;
  padding-top: 12px;
}

.big-price {
  font-size: 24px;
  color: #f56c6c;
  font-weight: bold;
  margin-left: 8px;
}

@media (max-width: 992px) {
  .detail-grid {
    flex-direction: column;
  }

  .info-column {
    width: 100%;
  }
}
</style>

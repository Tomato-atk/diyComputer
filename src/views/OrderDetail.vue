<template>
  <div class="order-detail">
    <!-- 导航栏 -->
    <Header />

    <div class="container">
      <!-- 加载中 -->
      <div v-if="loading" class="loading">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

      <!-- 错误提示 -->
      <div v-else-if="error" class="error-message">
        <div class="error-content">
          <i class="el-icon-error"></i>
          <span>{{ error }}</span>
          <button class="close-btn" @click="error = ''">&times;</button>
        </div>
      </div>

      <!-- 订单详情内容 -->
      <div v-else-if="order" class="order-content">
        <!-- 面包屑导航 -->
        <div class="breadcrumb">
          <router-link to="/">首页</router-link>
          <span>/</span>
          <router-link to="/profile">个人中心</router-link>
          <span>/</span>
          <span class="current">订单详情</span>
        </div>

        <!-- 订单状态卡片 -->
        <div class="status-card" :class="order.status">
          <div class="status-info">
            <h2 class="status-title">{{ getOrderStatusText(order.status) }}</h2>
            <p class="status-desc">{{ getOrderStatusDesc(order.status) }}</p>
          </div>
          <div class="status-actions">
            <button v-if="order.status === 'pending'" class="btn-primary" @click="payOrder">立即付款</button>
            <button v-if="order.status === 'shipped'" class="btn-primary" @click="confirmReceipt">确认收货</button>
            <button v-if="order.status === 'completed'" class="btn-secondary" @click="reorder">再次购买</button>
            <button v-if="order.status === 'pending'" class="btn-secondary" @click="cancelOrder">取消订单</button>
          </div>
        </div>

        <!-- 订单基本信息 -->
        <div class="info-section">
          <h3 class="section-title">订单信息</h3>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">订单编号：</span>
              <span class="info-value">{{ order.id }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">下单时间：</span>
              <span class="info-value">{{ formatDate(order.created_at) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">支付时间：</span>
              <span class="info-value">{{ order.paid_at ? formatDate(order.paid_at) : '未支付' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">发货时间：</span>
              <span class="info-value">{{ order.shipped_at ? formatDate(order.shipped_at) : '未发货' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">完成时间：</span>
              <span class="info-value">{{ order.completed_at ? formatDate(order.completed_at) : '未完成' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">取消时间：</span>
              <span class="info-value">{{ order.cancelled_at ? formatDate(order.cancelled_at) : '未取消' }}</span>
            </div>
          </div>
        </div>

        <!-- 收货地址信息 -->
        <div class="address-section">
          <h3 class="section-title">收货信息</h3>
          <div class="address-info">
            <div class="address-header">
              <span class="address-name">{{ order.address.name }}</span>
              <span class="address-phone">{{ order.address.phone }}</span>
            </div>
            <div class="address-detail">
              {{ order.address.province }} {{ order.address.city }} {{ order.address.district }} {{ order.address.detail }}
            </div>
          </div>
        </div>

        <!-- 商品信息 -->
        <div class="goods-section">
          <h3 class="section-title">商品信息</h3>
          <div class="goods-list">
            <div v-for="item in order.items" :key="item.id" class="goods-item">
              <div class="goods-image">
                <img :src="item.image || '/default-hardware.jpg'" :alt="item.name">
              </div>
              <div class="goods-info">
                <h4 class="goods-name">{{ item.name }}</h4>
                <div class="goods-spec" v-if="item.specifications">
                  <span v-for="(spec, key) in item.specifications" :key="key" class="spec-item">
                    {{ key }}: {{ spec }}
                  </span>
                </div>
                <div class="goods-price">¥{{ item.price }}</div>
              </div>
              <div class="goods-quantity">x{{ item.quantity }}</div>
            </div>
          </div>
        </div>

        <!-- 价格信息 -->
        <div class="price-section">
          <h3 class="section-title">价格明细</h3>
          <div class="price-details">
            <div class="price-item">
              <span class="price-label">商品总价：</span>
              <span class="price-value">¥{{ order.total_price }}</span>
            </div>
            <div class="price-item">
              <span class="price-label">运费：</span>
              <span class="price-value">¥{{ order.shipping_fee || 0 }}</span>
            </div>
            <div class="price-item total">
              <span class="price-label">实付金额：</span>
              <span class="price-value total-price">¥{{ order.total_price + (order.shipping_fee || 0) }}</span>
            </div>
          </div>
        </div>

        <!-- 物流信息 -->
        <div v-if="order.status === 'shipped' || order.status === 'completed'" class="logistics-section">
          <h3 class="section-title">物流信息</h3>
          <div class="logistics-info">
            <div class="logistics-item" v-for="(log, index) in order.logistics" :key="index">
              <div class="logistics-time">{{ formatDate(log.time) }}</div>
              <div class="logistics-content">{{ log.content }}</div>
            </div>
            <div v-if="!order.logistics || order.logistics.length === 0" class="no-logistics">
              <p>暂无物流信息</p>
            </div>
          </div>
        </div>

        <!-- 操作记录 -->
        <div class="history-section">
          <h3 class="section-title">操作记录</h3>
          <div class="history-list">
            <div class="history-item" v-for="(record, index) in order.history" :key="index">
              <div class="history-time">{{ formatDate(record.time) }}</div>
              <div class="history-action">{{ record.action }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 订单不存在 -->
      <div v-else class="not-found">
        <i class="el-icon-warning-outline"></i>
        <h2>订单不存在</h2>
        <p>抱歉，您查找的订单不存在或已被删除</p>
        <router-link to="/profile" class="btn-primary">返回个人中心</router-link>
      </div>
    </div>

    <!-- 底部 -->
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Header from '../components/Header.vue'
import Footer from '../components/Footer.vue'
import ApiService from '../services/ApiService.js'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const error = ref('')
const order = ref(null)

// 订单状态文本
const getOrderStatusText = (status) => {
  const statusMap = {
    'pending': '待付款',
    'paid': '待发货',
    'shipped': '待收货',
    'completed': '已完成',
    'cancelled': '已取消'
  }
  return statusMap[status] || status
}

// 订单状态描述
const getOrderStatusDesc = (status) => {
  const descMap = {
    'pending': '请在24小时内完成付款，超时订单将自动取消',
    'paid': '商家正在处理您的订单，请注意查收',
    'shipped': '商品已发货，请注意查收',
    'completed': '订单已完成，感谢您的购买',
    'cancelled': '订单已取消'
  }
  return descMap[status] || ''
}

// 格式化日期
const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN')
}

// 获取订单详情
const fetchOrderDetail = async () => {
  try {
    const { id } = route.params
    loading.value = true
    error.value = ''

    const response = await ApiService.getOrderDetail(id)
    order.value = response.data
  } catch (err) {
    error.value = err.message || '获取订单详情失败'
    console.error('获取订单详情失败:', err)
  } finally {
    loading.value = false
  }
}

// 支付订单
const payOrder = () => {
  // 跳转到支付页面
  console.log('跳转到支付页面')
  // 实际项目中应跳转到支付页面
}

// 确认收货
const confirmReceipt = async () => {
  try {
    await ApiService.confirmReceipt(order.value.id)
    await fetchOrderDetail()
  } catch (err) {
    error.value = err.message || '确认收货失败'
    console.error('确认收货失败:', err)
  }
}

// 取消订单
const cancelOrder = async () => {
  try {
    await ApiService.cancelOrder(order.value.id)
    await fetchOrderDetail()
  } catch (err) {
    error.value = err.message || '取消订单失败'
    console.error('取消订单失败:', err)
  }
}

// 再次购买
const reorder = () => {
  // 将商品添加到购物车并跳转到装配页面
  const productIds = order.value.items.map(item => item.id)
  router.push({
    path: '/assembly',
    query: { addHardware: productIds.join(',') }
  })
}

// 页面加载时获取订单详情
onMounted(() => {
  fetchOrderDetail()
})
</script>

<style scoped>
.order-detail {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

/* 加载中 */
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #f00;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 错误提示 */
.error-message {
  background-color: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.error-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.error-content i {
  color: #ff4d4f;
  font-size: 20px;
}

.error-content span {
  flex: 1;
  color: #ff4d4f;
  font-size: 14px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #999;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background-color: rgba(0, 0, 0, 0.1);
  color: #333;
}

/* 面包屑导航 */
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  font-size: 14px;
  color: #666;
}

.breadcrumb a {
  color: #666;
  text-decoration: none;
}

.breadcrumb a:hover {
  color: #f00;
}

.breadcrumb .current {
  color: #333;
  font-weight: 500;
}

/* 订单状态卡片 */
.status-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 30px;
  margin-bottom: 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-left: 4px solid #f00;
}

.status-card.pending {
  border-left-color: #faad14;
}

.status-card.paid {
  border-left-color: #1890ff;
}

.status-card.shipped {
  border-left-color: #13c2c2;
}

.status-card.completed {
  border-left-color: #52c41a;
}

.status-card.cancelled {
  border-left-color: #999;
}

.status-title {
  font-size: 24px;
  font-weight: 500;
  color: #333;
  margin: 0 0 10px 0;
}

.status-desc {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.status-actions {
  display: flex;
  gap: 15px;
}

.btn-primary {
  padding: 10px 30px;
  background-color: #f00;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  background-color: #d00;
  transform: translateY(-2px);
}

.btn-secondary {
  padding: 10px 30px;
  background-color: #f0f0f0;
  color: #333;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
  border-color: #ccc;
}

/* 章节标题 */
.section-title {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin: 0 0 20px 0;
  padding-bottom: 10px;
  border-bottom: 1px solid #f0f0f0;
}

/* 信息卡片 */
.info-section,
.address-section,
.goods-section,
.price-section,
.logistics-section,
.history-section {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 30px;
  margin-bottom: 30px;
}

/* 信息网格 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.info-label {
  font-size: 14px;
  color: #666;
}

.info-value {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

/* 地址信息 */
.address-info {
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.address-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 10px;
}

.address-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.address-phone {
  font-size: 14px;
  color: #666;
}

.address-detail {
  font-size: 14px;
  color: #333;
  line-height: 1.5;
}

/* 商品列表 */
.goods-item {
  display: flex;
  gap: 20px;
  padding: 20px 0;
  border-bottom: 1px solid #f0f0f0;
}

.goods-item:last-child {
  border-bottom: none;
}

.goods-image {
  width: 80px;
  height: 80px;
  border-radius: 4px;
  overflow: hidden;
}

.goods-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.goods-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.goods-name {
  font-size: 14px;
  color: #333;
  margin: 0;
  line-height: 1.3;
}

.goods-spec {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.spec-item {
  font-size: 12px;
  color: #999;
  background-color: #f5f5f5;
  padding: 2px 8px;
  border-radius: 10px;
}

.goods-price {
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

.goods-quantity {
  font-size: 16px;
  color: #333;
  font-weight: 500;
  align-self: flex-start;
  padding-top: 5px;
}

/* 价格明细 */
.price-details {
  display: flex;
  flex-direction: column;
  gap: 15px;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.price-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price-label {
  font-size: 14px;
  color: #666;
}

.price-value {
  font-size: 14px;
  color: #333;
}

.price-item.total {
  padding-top: 15px;
  border-top: 1px solid #e0e0e0;
  margin-top: 10px;
}

.total-price {
  font-size: 18px;
  color: #f00;
  font-weight: bold;
}

/* 物流信息 */
.logistics-info {
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.logistics-item {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.logistics-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.logistics-time {
  flex: 0 0 120px;
  font-size: 12px;
  color: #999;
  line-height: 1.5;
}

.logistics-content {
  flex: 1;
  font-size: 14px;
  color: #333;
  line-height: 1.5;
}

.no-logistics {
  text-align: center;
  padding: 40px;
  color: #999;
  font-size: 14px;
}

/* 操作记录 */
.history-list {
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #e0e0e0;
}

.history-item:last-child {
  border-bottom: none;
}

.history-time {
  font-size: 12px;
  color: #999;
}

.history-action {
  font-size: 14px;
  color: #333;
}

/* 未找到 */
.not-found {
  text-align: center;
  padding: 80px 0;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.not-found i {
  font-size: 64px;
  color: #ff4d4f;
  margin-bottom: 20px;
}

.not-found h2 {
  font-size: 24px;
  color: #333;
  margin-bottom: 10px;
}

.not-found p {
  font-size: 16px;
  color: #666;
  margin-bottom: 40px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .container {
    max-width: 960px;
  }

  .status-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }

  .status-actions {
    align-self: flex-end;
  }
}

@media (max-width: 768px) {
  .container {
    padding: 15px;
  }

  .info-section,
  .address-section,
  .goods-section,
  .price-section,
  .logistics-section,
  .history-section {
    padding: 20px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .goods-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .goods-quantity {
    align-self: flex-end;
  }

  .logistics-item {
    flex-direction: column;
    gap: 10px;
  }

  .logistics-time {
    flex: 1;
  }

  .history-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }

  .status-actions {
    flex-direction: column;
    align-self: flex-start;
    width: 100%;
  }

  .btn-primary,
  .btn-secondary {
    width: 100%;
    text-align: center;
  }
}
</style>
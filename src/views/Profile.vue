<template>
  <div class="profile">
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

      <!-- 个人中心内容 -->
      <div v-else class="profile-content">
        <!-- 面包屑导航 -->
        <div class="breadcrumb">
          <router-link to="/">首页</router-link>
          <span>/</span>
          <span class="current">个人中心</span>
        </div>

        <!-- 个人中心主体 -->
        <div class="profile-main">
          <!-- 侧边栏导航 -->
          <div class="profile-sidebar">
            <div class="user-info">
              <div class="user-avatar">
                <img :src="userInfo.avatar || '/default-avatar.jpg'" :alt="userInfo.username">
              </div>
              <div class="user-details">
                <h3 class="user-name">{{ userInfo.username }}</h3>
                <p class="user-email">{{ userInfo.email }}</p>
              </div>
            </div>

            <nav class="sidebar-nav">
              <ul>
                <li :class="{ active: activeTab === 'info' }" @click="activeTab = 'info'">
                  <i class="el-icon-user"></i>
                  <span>个人信息</span>
                </li>
                <li :class="{ active: activeTab === 'addresses' }" @click="activeTab = 'addresses'">
                  <i class="el-icon-location"></i>
                  <span>地址管理</span>
                </li>
                <li :class="{ active: activeTab === 'orders' }" @click="activeTab = 'orders'">
                  <i class="el-icon-s-order"></i>
                  <span>我的订单</span>
                </li>
                <li :class="{ active: activeTab === 'favorites' }" @click="activeTab = 'favorites'">
                  <i class="el-icon-star-on"></i>
                  <span>我的收藏</span>
                </li>
                <li @click="logout">
                  <i class="el-icon-switch-button"></i>
                  <span>退出登录</span>
                </li>
              </ul>
            </nav>
          </div>

          <!-- 主内容区 -->
          <div class="profile-content-main">
            <!-- 个人信息标签页 -->
            <div v-if="activeTab === 'info'" class="tab-content">
              <h2 class="section-title">个人信息</h2>
              
              <div class="info-form">
                <div class="form-group">
                  <label>用户名</label>
                  <input type="text" v-model="userForm.username" placeholder="请输入用户名" :disabled="!editing">
                </div>
                <div class="form-group">
                  <label>昵称</label>
                  <input type="text" v-model="userForm.nickname" placeholder="请输入昵称" :disabled="!editing">
                </div>
                <div class="form-group">
                  <label>手机号</label>
                  <input type="tel" v-model="userForm.phone" placeholder="请输入手机号" :disabled="!editing">
                </div>
                <div class="form-group">
                  <label>邮箱</label>
                  <input type="email" v-model="userForm.email" placeholder="请输入邮箱" :disabled="!editing">
                </div>
                
                <div class="form-actions">
                  <button v-if="!editing" class="btn-primary" @click="editing = true">编辑信息</button>
                  <template v-else>
                    <button class="btn-primary" @click="saveUserInfo">保存修改</button>
                    <button class="btn-secondary" @click="cancelEdit">取消</button>
                  </template>
                </div>
              </div>
            </div>

            <!-- 地址管理标签页 -->
            <div v-if="activeTab === 'addresses'" class="tab-content">
              <div class="section-header">
                <h2 class="section-title">地址管理</h2>
                <button class="btn-primary add-address-btn" @click="showAddAddress = true">添加地址</button>
              </div>

              <!-- 地址列表 -->
              <div class="address-list">
                <div v-for="address in addresses" :key="address.id" class="address-item" :class="{ 'default': address.is_default }">
                  <div class="address-header">
                    <h4 class="address-name">{{ address.name }}</h4>
                    <div class="address-phone">{{ address.phone }}</div>
                    <span v-if="address.is_default" class="default-tag">默认</span>
                  </div>
                  <div class="address-detail">
                    {{ address.province }} {{ address.city }} {{ address.district }} {{ address.detail }}
                  </div>
                  <div class="address-actions">
                    <button class="btn-secondary" @click="editAddress(address)">编辑</button>
                    <button v-if="!address.is_default" class="btn-secondary" @click="setDefaultAddress(address.id)">设为默认</button>
                    <button class="btn-danger" @click="deleteAddress(address.id)">删除</button>
                  </div>
                </div>
                <div v-if="addresses.length === 0" class="no-addresses">
                  <p>暂无地址，请添加收货地址</p>
                </div>
              </div>

              <!-- 添加/编辑地址弹窗 -->
              <div v-if="showAddAddress || showEditAddress" class="address-modal">
                <div class="modal-content">
                  <div class="modal-header">
                    <h3>{{ showEditAddress ? '编辑地址' : '添加地址' }}</h3>
                    <button class="close-btn" @click="closeAddressModal">&times;</button>
                  </div>
                  <div class="modal-body">
                    <form @submit.prevent="saveAddress">
                      <div class="form-group">
                        <label>收货人</label>
                        <input type="text" v-model="addressForm.name" placeholder="请输入收货人姓名" required>
                      </div>
                      <div class="form-group">
                        <label>手机号</label>
                        <input type="tel" v-model="addressForm.phone" placeholder="请输入手机号" required>
                      </div>
                      <div class="form-group">
                        <label>省份</label>
                        <input type="text" v-model="addressForm.province" placeholder="请输入省份" required>
                      </div>
                      <div class="form-group">
                        <label>城市</label>
                        <input type="text" v-model="addressForm.city" placeholder="请输入城市" required>
                      </div>
                      <div class="form-group">
                        <label>区县</label>
                        <input type="text" v-model="addressForm.district" placeholder="请输入区县" required>
                      </div>
                      <div class="form-group">
                        <label>详细地址</label>
                        <textarea v-model="addressForm.detail" placeholder="请输入详细地址" required rows="3"></textarea>
                      </div>
                      <div class="form-group checkbox-group">
                        <input type="checkbox" id="default-address" v-model="addressForm.is_default">
                        <label for="default-address">设为默认地址</label>
                      </div>
                      <div class="form-actions">
                        <button type="submit" class="btn-primary">保存</button>
                        <button type="button" class="btn-secondary" @click="closeAddressModal">取消</button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>

            <!-- 订单管理标签页 -->
            <div v-if="activeTab === 'orders'" class="tab-content">
              <h2 class="section-title">我的订单</h2>
              
              <!-- 订单状态筛选 -->
              <div class="order-filters">
                <button :class="{ active: orderStatus === '' }" @click="orderStatus = ''">全部</button>
                <button :class="{ active: orderStatus === 'pending' }" @click="orderStatus = 'pending'">待付款</button>
                <button :class="{ active: orderStatus === 'paid' }" @click="orderStatus = 'paid'">待发货</button>
                <button :class="{ active: orderStatus === 'shipped' }" @click="orderStatus = 'shipped'">待收货</button>
                <button :class="{ active: orderStatus === 'completed' }" @click="orderStatus = 'completed'">已完成</button>
                <button :class="{ active: orderStatus === 'cancelled' }" @click="orderStatus = 'cancelled'">已取消</button>
              </div>

              <!-- 订单列表 -->
              <div class="order-list">
                <div v-for="order in filteredOrders" :key="order.id" class="order-item">
                  <div class="order-header">
                    <div class="order-info">
                      <span class="order-id">订单号：{{ order.id }}</span>
                      <span class="order-time">{{ formatDate(order.created_at) }}</span>
                    </div>
                    <div class="order-status" :class="order.status">
                      {{ getOrderStatusText(order.status) }}
                    </div>
                  </div>
                  <div class="order-items">
                    <div v-for="item in order.items" :key="item.id" class="order-product">
                      <div class="product-image">
                        <img :src="item.image || '/default-hardware.jpg'" :alt="item.name">
                      </div>
                      <div class="product-info">
                        <h4 class="product-name">{{ item.name }}</h4>
                        <div class="product-price">¥{{ item.price }}</div>
                        <div class="product-quantity">x{{ item.quantity }}</div>
                      </div>
                    </div>
                  </div>
                  <div class="order-footer">
                    <div class="order-total">
                      共{{ order.total_items }}件商品，合计：<span class="total-price">¥{{ order.total_price }}</span>
                    </div>
                    <div class="order-actions">
                      <button v-if="order.status === 'pending'" class="btn-primary">立即付款</button>
                      <button v-if="order.status === 'shipped'" class="btn-primary">确认收货</button>
                      <button class="btn-secondary" @click="viewOrderDetail(order.id)">查看详情</button>
                    </div>
                  </div>
                </div>
                <div v-if="filteredOrders.length === 0" class="no-orders">
                  <p>暂无订单</p>
                </div>
              </div>
            </div>

            <!-- 收藏管理标签页 -->
            <div v-if="activeTab === 'favorites'" class="tab-content">
              <h2 class="section-title">我的收藏</h2>
              
              <!-- 收藏列表 -->
              <div class="favorite-list">
                <div v-for="item in favorites" :key="item.id" class="favorite-item">
                  <div class="favorite-image">
                    <img :src="item.image || '/default-hardware.jpg'" :alt="item.name">
                  </div>
                  <div class="favorite-info">
                    <h4 class="favorite-name">{{ item.name }}</h4>
                    <div class="favorite-price">¥{{ item.price }}</div>
                    <div class="favorite-category">{{ getCategoryName(item.category) }}</div>
                  </div>
                  <div class="favorite-actions">
                    <button class="btn-primary" @click="addFavoriteToCart(item.id)">加入装配</button>
                    <button class="btn-danger" @click="removeFavorite(item.id)">取消收藏</button>
                  </div>
                </div>
                <div v-if="favorites.length === 0" class="no-favorites">
                  <p>暂无收藏</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部 -->
    <Footer />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Header from '../components/Header.vue'
import Footer from '../components/Footer.vue'
import ApiService from '../services/ApiService.js'
import { useUserStore } from '../store/user.js'

const router = useRouter()
const userStore = useUserStore()
const loading = ref(true)
const error = ref('')
const activeTab = ref('info')
const editing = ref(false)
const showAddAddress = ref(false)
const showEditAddress = ref(false)
const orderStatus = ref('')

// 用户信息
const userInfo = ref({
  username: '',
  nickname: '',
  phone: '',
  email: '',
  avatar: ''
})

const userForm = reactive({
  username: '',
  nickname: '',
  phone: '',
  email: ''
})

// 地址管理
const addresses = ref([])
const addressForm = reactive({
  id: null,
  name: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detail: '',
  is_default: false
})

// 订单管理
const orders = ref([])

// 收藏管理
const favorites = ref([])

// 硬件类别名称映射
const categoryNames = {
  'cpu': '处理器',
  'gpu': '显卡',
  'motherboard': '主板',
  'ram': '内存',
  'storage': '存储',
  'psu': '电源',
  'case': '机箱',
  'cooling': '散热'
}

// 获取类别名称
const getCategoryName = (category) => {
  return categoryNames[category] || category
}

// 过滤订单
const filteredOrders = computed(() => {
  if (!orderStatus.value) {
    return orders.value
  }
  return orders.value.filter(order => order.status === orderStatus.value)
})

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

// 格式化日期
const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN')
}

// 获取用户信息
const fetchUserInfo = async () => {
  try {
    const userData = await ApiService.getUserInfo()
    userInfo.value = userData
    Object.assign(userForm, userData)
  } catch (err) {
    error.value = err.message || '获取用户信息失败'
    console.error('获取用户信息失败:', err)
  }
}

// 获取地址列表
const fetchAddresses = async () => {
  try {
    const addressData = await ApiService.getAddresses()
    addresses.value = addressData
  } catch (err) {
    console.error('获取地址列表失败:', err)
  }
}

// 获取订单列表
const fetchOrders = async () => {
  try {
    const orderData = await ApiService.getOrders()
    orders.value = orderData
  } catch (err) {
    console.error('获取订单列表失败:', err)
  }
}

// 获取收藏列表
const fetchFavorites = async () => {
  try {
    const favoriteData = await ApiService.getFavorites()
    favorites.value = favoriteData
  } catch (err) {
    console.error('获取收藏列表失败:', err)
  }
}

// 保存用户信息
const saveUserInfo = async () => {
  try {
    await ApiService.updateUserInfo(userForm)
    error.value = ''
    editing.value = false
    await fetchUserInfo()
  } catch (err) {
    error.value = err.message || '保存用户信息失败'
    console.error('保存用户信息失败:', err)
  }
}

// 取消编辑
const cancelEdit = () => {
  editing.value = false
  Object.assign(userForm, userInfo.value)
}

// 添加地址
const addAddress = async () => {
  try {
    await ApiService.addAddress(addressForm)
    await fetchAddresses()
    closeAddressModal()
  } catch (err) {
    error.value = err.message || '添加地址失败'
    console.error('添加地址失败:', err)
  }
}

// 编辑地址
const editAddress = (address) => {
  Object.assign(addressForm, address)
  showEditAddress.value = true
}

// 保存地址
const saveAddress = async () => {
  try {
    if (addressForm.id) {
      await ApiService.updateAddress(addressForm.id, addressForm)
    } else {
      await ApiService.addAddress(addressForm)
    }
    await fetchAddresses()
    closeAddressModal()
  } catch (err) {
    error.value = err.message || '保存地址失败'
    console.error('保存地址失败:', err)
  }
}

// 设置默认地址
const setDefaultAddress = async (addressId) => {
  try {
    await ApiService.setDefaultAddress(addressId)
    await fetchAddresses()
  } catch (err) {
    error.value = err.message || '设置默认地址失败'
    console.error('设置默认地址失败:', err)
  }
}

// 删除地址
const deleteAddress = async (addressId) => {
  try {
    await ApiService.deleteAddress(addressId)
    await fetchAddresses()
  } catch (err) {
    error.value = err.message || '删除地址失败'
    console.error('删除地址失败:', err)
  }
}

// 关闭地址弹窗
const closeAddressModal = () => {
  showAddAddress.value = false
  showEditAddress.value = false
  Object.assign(addressForm, {
    id: null,
    name: '',
    phone: '',
    province: '',
    city: '',
    district: '',
    detail: '',
    is_default: false
  })
}

// 查看订单详情
const viewOrderDetail = (orderId) => {
  router.push(`/order/${orderId}`)
}

// 添加收藏到装配
const addFavoriteToCart = (hardwareId) => {
  router.push({
    path: '/assembly',
    query: { addHardware: hardwareId }
  })
}

// 移除收藏
const removeFavorite = async (favoriteId) => {
  try {
    await ApiService.removeFavorite(favoriteId)
    await fetchFavorites()
  } catch (err) {
    error.value = err.message || '移除收藏失败'
    console.error('移除收藏失败:', err)
  }
}

// 退出登录
const logout = () => {
  userStore.logout()
  router.push('/login')
}

// 页面加载时获取数据
onMounted(async () => {
  try {
    loading.value = true
    await fetchUserInfo()
    await fetchAddresses()
    await fetchOrders()
    await fetchFavorites()
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.profile {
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

/* 个人中心主体 */
.profile-main {
  display: flex;
  gap: 30px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 40px;
}

/* 侧边栏 */
.profile-sidebar {
  flex: 0 0 250px;
  border-right: 1px solid #eee;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 20px;
  padding-bottom: 30px;
  border-bottom: 1px solid #eee;
  margin-bottom: 30px;
}

.user-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-details {
  flex: 1;
}

.user-name {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin-bottom: 5px;
}

.user-email {
  font-size: 14px;
  color: #666;
}

.sidebar-nav ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.sidebar-nav li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 4px;
  margin-bottom: 5px;
}

.sidebar-nav li:hover {
  background-color: #f5f5f5;
}

.sidebar-nav li.active {
  background-color: #fff2f0;
  color: #f00;
}

.sidebar-nav li i {
  font-size: 16px;
}

/* 主内容区 */
.profile-content-main {
  flex: 1;
}

.tab-content {
  min-height: 500px;
}

.section-title {
  font-size: 24px;
  color: #333;
  margin-bottom: 30px;
  padding-bottom: 10px;
  border-bottom: 2px solid #f00;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

/* 信息表单 */
.info-form {
  max-width: 600px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s ease;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #f00;
  box-shadow: 0 0 0 2px rgba(255, 0, 0, 0.1);
}

.form-group input:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.checkbox-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.checkbox-group input {
  width: auto;
}

.form-actions {
  display: flex;
  gap: 20px;
  margin-top: 40px;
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

.btn-danger {
  padding: 10px 30px;
  background-color: #fff;
  color: #ff4d4f;
  border: 1px solid #ff4d4f;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-danger:hover {
  background-color: #fff2f0;
}

/* 地址管理 */
.add-address-btn {
  padding: 8px 20px;
  font-size: 14px;
}

.address-list {
  margin-top: 30px;
}

.address-item {
  padding: 20px;
  border: 1px solid #eee;
  border-radius: 8px;
  margin-bottom: 20px;
  position: relative;
}

.address-item.default {
  border-color: #f00;
  background-color: #fff2f0;
}

.default-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: #f00;
  color: #fff;
  padding: 2px 10px;
  border-radius: 10px;
  font-size: 12px;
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
  margin: 0;
}

.address-phone {
  font-size: 14px;
  color: #666;
}

.address-detail {
  font-size: 14px;
  color: #333;
  line-height: 1.5;
  margin-bottom: 20px;
}

.address-actions {
  display: flex;
  gap: 10px;
}

.address-actions button {
  padding: 6px 15px;
  font-size: 12px;
}

/* 地址弹窗 */
.address-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: #fff;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #eee;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.modal-body {
  padding: 20px;
}

/* 订单管理 */
.order-filters {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.order-filters button {
  padding: 8px 20px;
  background-color: #f5f5f5;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.order-filters button:hover {
  background-color: #e0e0e0;
}

.order-filters button.active {
  background-color: #f00;
  color: #fff;
}

.order-list {
  margin-top: 30px;
}

.order-item {
  border: 1px solid #eee;
  border-radius: 8px;
  margin-bottom: 20px;
  overflow: hidden;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background-color: #f5f5f5;
  border-bottom: 1px solid #eee;
}

.order-info {
  display: flex;
  gap: 30px;
  font-size: 14px;
  color: #666;
}

.order-status {
  font-size: 14px;
  font-weight: 500;
}

.order-status.pending {
  color: #faad14;
}

.order-status.paid {
  color: #1890ff;
}

.order-status.shipped {
  color: #13c2c2;
}

.order-status.completed {
  color: #52c41a;
}

.order-status.cancelled {
  color: #999;
}

.order-items {
  padding: 20px;
}

.order-product {
  display: flex;
  gap: 20px;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.order-product:last-child {
  border-bottom: none;
}

.product-image {
  width: 80px;
  height: 80px;
  overflow: hidden;
  border-radius: 4px;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.product-name {
  font-size: 14px;
  color: #333;
  margin: 0 0 10px 0;
  line-height: 1.3;
}

.product-price {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.product-quantity {
  font-size: 14px;
  color: #666;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background-color: #f9f9f9;
  border-top: 1px solid #eee;
}

.order-total {
  font-size: 14px;
  color: #666;
}

.total-price {
  font-size: 16px;
  color: #f00;
  font-weight: bold;
}

.order-actions {
  display: flex;
  gap: 10px;
}

.order-actions button {
  padding: 6px 15px;
  font-size: 12px;
}

/* 收藏管理 */
.favorite-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 30px;
}

.favorite-item {
  padding: 20px;
  border: 1px solid #eee;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.favorite-image {
  width: 100%;
  height: 150px;
  overflow: hidden;
  border-radius: 4px;
}

.favorite-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.favorite-info {
  flex: 1;
}

.favorite-name {
  font-size: 14px;
  color: #333;
  margin: 0 0 10px 0;
  line-height: 1.3;
  height: 40px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.favorite-price {
  font-size: 16px;
  color: #f00;
  font-weight: bold;
  margin-bottom: 5px;
}

.favorite-category {
  font-size: 12px;
  color: #999;
}

.favorite-actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.favorite-actions button {
  flex: 1;
  padding: 8px;
  font-size: 14px;
  text-align: center;
}

/* 空状态 */
.no-addresses,
.no-orders,
.no-favorites {
  text-align: center;
  padding: 60px 20px;
  color: #999;
  font-size: 16px;
}

/* 查看详情按钮 */
.view-order-detail {
  cursor: pointer;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .container {
    max-width: 960px;
  }

  .profile-main {
    gap: 20px;
    padding: 30px;
  }

  .profile-sidebar {
    flex: 0 0 200px;
  }
}

@media (max-width: 768px) {
  .container {
    padding: 15px;
  }

  .profile-main {
    flex-direction: column;
    padding: 20px;
  }

  .profile-sidebar {
    flex: 1;
    border-right: none;
    border-bottom: 1px solid #eee;
    padding-bottom: 20px;
    margin-bottom: 20px;
  }

  .user-info {
    flex-direction: column;
    text-align: center;
    gap: 10px;
  }

  .sidebar-nav ul {
    display: flex;
    overflow-x: auto;
    gap: 10px;
  }

  .sidebar-nav li {
    white-space: nowrap;
    margin-bottom: 0;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .order-filters {
    overflow-x: auto;
    padding-bottom: 10px;
  }

  .order-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    text-align: left;
  }

  .order-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }

  .order-actions {
    align-self: flex-end;
  }

  .favorite-list {
    grid-template-columns: 1fr;
  }

  .address-actions {
    flex-wrap: wrap;
  }
}
</style>
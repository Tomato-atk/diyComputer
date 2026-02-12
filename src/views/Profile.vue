<template>
  <div class="profile-page">
    <Header />

    <div class="container" v-loading="loading">
      <!-- 面包屑 -->
      <el-breadcrumb separator="/" class="breadcrumb">
        <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item>个人中心</el-breadcrumb-item>
      </el-breadcrumb>

      <div class="profile-layout">
        <!-- 侧边用户信息卡片 -->
        <el-card class="user-sidebar" shadow="hover">
          <div class="user-header">
            <el-avatar :size="80" :src="userInfo.avatar || ''">
              <el-icon :size="40">
                <UserFilled />
              </el-icon>
            </el-avatar>
            <h3 class="username">{{ userInfo.username }}</h3>
            <el-tag size="small" type="success">普通用户</el-tag>
          </div>

          <el-menu :default-active="activeTab" class="profile-menu" @select="handleMenuSelect">
            <el-menu-item index="info">
              <el-icon>
                <InfoFilled />
              </el-icon><span>基本资料</span>
            </el-menu-item>
            <el-menu-item index="addresses">
              <el-icon>
                <Location />
              </el-icon><span>收货地址</span>
            </el-menu-item>
            <el-menu-item index="orders">
              <el-icon>
                <Ticket />
              </el-icon><span>我的订单</span>
            </el-menu-item>
            <el-menu-item index="favorites">
              <el-icon>
                <StarFilled />
              </el-icon><span>我的收藏</span>
            </el-menu-item>
            <el-menu-item index="logout" class="logout-item">
              <el-icon>
                <SwitchButton />
              </el-icon><span>退出登录</span>
            </el-menu-item>
          </el-menu>
        </el-card>

        <!-- 右侧内容区 -->
        <el-card class="content-main" shadow="never">
          <!-- 1. 个人信息 -->
          <div v-if="activeTab === 'info'" class="tab-pane">
            <div class="pane-header">
              <h3>基本资料</h3>
              <el-button v-if="!editing" type="primary" link @click="editing = true">编辑资料</el-button>
            </div>

            <el-descriptions :column="1" border>
              <el-descriptions-item label="用户名">{{ userInfo.username }}</el-descriptions-item>
              <el-descriptions-item label="昵称">
                <el-input v-if="editing" v-model="userForm.nickname" size="small" />
                <span v-else>{{ userInfo.nickname || '未设置' }}</span>
              </el-descriptions-item>
              <el-descriptions-item label="手机号">
                <el-input v-if="editing" v-model="userForm.phone" size="small" />
                <span v-else>{{ userInfo.phone || '未绑定' }}</span>
              </el-descriptions-item>
              <el-descriptions-item label="电子邮箱">
                <el-input v-if="editing" v-model="userForm.email" size="small" />
                <span v-else>{{ userInfo.email || '未绑定' }}</span>
              </el-descriptions-item>
              <el-descriptions-item label="注册时间">
                {{ formatDateTime(userInfo.registration_time) }}
              </el-descriptions-item>
            </el-descriptions>

            <div v-if="editing" class="edit-actions">
              <el-button type="primary" @click="saveUserInfo" :loading="submitting">保存修改</el-button>
              <el-button @click="cancelEdit">取消</el-button>
            </div>
          </div>

          <!-- 2. 地址管理 -->
          <div v-if="activeTab === 'addresses'" class="tab-pane">
            <div class="pane-header">
              <h3>收货地址</h3>
              <el-button type="primary" size="small" @click="openAddAddress">新增地址</el-button>
            </div>

            <el-table :data="addresses" style="width: 100%" size="small">
              <el-table-column label="收货人" prop="receiver_name" width="100" />
              <el-table-column label="联系电话" prop="phone" width="120" />
              <el-table-column label="详细地址">
                <template #default="{ row }">
                  <el-tag v-if="row.is_default" size="small" type="danger" class="default-tag">默认</el-tag>
                  {{ row.province }}{{ row.city }}{{ row.district }}{{ row.detail_address }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="180" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" @click="handleSetDefault(row)" v-if="!row.is_default">设为默认</el-button>
                  <el-button link type="danger" @click="handleDeleteAddress(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <!-- 3. 我的订单 -->
          <div v-if="activeTab === 'orders'" class="tab-pane">
            <h3>我的订单</h3>
            <el-table :data="orders" stripe style="width: 100%">
              <el-table-column prop="order_id" label="订单号" width="100" />
              <el-table-column label="总价" width="120">
                <template #default="{ row }">¥{{ row.total_price }}</template>
              </el-table-column>
              <el-table-column label="下单时间" min-width="160">
                <template #default="{ row }">{{ formatDateTime(row.order_time) }}</template>
              </el-table-column>
              <el-table-column prop="status_name" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status_name)">{{ row.status_name }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="100" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" @click="viewOrder(row.order_id)">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <!-- 4. 我的收藏 -->
          <div v-if="activeTab === 'favorites'" class="tab-pane">
            <h3>我的收藏</h3>
            <div class="favorite-grid">
              <el-card v-for="fav in favorites" :key="fav.favorite_id" class="fav-item" shadow="hover">
                <img :src="fav.image_url" class="fav-img" />
                <div class="fav-info">
                  <h4 class="fav-model">{{ fav.brand }} {{ fav.model }}</h4>
                  <p class="fav-price">¥{{ fav.price }}</p>
                  <div class="fav-btns">
                    <el-button size="small" @click="toAssembly(fav.hardware_id)">去装配</el-button>
                    <el-button size="small" type="danger" plain @click="removeFavorite(fav.favorite_id)">取消</el-button>
                  </div>
                </div>
              </el-card>
            </div>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 地址对话框 (复用组件) -->
    <AddressDialog :visible="addressDialogVisible" @close="addressDialogVisible = false" @submit="handleAddressSubmit"
      :submitting="submitting" />

    <Footer />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'
import {
  UserFilled, InfoFilled, Location, Ticket, StarFilled, SwitchButton
} from '@element-plus/icons-vue'
import Header from '../components/Header.vue'
import Footer from '../components/Footer.vue'
import AddressDialog from '../components/AddressDialog.vue'
import ApiService from '../services/ApiService.js'
import { useUserStore } from '../store/user.js'

const router = useRouter()
const userStore = useUserStore()

// 状态控制
const loading = ref(false)
const submitting = ref(false)
const editing = ref(false)
const activeTab = ref('info')
const addressDialogVisible = ref(false)

// 数据
const userInfo = ref({})
const userForm = reactive({ nickname: '', phone: '', email: '' })
const addresses = ref([])
const orders = ref([])
const favorites = ref([])

// 初始化加载
const init = async () => {
  loading.value = true
  try {
    const [info, addr, ords, favs] = await Promise.all([
      ApiService.getUserInfo(),
      ApiService.getAddresses(),
      ApiService.getOrders(),
      ApiService.getFavorites()
    ])
    userInfo.value = info
    Object.assign(userForm, { nickname: info.nickname, phone: info.phone, email: info.email })
    addresses.value = addr
    orders.value = ords
    favorites.value = favs
  } catch (err) {
    ElMessage.error(err.message)
  } finally {
    loading.value = false
  }
}

// 菜单切换
const handleMenuSelect = (index) => {
  if (index === 'logout') {
    handleLogout()
  } else {
    activeTab.value = index
  }
}

// 信息修改
const saveUserInfo = async () => {
  submitting.value = true
  try {
    await ApiService.updateUserInfo(userForm)
    ElNotification({ title: '修改成功', type: 'success' })
    editing.value = false
    await init() // 重新同步
  } catch (err) {
    ElMessage.error(err.message)
  } finally {
    submitting.value = false
  }
}

const cancelEdit = () => {
  editing.value = false
  Object.assign(userForm, { nickname: userInfo.value.nickname, phone: userInfo.value.phone, email: userInfo.value.email })
}

// 地址管理
const openAddAddress = () => {
  addressDialogVisible.value = true
}

const handleAddressSubmit = async (data) => {
  submitting.value = true
  try {
    await ApiService.addAddress({
      receiver_name: data.recipient,
      phone: data.phone,
      province: data.province,
      city: data.city,
      district: data.district,
      detail_address: data.detail_address,
      is_default: 0
    })
    ElMessage.success('地址添加成功')
    addressDialogVisible.value = false
    addresses.value = await ApiService.getAddresses()
  } catch (err) {
    ElMessage.error(err.message)
  } finally {
    submitting.value = false
  }
}

const handleSetDefault = async (row) => {
  try {
    await ApiService.setDefaultAddress(row.address_id)
    ElMessage.success('设置默认地址成功')
    addresses.value = await ApiService.getAddresses()
  } catch (err) {
    ElMessage.error(err.message)
  }
}

const handleDeleteAddress = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该地址吗？', '提示', { type: 'warning' })
    await ApiService.deleteAddress(row.address_id)
    ElMessage.success('删除成功')
    addresses.value = await ApiService.getAddresses()
  } catch (err) { }
}

// 收藏管理
const removeFavorite = async (id) => {
  try {
    await ApiService.removeFavorite(id)
    favorites.value = await ApiService.getFavorites()
    ElMessage.success('已取消收藏')
  } catch (err) {
    ElMessage.error(err.message)
  }
}

const toAssembly = (hwId) => {
  router.push({ path: '/assembly', query: { addHardware: hwId } })
}

// 辅助功能
const handleLogout = () => {
  ElMessageBox.confirm('确定要退出当前账号吗？', '提示', { type: 'warning' }).then(() => {
    userStore.logout()
    router.replace('/login')
    ElMessage.success('已安全退出')
  })
}

const viewOrder = (id) => {
  // 注意：此处假设您的订单详情路由是 /user/orders/:id
  ElNotification.info('订单详情功能正在完善')
}

const getStatusType = (s) => {
  const map = { '待处理': 'warning', '已完成': 'success', '已取消': 'info', '已发货': 'success' }
  return map[s] || ''
}

const formatDateTime = (ts) => ts ? new Date(ts).toLocaleString() : '-'

onMounted(init)
</script>

<style scoped>
.profile-page {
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

.profile-layout {
  display: flex;
  gap: 24px;
}

.user-sidebar {
  width: 280px;
  flex-shrink: 0;
  border: none;
}

.content-main {
  flex: 1;
  border: none;
  min-height: 500px;
}

.user-header {
  text-align: center;
  padding: 20px 0;
  border-bottom: 1px solid #f0f0f0;
}

.username {
  margin: 12px 0 4px;
  font-size: 18px;
  color: #303133;
}

.profile-menu {
  border-right: none;
  margin-top: 10px;
}

.logout-item {
  color: #f56c6c !important;
}

.pane-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  border-bottom: 2px solid #f0f0f0;
  padding-bottom: 10px;
}

.pane-header h3 {
  margin: 0;
  font-size: 18px;
  color: #409eff;
}

.edit-actions {
  margin-top: 20px;
  text-align: right;
}

.default-tag {
  margin-right: 8px;
}

.favorite-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  margin-top: 10px;
}

.fav-item {
  text-align: center;
}

.fav-img {
  width: 100%;
  height: 120px;
  object-fit: contain;
  margin-bottom: 10px;
}

.fav-model {
  font-size: 14px;
  margin: 8px 0;
  height: 40px;
  overflow: hidden;
}

.fav-price {
  color: #f56c6c;
  font-weight: bold;
  margin-bottom: 12px;
}

.fav-btns {
  display: flex;
  justify-content: center;
  gap: 8px;
}

@media (max-width: 992px) {
  .profile-layout {
    flex-direction: column;
  }

  .user-sidebar {
    width: 100%;
  }
}
</style>
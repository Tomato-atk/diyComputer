<template>
  <div class="assembly">
    <!-- 页面标题 -->
    <Header title="装配选配" subtitle="根据您的需求，选择合适的硬件配置" />

    <div class="container">
      <!-- 错误提示 -->
      <el-alert v-if="error" :title="error" type="error" show-icon @close="error = ''">
        <template #default>
          <el-button link type="primary" @click="fetchData">点击重试</el-button>
        </template>
      </el-alert>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading" :size="40" color="#f00">
          <Loading />
        </el-icon>
        <p>加载硬件数据中...</p>
      </div>

      <!-- 左侧硬件选择区 -->
      <div v-else class="assembly-content">
        <div class="hardware-selection">
          <h2>硬件选择</h2>

          <!-- 硬件分类标签 -->
          <div class="category-tabs">
            <button v-for="category in categories" :key="category.id"
              :class="['tab', { active: activeCategory === category.id }]" @click="switchCategory(category.id)">
              {{ category.name }}
            </button>
          </div>

          <!-- 硬件列表 -->
          <div class="hardware-list">
            <div v-if="filteredHardwares.length === 0" class="no-hardware">
              <el-empty description="该分类下暂无硬件数据" />
            </div>
            <div v-else v-for="hardware in filteredHardwares" :key="hardware.id" class="hardware-item"
              @click="selectHardware(hardware)">
              <div class="hardware-image">
                <img :src="hardware.imageUrl" :alt="hardware.model">
              </div>
              <div class="hardware-info">
                <h3>{{ hardware.brand }} {{ hardware.model }}</h3>
                <p class="hardware-params">{{ hardware.parameters }}</p>
                <div class="hardware-footer">
                  <span class="hardware-price">¥{{ hardware.price }}</span>
                  <span class="hardware-stock">库存: {{ hardware.stock }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧已选配置区 -->
        <div class="selected-config">
          <h2>已选配置</h2>

          <!-- 配置列表 -->
          <ConfigList :selectedHardwares="selectedHardwares" />

          <!-- 价格计算 -->
          <div class="price-calculation">
            <h3>总价: ¥{{ totalPrice }}</h3>
          </div>

          <!-- 兼容性检查 -->
          <div class="compatibility-check">
            <h3>兼容性检查</h3>
            <div v-if="compatibilityResult.success" class="compatibility-success">
              <el-icon>
                <Check />
              </el-icon>
              <span>所有硬件兼容</span>
            </div>
            <div v-else class="compatibility-error">
              <el-icon>
                <Close />
              </el-icon>
              <span>{{ compatibilityResult.message }}</span>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="action-buttons">
            <el-button class="btn-secondary" @click="clearSelection">清空配置</el-button>
            <el-button type="danger" class="btn-primary" @click="savePlan" :disabled="!allSelected"
              :loading="submitting">
              保存并提交订单
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 快递地址填写对话框 -->
    <AddressDialog :visible="addressDialogVisible" :address="shippingAddress" @close="handleAddressClose"
      @submit="handleAddressSubmit" />

  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElNotification, ElMessageBox } from 'element-plus'
import { Loading, Check, Close } from '@element-plus/icons-vue'
import ApiService from '../../services/ApiService.js'
import { useUserStore } from '../../store/user.js'
import Header from '../../components/Header.vue'
import AddressDialog from '../../components/AddressDialog.vue'
import ConfigList from './ConfigList.vue'

const router = useRouter()
const userStore = useUserStore()
const activeCategory = ref(1)
const compatibilityResult = ref({ success: true, message: '' })
const loading = ref(true)
const submitting = ref(false)
const error = ref('')

const categories = ref([])
const hardwares = ref([])
const selectedHardwares = ref({
  cpu: null,
  motherboard: null,
  graphicsCard: null,
  memory: null,
  hardDrive: null,
  powerSupply: null,
  case: null
})

const addressDialogVisible = ref(false)
const shippingAddress = ref({
  recipient: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detail_address: ''
})

// 数据加载
const fetchData = async () => {
  try {
    userStore.init()
    if (!userStore.isAuthenticated) {
      error.value = '请先登录后再查看硬件数据'
      router.push('/login')
      return
    }

    loading.value = true
    error.value = ''

    // 并行获取分类和硬件
    const [catData, hwData] = await Promise.all([
      ApiService.getCategories(),
      ApiService.getHardwares()
    ])

    categories.value = catData
    hardwares.value = hwData

    // 检查是否有复用的方案
    handleReusedPlan()
  } catch (err) {
    error.value = err.message || '数据加载失败'
    ElMessage.error(error.value)
  } finally {
    loading.value = false
  }
}

const handleReusedPlan = () => {
  const reused = localStorage.getItem('reusedPlanHardwares')
  if (reused) {
    try {
      selectedHardwares.value = { ...selectedHardwares.value, ...JSON.parse(reused) }
      localStorage.removeItem('reusedPlanHardwares')
      ElNotification({ title: '方案已复用', message: '已为您自动选择推荐硬件', type: 'success' })
    } catch (e) { console.error('复用解析失败', e) }
  }
}

// 核心计算属性
const totalPrice = computed(() => {
  return Object.values(selectedHardwares.value)
    .filter(Boolean)
    .reduce((sum, item) => sum + parseFloat(item.price), 0)
})

const filteredHardwares = computed(() => {
  return hardwares.value.filter(h => h.categoryId === activeCategory.value)
})

const allSelected = computed(() => {
  const required = ['cpu', 'motherboard', 'memory', 'hardDrive', 'powerSupply', 'case']
  return required.every(key => !!selectedHardwares.value[key])
})

// 交互逻辑
const switchCategory = (id) => activeCategory.value = id

const selectHardware = (hardware) => {
  const map = { 1: 'cpu', 2: 'motherboard', 3: 'graphicsCard', 4: 'memory', 5: 'hardDrive', 6: 'powerSupply', 7: 'case' }
  const key = map[hardware.categoryId]
  if (key) {
    selectedHardwares.value[key] = hardware
    checkCompatibility()
  }
}

const clearSelection = () => {
  ElMessageBox.confirm('确定要清空当前所有已选配置吗？', '提示', { type: 'warning' }).then(() => {
    selectedHardwares.value = { cpu: null, motherboard: null, graphicsCard: null, memory: null, hardDrive: null, powerSupply: null, case: null }
  }).catch(() => { })
}

const checkCompatibility = () => {
  const { cpu, motherboard } = selectedHardwares.value
  if (cpu && motherboard) {
    // 示例逻辑：简单品牌匹配
    if ((cpu.brand === 'Intel' && motherboard.brand === '微星') || (cpu.brand === 'AMD' && motherboard.brand === '华硕')) {
      compatibilityResult.value = { success: false, message: 'CPU与主板品牌存在潜在不兼容，建议选择同系品牌' }
      return
    }
  }
  compatibilityResult.value = { success: true, message: '' }
}

// 订单提交
const savePlan = () => {
  if (!allSelected.value) return
  addressDialogVisible.value = true
}

const handleAddressSubmit = async (address) => {
  submitting.value = true
  try {
    const { regionData } = await import('element-china-area-data')
    const getName = (code, type) => {
      if (!code) return ''
      if (type === 'province') return regionData.find(p => p.value === code)?.label || ''
      if (type === 'city') {
        for (const p of regionData) {
          const c = p.children?.find(city => city.value === code)
          if (c) return c.label
        }
      }
      if (type === 'district') {
        for (const p of regionData) {
          for (const c of p.children || []) {
            const d = c.children?.find(dist => dist.value === code)
            if (d) return d.label
          }
        }
      }
      return ''
    }

    // 1. 保存地址
    const addressData = {
      receiver_name: address.recipient,
      phone: address.phone,
      province: getName(address.province, 'province'),
      city: getName(address.city, 'city'),
      district: getName(address.district, 'district'),
      detail_address: address.detail_address,
      is_default: 0
    }
    const { address_id } = await ApiService.addAddress(addressData)

    // 2. 创建订单
    const orderData = {
      plan_id: null,
      total_price: totalPrice.value,
      address_id,
      hardware_ids: Object.values(selectedHardwares.value).filter(Boolean).map(h => h.id)
    }
    await ApiService.createOrder(orderData)

    ElNotification({ title: '下单成功', message: '您的装配订单已提交处理', type: 'success' })
    router.push('/user/orders')
  } catch (err) {
    ElMessage.error(err.message || '保存失败')
  } finally {
    submitting.value = false
    addressDialogVisible.value = false
  }
}

const handleAddressClose = () => addressDialogVisible.value = false

watch(selectedHardwares, () => checkCompatibility(), { deep: true })
onMounted(fetchData)
</script>

<style scoped>
/* 保持原有布局，增加一些细节平滑度 */
.assembly {
  min-height: 100vh;
  background-color: #f5f7fa;
  padding-bottom: 50px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 0;
  gap: 20px;
  color: #909399;
}

.assembly-content {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 30px;
  margin-top: 24px;
}

.hardware-selection,
.selected-config {
  background-color: #fff;
  border-radius: 12px;
  padding: 25px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
}

.category-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 25px;
  flex-wrap: wrap;
}

.tab {
  padding: 8px 18px;
  border: 1px solid #dcdfe6;
  border-radius: 20px;
  background: #fff;
  cursor: pointer;
  transition: 0.3s;
  font-size: 14px;
}

.tab.active {
  background: #f56c6c;
  color: #fff;
  border-color: #f56c6c;
}

.hardware-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.hardware-item {
  display: flex;
  gap: 15px;
  padding: 15px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.3s;
}

.hardware-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
  border-color: #f56c6c;
}

.hardware-image {
  width: 80px;
  height: 80px;
}

.hardware-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.hardware-price {
  color: #f56c6c;
  font-weight: bold;
  font-size: 18px;
}

.price-calculation {
  margin: 20px 0;
  padding: 15px;
  background: #fdf6f6;
  border-radius: 8px;
  text-align: center;
  border: 1px solid #fde2e2;
}

.price-calculation h3 {
  color: #f56c6c;
  margin: 0;
  font-size: 24px;
}

.compatibility-success {
  color: #67c23a;
  background: #f0f9eb;
  padding: 10px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.compatibility-error {
  color: #f56c6c;
  background: #fef0f0;
  padding: 10px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-buttons {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.btn-primary {
  flex: 1;
}

@media (max-width: 1024px) {
  .assembly-content {
    grid-template-columns: 1fr;
  }
}
</style>
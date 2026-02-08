<template>
  <div class="assembly">
    <!-- 页面标题 -->
    <Header title="装配选配" subtitle="根据您的需求，选择合适的硬件配置" />

    <div class="container">
      <!-- 错误提示 -->
      <div v-if="error" class="error-message">
        <div class="error-content">
          <i class="el-icon-error"></i>
          <span>{{ error }}</span>
          <button class="retry-btn" @click="onMounted">重试</button>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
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
              <p>该分类下暂无硬件数据</p>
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
          <div class="config-list">
            <div class="config-item" :class="{ selected: selectedHardwares.cpu }">
              <span class="config-label">CPU</span>
              <span class="config-value">{{ selectedHardwares.cpu ? selectedHardwares.cpu.brand + ' ' +
                selectedHardwares.cpu.model : '未选择' }}</span>
            </div>
            <div class="config-item" :class="{ selected: selectedHardwares.motherboard }">
              <span class="config-label">主板</span>
              <span class="config-value">{{ selectedHardwares.motherboard ? selectedHardwares.motherboard.brand + ' ' +
                selectedHardwares.motherboard.model : '未选择' }}</span>
            </div>
            <div class="config-item" :class="{ selected: selectedHardwares.graphicsCard }">
              <span class="config-label">显卡</span>
              <span class="config-value">{{ selectedHardwares.graphicsCard ? selectedHardwares.graphicsCard.brand + ' '
                + selectedHardwares.graphicsCard.model : '未选择' }}</span>
            </div>
            <div class="config-item" :class="{ selected: selectedHardwares.memory }">
              <span class="config-label">内存</span>
              <span class="config-value">{{ selectedHardwares.memory ? selectedHardwares.memory.brand + ' ' +
                selectedHardwares.memory.model : '未选择' }}</span>
            </div>
            <div class="config-item" :class="{ selected: selectedHardwares.hardDrive }">
              <span class="config-label">硬盘</span>
              <span class="config-value">{{ selectedHardwares.hardDrive ? selectedHardwares.hardDrive.brand + ' ' +
                selectedHardwares.hardDrive.model : '未选择' }}</span>
            </div>
            <div class="config-item" :class="{ selected: selectedHardwares.powerSupply }">
              <span class="config-label">电源</span>
              <span class="config-value">{{ selectedHardwares.powerSupply ? selectedHardwares.powerSupply.brand + ' ' +
                selectedHardwares.powerSupply.model : '未选择' }}</span>
            </div>
            <div class="config-item" :class="{ selected: selectedHardwares.case }">
              <span class="config-label">机箱</span>
              <span class="config-value">{{ selectedHardwares.case ? selectedHardwares.case.brand + ' ' +
                selectedHardwares.case.model : '未选择' }}</span>
            </div>
          </div>

          <!-- 价格计算 -->
          <div class="price-calculation">
            <h3>总价: ¥{{ totalPrice }}</h3>
          </div>

          <!-- 兼容性检查 -->
          <div class="compatibility-check">
            <h3>兼容性检查</h3>
            <div v-if="compatibilityResult.success" class="compatibility-success">
              <i class="el-icon-check"></i>
              <span>所有硬件兼容</span>
            </div>
            <div v-else class="compatibility-error">
              <i class="el-icon-close"></i>
              <span>{{ compatibilityResult.message }}</span>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="action-buttons">
            <button class="btn-secondary" @click="clearSelection">清空配置</button>
            <button class="btn-primary" @click="savePlan" :disabled="!allSelected">保存方案</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Header from '../components/Header.vue'

const router = useRouter()
const activeCategory = ref(1) // 默认选择CPU分类
const compatibilityResult = ref({ success: true, message: '' })
const loading = ref(true)
const error = ref('')

// 硬件分类数据（从API获取）
const categories = ref([])

// 硬件数据（从API获取）
const hardwares = ref([])

// 已选硬件
const selectedHardwares = ref({
  cpu: null,
  motherboard: null,
  graphicsCard: null,
  memory: null,
  hardDrive: null,
  powerSupply: null,
  case: null
})

// API基础URL
const API_BASE_URL = 'http://localhost:3001/api'

// 获取JWT token
const getToken = () => {
  return localStorage.getItem('userToken') || localStorage.getItem('adminToken') || localStorage.getItem('token')
}

// 从API获取硬件分类数据
const fetchCategories = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/categories`)
    if (!response.ok) {
      throw new Error('获取分类数据失败')
    }
    const data = await response.json()
    // 格式化分类数据以匹配前端期望的格式
    categories.value = data.map(item => ({
      id: item.category_id || item.id,
      name: item.category_name || item.name
    }))
  } catch (err) {
    console.error('获取分类数据失败:', err)
    error.value = '获取分类数据失败，请刷新页面重试'
  }
}

// 从API获取硬件数据
const fetchHardwares = async () => {
  try {
    // 直接使用公开接口获取硬件数据
    const response = await fetch(`${API_BASE_URL}/hardware`)
    if (!response.ok) {
      throw new Error('获取硬件数据失败')
    }
    const data = await response.json()
    hardwares.value = data.map(item => ({
      id: item.hardware_id || item.id,
      categoryId: item.category_id || item.categoryId,
      brand: item.brand,
      model: item.model,
      price: item.price,
      stock: item.stock || 0,
      parameters: item.parameters || '',
      imageUrl: 'https://via.placeholder.com/100'
    }))
  } catch (err) {
    console.error('获取硬件数据失败:', err)
    error.value = '获取硬件数据失败，请刷新页面重试'
  }
}

// 计算总价
const totalPrice = computed(() => {
  return Object.values(selectedHardwares.value)
    .filter(item => item !== null)
    .reduce((total, item) => total + parseFloat(item.price), 0)
})

// 过滤硬件列表
const filteredHardwares = computed(() => {
  return hardwares.value.filter(hardware => hardware.categoryId === activeCategory.value)
})

// 检查是否所有硬件都已选择
const allSelected = computed(() => {
  return Object.values(selectedHardwares.value).every(item => item !== null)
})

// 切换硬件分类
const switchCategory = (categoryId) => {
  activeCategory.value = categoryId
}

// 选择硬件
const selectHardware = (hardware) => {
  const categoryMap = {
    1: 'cpu',
    2: 'motherboard',
    3: 'graphicsCard',
    4: 'memory',
    5: 'hardDrive',
    6: 'powerSupply',
    7: 'case'
  }

  const categoryKey = categoryMap[hardware.categoryId]
  if (categoryKey) {
    selectedHardwares.value[categoryKey] = hardware
    checkCompatibility()
  }
}

// 清空配置
const clearSelection = () => {
  selectedHardwares.value = {
    cpu: null,
    motherboard: null,
    graphicsCard: null,
    memory: null,
    hardDrive: null,
    powerSupply: null,
    case: null
  }
  compatibilityResult.value = { success: true, message: '' }
}

// 检查兼容性
const checkCompatibility = () => {
  // 简单的兼容性检查逻辑
  const { cpu, motherboard } = selectedHardwares.value

  if (cpu && motherboard) {
    // 这里可以根据实际情况实现更复杂的兼容性检查
    // 简单模拟：Intel CPU 匹配 Intel 主板，AMD CPU 匹配 AMD 主板
    if ((cpu.brand === 'Intel' && motherboard.brand !== '华硕') || (cpu.brand === 'AMD' && motherboard.brand !== '微星')) {
      compatibilityResult.value = {
        success: false,
        message: 'CPU与主板不兼容，请选择匹配的主板'
      }
      return
    }
  }

  compatibilityResult.value = { success: true, message: '' }
}

// 保存方案
const savePlan = async () => {
  if (!allSelected.value) return

  const token = getToken()
  if (!token) {
    alert('请先登录后再保存方案')
    router.push('/login')
    return
  }

  try {
    const planData = {
      name: '自定义方案',
      description: '用户自定义硬件配置方案',
      total_price: totalPrice.value,
      hardware_ids: Object.values(selectedHardwares.value).map(item => item.id)
    }

    const response = await fetch(`${API_BASE_URL}/user/plans`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(planData)
    })

    if (!response.ok) {
      throw new Error('保存方案失败')
    }

    const data = await response.json()
    alert('方案保存成功！')
    router.push('/')
  } catch (err) {
    console.error('保存方案失败:', err)
    alert('保存方案失败，请稍后重试')
  }
}

// 监听已选硬件变化，自动检查兼容性
watch(selectedHardwares, () => {
  checkCompatibility()
}, { deep: true })

// 组件挂载时初始化数据
onMounted(async () => {
  try {
    loading.value = true
    await Promise.all([fetchCategories(), fetchHardwares()])
  } catch (err) {
    console.error('初始化数据失败:', err)
    error.value = '初始化数据失败，请刷新页面重试'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.assembly {
  min-height: 100vh;
  background-color: #f5f5f5;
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

.retry-btn {
  padding: 8px 16px;
  background-color: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.retry-btn:hover {
  background-color: #ff7875;
}

/* 加载状态 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 0;
  gap: 20px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f00;
  border-top: 4px solid transparent;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

.loading-container p {
  color: #666;
  font-size: 16px;
}

/* 无硬件数据提示 */
.no-hardware {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px;
  background-color: #f9f9f9;
  border: 1px dashed #ddd;
  border-radius: 8px;
}

.no-hardware p {
  color: #999;
  font-size: 16px;
  margin: 0;
}

.assembly-content {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 40px;
  margin-bottom: 60px;
}

/* 硬件选择区 */
.hardware-selection {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 30px;
}

.hardware-selection h2 {
  font-size: 24px;
  margin-bottom: 30px;
  color: #333;
}

/* 分类标签 */
.category-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.tab {
  padding: 10px 20px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: #f9f9f9;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab:hover {
  background-color: #f0f0f0;
}

.tab.active {
  background-color: #f00;
  color: #fff;
  border-color: #f00;
}

/* 硬件列表 */
.hardware-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.hardware-item {
  display: flex;
  gap: 20px;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.hardware-item:hover {
  border-color: #f00;
  box-shadow: 0 2px 10px rgba(255, 0, 0, 0.1);
}

.hardware-image {
  width: 100px;
  height: 100px;
  flex-shrink: 0;
}

.hardware-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.hardware-info {
  flex: 1;
}

.hardware-info h3 {
  font-size: 16px;
  margin-bottom: 10px;
  color: #333;
}

.hardware-params {
  font-size: 14px;
  color: #666;
  margin-bottom: 15px;
  line-height: 1.4;
}

.hardware-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.hardware-price {
  font-size: 18px;
  font-weight: bold;
  color: #f00;
}

.hardware-stock {
  font-size: 14px;
  color: #999;
}

/* 已选配置区 */
.selected-config {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 30px;
}

.selected-config h2 {
  font-size: 24px;
  margin-bottom: 30px;
  color: #333;
}

/* 配置列表 */
.config-list {
  margin-bottom: 30px;
}

.config-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #eee;
  transition: all 0.3s ease;
}

.config-item:last-child {
  border-bottom: none;
}

.config-item.selected {
  background-color: #f9f9f9;
  border-left: 4px solid #f00;
}

.config-label {
  font-weight: bold;
  color: #333;
}

.config-value {
  color: #666;
  text-align: right;
  flex: 1;
  margin-left: 20px;
}

/* 价格计算 */
.price-calculation {
  margin-bottom: 30px;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  text-align: center;
}

.price-calculation h3 {
  font-size: 24px;
  color: #f00;
  margin: 0;
}

/* 兼容性检查 */
.compatibility-check {
  margin-bottom: 30px;
}

.compatibility-check h3 {
  font-size: 18px;
  margin-bottom: 15px;
  color: #333;
}

.compatibility-success {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px;
  background-color: #f0f9eb;
  border: 1px solid #b7eb8f;
  border-radius: 4px;
  color: #52c41a;
}

.compatibility-error {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px;
  background-color: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 4px;
  color: #ff4d4f;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 15px;
}

.btn-secondary {
  flex: 1;
  padding: 12px;
  background-color: #f0f0f0;
  color: #333;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
}

.btn-primary {
  flex: 2;
  padding: 12px;
  background-color: #f00;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary:hover:not(:disabled) {
  background-color: #d00;
  transform: translateY(-2px);
}

.btn-primary:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .assembly-content {
    grid-template-columns: 1fr;
  }

  .hardware-list {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .hardware-list {
    grid-template-columns: 1fr;
  }

  .action-buttons {
    flex-direction: column;
  }

  .btn-primary,
  .btn-secondary {
    width: 100%;
  }

  .error-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .retry-btn {
    align-self: flex-end;
  }
}
</style>
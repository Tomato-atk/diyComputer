<template>
  <div class="assembly">
    <!-- 页面标题 -->
    <Header title="装配选配" subtitle="根据您的需求，选择合适的硬件配置" />

    <div class="container">
      <!-- 左侧硬件选择区 -->
      <div class="assembly-content">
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
            <div v-for="hardware in filteredHardwares" :key="hardware.id" class="hardware-item"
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

// 模拟硬件分类数据
const categories = ref([
  { id: 1, name: 'CPU' },
  { id: 2, name: '主板' },
  { id: 3, name: '显卡' },
  { id: 4, name: '内存' },
  { id: 5, name: '硬盘' },
  { id: 6, name: '电源' },
  { id: 7, name: '机箱' }
])

// 模拟硬件数据
const hardwares = ref([
  // CPU
  { id: 1, categoryId: 1, brand: 'Intel', model: 'i5-12400', parameters: '10核心12线程', price: 1299, stock: 50, imageUrl: 'https://via.placeholder.com/100' },
  { id: 2, categoryId: 1, brand: 'AMD', model: 'Ryzen 5 5600X', parameters: '6核心12线程', price: 1399, stock: 40, imageUrl: 'https://via.placeholder.com/100' },
  // 主板
  { id: 3, categoryId: 2, brand: '华硕', model: 'ROG Strix B660', parameters: '支持Intel 12代CPU', price: 1299, stock: 30, imageUrl: 'https://via.placeholder.com/100' },
  { id: 4, categoryId: 2, brand: '微星', model: 'MPG B550', parameters: '支持AMD Ryzen CPU', price: 999, stock: 25, imageUrl: 'https://via.placeholder.com/100' },
  // 显卡
  { id: 5, categoryId: 3, brand: 'NVIDIA', model: 'RTX 3060', parameters: '12GB GDDR6', price: 2499, stock: 20, imageUrl: 'https://via.placeholder.com/100' },
  { id: 6, categoryId: 3, brand: 'AMD', model: 'RX 6600 XT', parameters: '8GB GDDR6', price: 2199, stock: 15, imageUrl: 'https://via.placeholder.com/100' },
  // 内存
  { id: 7, categoryId: 4, brand: '金士顿', model: 'Fury Beast 16GB', parameters: 'DDR4 3600MHz', price: 399, stock: 60, imageUrl: 'https://via.placeholder.com/100' },
  { id: 8, categoryId: 4, brand: '芝奇', model: 'Trident Z RGB 16GB', parameters: 'DDR4 3600MHz', price: 499, stock: 45, imageUrl: 'https://via.placeholder.com/100' },
  // 硬盘
  { id: 9, categoryId: 5, brand: '三星', model: '970 EVO Plus 500GB', parameters: 'NVMe SSD', price: 499, stock: 55, imageUrl: 'https://via.placeholder.com/100' },
  { id: 10, categoryId: 5, brand: '西部数据', model: 'Black SN750 500GB', parameters: 'NVMe SSD', price: 449, stock: 50, imageUrl: 'https://via.placeholder.com/100' },
  // 电源
  { id: 11, categoryId: 6, brand: '长城', model: 'G7 650W', parameters: '金牌认证', price: 499, stock: 35, imageUrl: 'https://via.placeholder.com/100' },
  { id: 12, categoryId: 6, brand: '航嘉', model: 'WD650K 650W', parameters: '金牌认证', price: 449, stock: 30, imageUrl: 'https://via.placeholder.com/100' },
  // 机箱
  { id: 13, categoryId: 7, brand: 'NZXT', model: 'H510 Flow', parameters: '中塔机箱', price: 599, stock: 20, imageUrl: 'https://via.placeholder.com/100' },
  { id: 14, categoryId: 7, brand: '安钛克', model: 'P120 Flow', parameters: '中塔机箱', price: 399, stock: 25, imageUrl: 'https://via.placeholder.com/100' }
])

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

// 计算总价
const totalPrice = computed(() => {
  return Object.values(selectedHardwares.value)
    .filter(item => item !== null)
    .reduce((total, item) => total + item.price, 0)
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
  // 模拟兼容性检查
  const { cpu, motherboard } = selectedHardwares.value

  if (cpu && motherboard) {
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
const savePlan = () => {
  if (!allSelected.value) return

  // 模拟保存方案
  alert('方案保存成功！')
  router.push('/')
}

// 监听已选硬件变化，自动检查兼容性
watch(selectedHardwares, () => {
  checkCompatibility()
}, { deep: true })

// 组件挂载时初始化数据
onMounted(() => {
  // 这里可以添加从API获取数据的逻辑
})
</script>

<style scoped>
.assembly {
  min-height: 100vh;
  background-color: #f5f5f5;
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
}
</style>
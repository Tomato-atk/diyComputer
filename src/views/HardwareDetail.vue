<template>
  <div class="hardware-detail">
    <!-- 页面标题 -->
    <Header title="硬件详情" subtitle="查看硬件的详细信息和参数" />


    <div class="container">
      <!-- 硬件详情 -->
      <div class="detail-content">
        <!-- 硬件图片和基本信息 -->
        <div class="hardware-basic">
          <div class="hardware-image">
            <img :src="hardware?.imageUrl" :alt="hardware?.model">
          </div>
          <div class="hardware-info">
            <h2>{{ hardware?.brand }} {{ hardware?.model }}</h2>
            <div class="hardware-meta">
              <span class="meta-item">分类: {{ hardwareCategory?.name }}</span>
              <span class="meta-item">品牌: {{ hardware?.brand }}</span>
              <span class="meta-item">库存: {{ hardware?.stock }}</span>
            </div>
            <div class="hardware-price">
              ¥{{ hardware?.price }}
            </div>
            <button class="btn-primary" @click="addToCart">加入配置</button>
            <router-link to="/assembly" class="btn-secondary">返回选配</router-link>
          </div>
        </div>

        <!-- 硬件参数详情 -->
        <div class="hardware-specs">
          <h3>详细参数</h3>
          <div class="specs-table">
            <div class="spec-row">
              <span class="spec-label">型号</span>
              <span class="spec-value">{{ hardware?.model }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-label">品牌</span>
              <span class="spec-value">{{ hardware?.brand }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-label">价格</span>
              <span class="spec-value">¥{{ hardware?.price }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-label">库存</span>
              <span class="spec-value">{{ hardware?.stock }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-label">参数</span>
              <span class="spec-value">{{ hardware?.parameters }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-label">兼容规格</span>
              <span class="spec-value">{{ hardware?.compatible_specs || '暂无信息' }}</span>
            </div>
          </div>
        </div>

        <!-- 兼容硬件推荐 -->
        <div class="compatible-hardware">
          <h3>兼容硬件推荐</h3>
          <div class="compatible-list">
            <div 
              v-for="item in compatibleHardwares" 
              :key="item.id"
              class="compatible-item"
              @click="goToHardwareDetail(item.id)"
            >
              <div class="compatible-image">
                <img :src="item.imageUrl" :alt="item.model">
              </div>
              <div class="compatible-info">
                <h4>{{ item.brand }} {{ item.model }}</h4>
                <p class="compatible-params">{{ item.parameters }}</p>
                <span class="compatible-price">¥{{ item.price }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Header from '../components/Header.vue'

const route = useRoute()
const router = useRouter()

const hardwareId = ref(parseInt(route.params.id))
const hardware = ref(null)
const hardwareCategory = ref(null)
const compatibleHardwares = ref([])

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
  { id: 1, categoryId: 1, brand: 'Intel', model: 'i5-12400', parameters: '10核心12线程', price: 1299, stock: 50, imageUrl: 'https://via.placeholder.com/400' },
  { id: 2, categoryId: 1, brand: 'AMD', model: 'Ryzen 5 5600X', parameters: '6核心12线程', price: 1399, stock: 40, imageUrl: 'https://via.placeholder.com/400' },
  // 主板
  { id: 3, categoryId: 2, brand: '华硕', model: 'ROG Strix B660', parameters: '支持Intel 12代CPU', price: 1299, stock: 30, imageUrl: 'https://via.placeholder.com/400' },
  { id: 4, categoryId: 2, brand: '微星', model: 'MPG B550', parameters: '支持AMD Ryzen CPU', price: 999, stock: 25, imageUrl: 'https://via.placeholder.com/400' },
  // 显卡
  { id: 5, categoryId: 3, brand: 'NVIDIA', model: 'RTX 3060', parameters: '12GB GDDR6', price: 2499, stock: 20, imageUrl: 'https://via.placeholder.com/400' },
  { id: 6, categoryId: 3, brand: 'AMD', model: 'RX 6600 XT', parameters: '8GB GDDR6', price: 2199, stock: 15, imageUrl: 'https://via.placeholder.com/400' },
  // 内存
  { id: 7, categoryId: 4, brand: '金士顿', model: 'Fury Beast 16GB', parameters: 'DDR4 3600MHz', price: 399, stock: 60, imageUrl: 'https://via.placeholder.com/400' },
  { id: 8, categoryId: 4, brand: '芝奇', model: 'Trident Z RGB 16GB', parameters: 'DDR4 3600MHz', price: 499, stock: 45, imageUrl: 'https://via.placeholder.com/400' },
  // 硬盘
  { id: 9, categoryId: 5, brand: '三星', model: '970 EVO Plus 500GB', parameters: 'NVMe SSD', price: 499, stock: 55, imageUrl: 'https://via.placeholder.com/400' },
  { id: 10, categoryId: 5, brand: '西部数据', model: 'Black SN750 500GB', parameters: 'NVMe SSD', price: 449, stock: 50, imageUrl: 'https://via.placeholder.com/400' },
  // 电源
  { id: 11, categoryId: 6, brand: '长城', model: 'G7 650W', parameters: '金牌认证', price: 499, stock: 35, imageUrl: 'https://via.placeholder.com/400' },
  { id: 12, categoryId: 6, brand: '航嘉', model: 'WD650K 650W', parameters: '金牌认证', price: 449, stock: 30, imageUrl: 'https://via.placeholder.com/400' },
  // 机箱
  { id: 13, categoryId: 7, brand: 'NZXT', model: 'H510 Flow', parameters: '中塔机箱', price: 599, stock: 20, imageUrl: 'https://via.placeholder.com/400' },
  { id: 14, categoryId: 7, brand: '安钛克', model: 'P120 Flow', parameters: '中塔机箱', price: 399, stock: 25, imageUrl: 'https://via.placeholder.com/400' }
])

// 获取硬件详情
const getHardwareDetail = () => {
  hardware.value = hardwares.value.find(h => h.id === hardwareId.value)
  if (hardware.value) {
    hardwareCategory.value = categories.value.find(c => c.id === hardware.value.categoryId)
    getCompatibleHardwares()
  }
}

// 获取兼容硬件推荐
const getCompatibleHardwares = () => {
  // 模拟兼容硬件推荐
  // 根据当前硬件分类，推荐其他分类的兼容硬件
  const categoryId = hardware.value.categoryId
  let recommendedCategoryIds = []
  
  switch (categoryId) {
    case 1: // CPU
      recommendedCategoryIds = [2] // 推荐主板
      break
    case 2: // 主板
      recommendedCategoryIds = [1] // 推荐CPU
      break
    case 3: // 显卡
      recommendedCategoryIds = [6] // 推荐电源
      break
    case 4: // 内存
      recommendedCategoryIds = [2] // 推荐主板
      break
    case 5: // 硬盘
      recommendedCategoryIds = [2] // 推荐主板
      break
    case 6: // 电源
      recommendedCategoryIds = [3, 7] // 推荐显卡和机箱
      break
    case 7: // 机箱
      recommendedCategoryIds = [6] // 推荐电源
      break
    default:
      recommendedCategoryIds = []
  }
  
  let compatible = []
  recommendedCategoryIds.forEach(id => {
    const filtered = hardwares.value.filter(h => h.categoryId === id)
    compatible = [...compatible, ...filtered.slice(0, 3)] // 每个分类推荐3个
  })
  
  compatibleHardwares.value = compatible
}

// 加入配置 - 这里我们只是模拟加入配置，实际项目中可以使用localStorage或其他方式存储
const addToCart = () => {
  if (!hardware.value) return
  
  // 模拟加入配置
  alert('已加入配置！')
}

// 跳转到其他硬件详情
const goToHardwareDetail = (id) => {
  router.push(`/hardware/${id}`)
}

// 组件挂载时获取硬件详情
onMounted(() => {
  getHardwareDetail()
})
</script>

<style scoped>
.hardware-detail {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.page-header {
  background-color: #333;
  color: #fff;
  padding: 40px 0;
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 36px;
  margin-bottom: 10px;
}

.page-header p {
  font-size: 18px;
  opacity: 0.8;
}

.detail-content {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  padding: 40px;
  margin-bottom: 60px;
}

/* 硬件基本信息 */
.hardware-basic {
  display: flex;
  gap: 40px;
  margin-bottom: 40px;
  padding-bottom: 40px;
  border-bottom: 1px solid #eee;
}

.hardware-image {
  width: 400px;
  height: 400px;
  flex-shrink: 0;
}

.hardware-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.hardware-info {
  flex: 1;
}

.hardware-info h2 {
  font-size: 32px;
  margin-bottom: 20px;
  color: #333;
}

.hardware-meta {
  display: flex;
  gap: 30px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.meta-item {
  background-color: #f9f9f9;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  color: #666;
}

.hardware-price {
  font-size: 36px;
  font-weight: bold;
  color: #f00;
  margin-bottom: 30px;
}

.hardware-info .btn-primary,
.hardware-info .btn-secondary {
  display: inline-block;
  margin-right: 15px;
  margin-bottom: 10px;
}

/* 硬件参数详情 */
.hardware-specs {
  margin-bottom: 40px;
  padding-bottom: 40px;
  border-bottom: 1px solid #eee;
}

.hardware-specs h3 {
  font-size: 24px;
  margin-bottom: 20px;
  color: #333;
}

.specs-table {
  background-color: #f9f9f9;
  border-radius: 8px;
  overflow: hidden;
}

.spec-row {
  display: flex;
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
}

.spec-row:last-child {
  border-bottom: none;
}

.spec-label {
  width: 150px;
  font-weight: bold;
  color: #333;
  flex-shrink: 0;
}

.spec-value {
  flex: 1;
  color: #666;
}

/* 兼容硬件推荐 */
.compatible-hardware {
  margin-bottom: 20px;
}

.compatible-hardware h3 {
  font-size: 24px;
  margin-bottom: 20px;
  color: #333;
}

.compatible-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.compatible-item {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.compatible-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0,0,0,0.1);
}

.compatible-image {
  width: 100px;
  height: 100px;
  margin: 0 auto 15px;
}

.compatible-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.compatible-info {
  text-align: center;
}

.compatible-info h4 {
  font-size: 16px;
  margin-bottom: 10px;
  color: #333;
}

.compatible-params {
  font-size: 14px;
  color: #666;
  margin-bottom: 15px;
  line-height: 1.4;
}

.compatible-price {
  font-size: 18px;
  font-weight: bold;
  color: #f00;
}

/* 按钮样式 */
.btn-primary {
  display: inline-block;
  background-color: #f00;
  color: #fff;
  padding: 12px 24px;
  text-decoration: none;
  border-radius: 4px;
  font-size: 16px;
  transition: all 0.3s ease;
  border: none;
  cursor: pointer;
}

.btn-primary:hover {
  background-color: #d00;
  transform: translateY(-2px);
}

.btn-secondary {
  display: inline-block;
  background-color: #333;
  color: #fff;
  padding: 12px 24px;
  text-decoration: none;
  border-radius: 4px;
  font-size: 16px;
  transition: all 0.3s ease;
  border: none;
  cursor: pointer;
}

.btn-secondary:hover {
  background-color: #555;
  transform: translateY(-2px);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .hardware-basic {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .hardware-image {
    width: 300px;
    height: 300px;
  }
  
  .hardware-meta {
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .detail-content {
    padding: 20px;
  }
  
  .hardware-info h2 {
    font-size: 24px;
  }
  
  .hardware-price {
    font-size: 28px;
  }
  
  .spec-row {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .spec-label {
    width: 100%;
    margin-bottom: 5px;
  }
  
  .compatible-list {
    grid-template-columns: 1fr;
  }
}
</style>
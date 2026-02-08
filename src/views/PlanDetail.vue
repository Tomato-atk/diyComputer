<template>
  <div class="plan-detail">
    <!-- 页面标题 -->
    <Header title="方案详情" subtitle="查看装配方案的详细配置和硬件列表" />


    <div class="container">
      <!-- 方案详情 -->
      <div class="detail-content">
        <!-- 方案基本信息 -->
        <div class="plan-basic">
          <div class="plan-header">
            <h2>{{ plan?.name }}</h2>
            <div class="plan-tags">
              <span v-for="(tag, index) in plan?.tags" :key="index" class="tag">{{ tag }}</span>
            </div>
          </div>
          <p class="plan-description">{{ plan?.description }}</p>
          <div class="plan-meta">
            <span class="meta-item" v-if="plan?.isOfficial"><i class="el-icon-flag"></i> 官方方案</span>
            <span class="meta-item" v-if="plan?.isRecommended"><i class="el-icon-star"></i> 精选推荐</span>
          </div>
          <div class="plan-price">
            总价: ¥{{ plan?.totalPrice }}
          </div>
          <div class="plan-actions">
            <button class="btn-primary" @click="reusePlan">一键复用</button>
            <button class="btn-secondary" @click="sharePlan">分享方案</button>
            <button class="btn-secondary" @click="collectPlan">收藏方案</button>
            <router-link to="/assembly" class="btn-secondary">返回选配</router-link>
          </div>
        </div>

        <!-- 硬件列表 -->
        <div class="hardware-list">
          <h3>硬件配置</h3>
          <div class="hardware-items">
            <div 
              v-for="item in planHardwares" 
              :key="item.id"
              class="hardware-item"
              @click="goToHardwareDetail(item.id)"
            >
              <div class="hardware-image">
                <img :src="item.imageUrl" :alt="item.model">
              </div>
              <div class="hardware-info">
                <h4>{{ item.brand }} {{ item.model }}</h4>
                <p class="hardware-params">{{ item.parameters }}</p>
                <span class="hardware-price">¥{{ item.price }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 方案对比 -->
        <div class="plan-compare">
          <h3>方案对比</h3>
          <p>选择其他方案进行对比，帮助您做出更明智的选择</p>
          <div class="compare-list">
            <div 
              v-for="otherPlan in otherPlans" 
              :key="otherPlan.id"
              class="compare-item"
              @click="compareWithPlan(otherPlan.id)"
            >
              <h4>{{ otherPlan.name }}</h4>
              <p class="compare-description">{{ otherPlan.description }}</p>
              <span class="compare-price">¥{{ otherPlan.totalPrice }}</span>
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

const planId = ref(parseInt(route.params.id))
const plan = ref(null)
const planHardwares = ref([])
const otherPlans = ref([])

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

// 模拟方案数据
const plans = ref([
  {
    id: 1,
    name: '办公娱乐入门版',
    tags: ['办公', '娱乐', '入门'],
    description: '适合日常办公、网页浏览和轻度游戏',
    totalPrice: 3999,
    isOfficial: true,
    isRecommended: true,
    hardwareIds: [1, 3, 5, 7, 9, 11, 13]
  },
  {
    id: 2,
    name: '游戏性能版',
    tags: ['游戏', '性能', '主流'],
    description: '适合主流游戏和创意设计',
    totalPrice: 6999,
    isOfficial: true,
    isRecommended: true,
    hardwareIds: [2, 4, 6, 8, 10, 12, 14]
  },
  {
    id: 3,
    name: '发烧旗舰版',
    tags: ['发烧', '旗舰', '高性能'],
    description: '适合大型游戏和专业设计',
    totalPrice: 12999,
    isOfficial: true,
    isRecommended: true,
    hardwareIds: [2, 4, 6, 8, 10, 12, 14]
  }
])

// 获取方案详情
const getPlanDetail = () => {
  plan.value = plans.value.find(p => p.id === planId.value)
  if (plan.value) {
    getPlanHardwares()
    getOtherPlans()
  }
}

// 获取方案包含的硬件
const getPlanHardwares = () => {
  if (plan.value && plan.value.hardwareIds) {
    planHardwares.value = plan.value.hardwareIds.map(id => {
      return hardwares.value.find(h => h.id === id)
    }).filter(Boolean)
  }
}

// 获取其他方案（用于对比）
const getOtherPlans = () => {
  otherPlans.value = plans.value.filter(p => p.id !== planId.value).slice(0, 3)
}

// 一键复用方案
const reusePlan = () => {
  // 模拟复用功能
  alert('方案已成功复用！')
  router.push('/assembly')
}

// 分享方案
const sharePlan = () => {
  // 模拟分享功能
  alert('方案分享链接已复制到剪贴板！')
}

// 收藏方案
const collectPlan = () => {
  // 模拟收藏功能
  alert('方案已成功收藏！')
}

// 跳转到硬件详情
const goToHardwareDetail = (id) => {
  router.push(`/hardware/${id}`)
}

// 与其他方案对比
const compareWithPlan = (otherPlanId) => {
  // 模拟方案对比功能
  alert(`已添加方案 ${otherPlanId} 到对比列表！`)
}

// 组件挂载时获取方案详情
onMounted(() => {
  getPlanDetail()
})
</script>

<style scoped>
.plan-detail {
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

/* 方案基本信息 */
.plan-basic {
  margin-bottom: 40px;
  padding-bottom: 40px;
  border-bottom: 1px solid #eee;
}

.plan-header h2 {
  font-size: 32px;
  margin-bottom: 15px;
  color: #333;
}

.plan-tags {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.tag {
  background-color: #f0f0f0;
  padding: 6px 14px;
  border-radius: 16px;
  font-size: 14px;
  color: #666;
}

.plan-description {
  font-size: 16px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 20px;
}

.plan-meta {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 5px;
  background-color: #f9f9f9;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  color: #666;
}

.plan-price {
  font-size: 32px;
  font-weight: bold;
  color: #f00;
  margin-bottom: 30px;
}

.plan-actions {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

/* 硬件列表 */
.hardware-list {
  margin-bottom: 40px;
  padding-bottom: 40px;
  border-bottom: 1px solid #eee;
}

.hardware-list h3 {
  font-size: 24px;
  margin-bottom: 20px;
  color: #333;
}

.hardware-items {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.hardware-item {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  gap: 20px;
}

.hardware-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0,0,0,0.1);
}

.hardware-image {
  width: 80px;
  height: 80px;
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

.hardware-info h4 {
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

.hardware-price {
  font-size: 18px;
  font-weight: bold;
  color: #f00;
}

/* 方案对比 */
.plan-compare {
  margin-bottom: 20px;
}

.plan-compare h3 {
  font-size: 24px;
  margin-bottom: 20px;
  color: #333;
}

.plan-compare p {
  color: #666;
  margin-bottom: 20px;
}

.compare-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.compare-item {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.compare-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0,0,0,0.1);
}

.compare-item h4 {
  font-size: 16px;
  margin-bottom: 10px;
  color: #333;
}

.compare-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 15px;
  line-height: 1.4;
}

.compare-price {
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
  .hardware-items {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .detail-content {
    padding: 20px;
  }
  
  .plan-header h2 {
    font-size: 24px;
  }
  
  .plan-price {
    font-size: 28px;
  }
  
  .plan-actions {
    flex-direction: column;
  }
  
  .btn-primary,
  .btn-secondary {
    width: 100%;
    text-align: center;
  }
  
  .hardware-items {
    grid-template-columns: 1fr;
  }
  
  .hardware-item {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .compare-list {
    grid-template-columns: 1fr;
  }
}
</style>
<template>
  <div class="plan-detail">
    <!-- 页面标题 -->
    <Header />


    <div class="container">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="error-container">
        <div class="error-icon">!</div>
        <h3>加载失败</h3>
        <p>{{ error }}</p>
        <button class="btn-primary" @click="getPlanDetail">重试</button>
      </div>

      <!-- 方案详情 -->
      <div v-else-if="plan" class="detail-content">
        <!-- 方案基本信息 -->
        <div class="plan-basic">
          <div class="plan-header">
            <h2>{{ plan.name }}</h2>
            <div class="plan-tags">
              <span v-for="(tag, index) in plan.tags" :key="index" class="tag">{{ tag }}</span>
            </div>
          </div>
          <p class="plan-description">{{ plan.description }}</p>
          <div class="plan-meta">
            <span class="meta-item" v-if="plan.isOfficial"><i class="el-icon-flag"></i> 官方方案</span>
            <span class="meta-item" v-if="plan.isRecommended"><i class="el-icon-star"></i> 精选推荐</span>
          </div>
          <div class="plan-price">
            总价: ¥{{ plan.totalPrice }}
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
            <div v-for="item in planHardwares" :key="item.id" class="hardware-item"
              @click="goToHardwareDetail(item.id)">
              <div class="hardware-image">
                <img :src="item.imageUrl" :alt="item.model">
              </div>
              <div class="hardware-info">
                <h4>{{ item.brand }} {{ item.model }}</h4>
                <p class="hardware-params">{{ item.parameters }}</p>
                <span class="hardware-price">¥{{ item.price }}</span>
              </div>
            </div>
            <div v-if="planHardwares.length === 0" class="no-hardware">
              <p>暂无硬件配置信息</p>
            </div>
          </div>
        </div>

        <!-- 方案对比 -->
        <div class="plan-compare">
          <h3>方案对比</h3>
          <p>选择其他方案进行对比，帮助您做出更明智的选择</p>
          <div class="compare-list">
            <div v-for="otherPlan in otherPlans" :key="otherPlan.id" class="compare-item"
              @click="compareWithPlan(otherPlan.id)">
              <h4>{{ otherPlan.name }}</h4>
              <p class="compare-description">{{ otherPlan.description }}</p>
              <span class="compare-price">¥{{ otherPlan.totalPrice }}</span>
            </div>
            <div v-if="otherPlans.length === 0" class="no-compare">
              <p>暂无其他方案</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 方案不存在 -->
      <div v-else class="not-found-container">
        <div class="not-found-icon">?</div>
        <h3>方案不存在</h3>
        <p>未找到指定的方案信息</p>
        <router-link to="/assembly" class="btn-primary">返回选配</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../store/user.js'
import { API_BASE_URL } from '../services/ApiService.js'
import Header from '../components/Header.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 初始化用户状态
userStore.init()

const planId = ref(parseInt(route.params.id))
const plan = ref(null)
const planHardwares = ref([])
const otherPlans = ref([])
const loading = ref(true)
const error = ref(null)

// 获取方案详情
const getPlanDetail = async () => {
  loading.value = true
  error.value = null

  try {
    // 构建请求头，包含认证令牌
    const headers = {
      'Content-Type': 'application/json'
    }

    if (userStore.token) {
      headers.Authorization = `Bearer ${userStore.token}`
    }

    const response = await fetch(`${API_BASE_URL}/plans/${planId.value}`, {
      headers
    })
    if (!response.ok) {
      throw new Error('获取方案详情失败')
    }

    const data = await response.json()
    if (data.success) {
      plan.value = data.data
      getPlanHardwares()
      getOtherPlans()
    } else {
      throw new Error(data.message || '获取方案详情失败')
    }
  } catch (err) {
    error.value = err.message
    console.error('获取方案详情失败:', err)
  } finally {
    loading.value = false
  }
}

// 获取方案包含的硬件
const getPlanHardwares = async () => {
  if (!plan.value || !plan.value.hardwareIds) return

  try {
    // 构建请求头，包含认证令牌
    const headers = {
      'Content-Type': 'application/json'
    }

    if (userStore.token) {
      headers.Authorization = `Bearer ${userStore.token}`
    }

    const response = await fetch(`${API_BASE_URL}/plans/${planId.value}/hardware`, {
      headers
    })
    if (response.ok) {
      const data = await response.json()
      if (data.success) {
        planHardwares.value = data.data
      }
    } else {
      // 如果方案硬件API不存在，使用备用方案
      getPlanHardwaresFallback()
    }
  } catch (err) {
    console.error('获取方案硬件失败:', err)
    // 使用备用方案
    getPlanHardwaresFallback()
  }
}

// 备用方案：根据硬件ID获取硬件详情
const getPlanHardwaresFallback = async () => {
  if (!plan.value || !plan.value.hardwareIds) return

  try {
    // 构建请求头，包含认证令牌
    const headers = {
      'Content-Type': 'application/json'
    }

    if (userStore.token) {
      headers.Authorization = `Bearer ${userStore.token}`
    }

    const hardwarePromises = plan.value.hardwareIds.map(id =>
      fetch(`${API_BASE_URL}/hardware/${id}`, {
        headers
      }).then(res => res.json())
    )

    const results = await Promise.all(hardwarePromises)
    planHardwares.value = results
      .filter(result => result.success)
      .map(result => result.data)
  } catch (err) {
    console.error('获取方案硬件备用方案失败:', err)
  }
}

// 获取其他方案（用于对比）
const getOtherPlans = async () => {
  try {
    // 构建请求头，包含认证令牌
    const headers = {
      'Content-Type': 'application/json'
    }

    if (userStore.token) {
      headers.Authorization = `Bearer ${userStore.token}`
    }

    const response = await fetch(`${API_BASE_URL}/plans`, {
      headers
    })
    if (response.ok) {
      const data = await response.json()
      if (data.success) {
        otherPlans.value = data.data
          .filter(p => p.id !== planId.value)
          .slice(0, 3)
      }
    }
  } catch (err) {
    console.error('获取其他方案失败:', err)
  }
}

// 一键复用方案
const reusePlan = async () => {
  if (!plan.value) return

  try {
    // 获取方案硬件信息
    if (planHardwares.value.length === 0) {
      throw new Error('方案硬件信息未加载完成')
    }

    console.log('方案硬件信息:', planHardwares.value)

    // 按类别ID分类硬件
    const categoryIdMap = {
      1: 'cpu',
      2: 'motherboard',
      3: 'graphicsCard',
      4: 'memory',
      5: 'hardDrive',
      6: 'powerSupply',
      7: 'case'
    }

    // 按类别名称分类硬件
    const categoryNameMap = {
      'CPU': 'cpu',
      '主板': 'motherboard',
      '显卡': 'graphicsCard',
      '内存': 'memory',
      '硬盘': 'hardDrive',
      '电源': 'powerSupply',
      '机箱': 'case'
    }

    const selectedHardwares = {}

    // 遍历硬件列表，按类别存储
    planHardwares.value.forEach(hardware => {
      console.log('处理硬件:', hardware)

      let categoryKey = null
      let categoryId = hardware.categoryId || hardware.category_id

      // 优先根据categoryId判断类别
      if (categoryId && categoryIdMap[categoryId]) {
        categoryKey = categoryIdMap[categoryId]
        console.log('根据categoryId判断类别:', categoryId, categoryKey)
      } else {
        // 根据硬件品牌和型号判断类别
        const hardwareInfo = (hardware.brand || '') + ' ' + (hardware.model || '') + ' ' + (hardware.name || '') + ' ' + (hardware.description || '')

        for (const [categoryName, key] of Object.entries(categoryNameMap)) {
          if (hardwareInfo.includes(categoryName)) {
            categoryKey = key
            // 找到对应的categoryId
            for (const [id, name] of Object.entries(categoryIdMap)) {
              if (name === key) {
                categoryId = parseInt(id)
                break
              }
            }
            console.log('根据硬件信息判断类别:', categoryName, categoryKey, categoryId)
            break
          }
        }
      }

      // 如果找到了类别，存储硬件信息
      if (categoryKey) {
        // 确保硬件对象结构与Assembly.vue中期望的一致
        selectedHardwares[categoryKey] = {
          id: hardware.id || hardware.hardware_id,
          brand: hardware.brand,
          model: hardware.model,
          price: hardware.price,
          categoryId: categoryId,
          stock: hardware.stock || 0,
          parameters: hardware.parameters || '',
          imageUrl: hardware.imageUrl || hardware.image_url || 'https://via.placeholder.com/100'
        }
        console.log('存储硬件:', categoryKey, selectedHardwares[categoryKey])
      }
    })

    // 存储到localStorage
    localStorage.setItem('reusedPlanHardwares', JSON.stringify(selectedHardwares))
    console.log('方案硬件已存储到localStorage:', selectedHardwares)

    // 跳转到装配选配页面
    router.push('/assembly')
  } catch (err) {
    console.error('复用方案失败:', err)
    alert('复用方案失败，请稍后重试: ' + err.message)
  }
}

// 分享方案
const sharePlan = () => {
  try {
    // 模拟分享功能
    alert('方案分享链接已复制到剪贴板！')
  } catch (err) {
    console.error('分享方案失败:', err)
  }
}

// 收藏方案
const collectPlan = async () => {
  if (!plan.value) return

  try {
    // 这里可以实现真正的收藏逻辑
    alert('方案已成功收藏！')
  } catch (err) {
    console.error('收藏方案失败:', err)
    alert('收藏方案失败，请稍后重试')
  }
}

// 跳转到硬件详情
const goToHardwareDetail = (id) => {
  router.push(`/hardware/${id}`)
}

// 与其他方案对比
const compareWithPlan = (otherPlanId) => {
  try {
    // 模拟方案对比功能
    alert(`已添加方案 ${otherPlanId} 到对比列表！`)
  } catch (err) {
    console.error('添加方案对比失败:', err)
  }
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
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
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
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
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
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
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

/* 加载状态 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 500px;
  padding: 40px;
  text-align: center;
}

.loading-spinner {
  width: 60px;
  height: 60px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #409eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

/* 错误状态 */
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 500px;
  padding: 40px;
  text-align: center;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.error-icon {
  width: 80px;
  height: 80px;
  background-color: #f56c6c;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  font-weight: bold;
  margin-bottom: 20px;
}

.error-container h3 {
  font-size: 24px;
  margin-bottom: 10px;
  color: #333;
}

.error-container p {
  font-size: 16px;
  color: #666;
  margin-bottom: 30px;
}

/* 方案不存在 */
.not-found-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 500px;
  padding: 40px;
  text-align: center;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.not-found-icon {
  width: 80px;
  height: 80px;
  background-color: #909399;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  font-weight: bold;
  margin-bottom: 20px;
}

.not-found-container h3 {
  font-size: 24px;
  margin-bottom: 10px;
  color: #333;
}

.not-found-container p {
  font-size: 16px;
  color: #666;
  margin-bottom: 30px;
}

/* 无硬件配置 */
.no-hardware {
  grid-column: 1 / -1;
  text-align: center;
  padding: 60px 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  color: #999;
  font-size: 16px;
}

/* 无对比方案 */
.no-compare {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  color: #999;
  font-size: 16px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .hardware-items {
    grid-template-columns: repeat(2, 1fr);
  }

  .loading-container,
  .error-container,
  .not-found-container {
    min-height: 400px;
    padding: 30px;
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

  .loading-container,
  .error-container,
  .not-found-container {
    min-height: 300px;
    padding: 20px;
  }

  .error-icon,
  .not-found-icon {
    width: 60px;
    height: 60px;
    font-size: 36px;
  }

  .error-container h3,
  .not-found-container h3 {
    font-size: 20px;
  }
}
</style>
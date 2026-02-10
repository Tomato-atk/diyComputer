<template>
  <div class="hardware-detail">
    <!-- 页面标题 -->
    <Header title="硬件详情" subtitle="查看硬件的详细信息和参数" />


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
        <button class="btn-primary" @click="getHardwareDetail">重试</button>
      </div>

      <!-- 硬件详情 -->
      <div v-else-if="hardware" class="detail-content">
        <!-- 硬件图片和基本信息 -->
        <div class="hardware-basic">
          <div class="hardware-image">
            <img :src="hardware.imageUrl" :alt="hardware.model">
          </div>
          <div class="hardware-info">
            <h2>{{ hardware.brand }} {{ hardware.model }}</h2>
            <div class="hardware-meta">
              <span class="meta-item">分类: {{ hardwareCategory?.name }}</span>
              <span class="meta-item">品牌: {{ hardware.brand }}</span>
              <span class="meta-item">库存: {{ hardware.stock }}</span>
            </div>
            <div class="hardware-price">
              ¥{{ hardware.price }}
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
              <span class="spec-value">{{ hardware.model }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-label">品牌</span>
              <span class="spec-value">{{ hardware.brand }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-label">价格</span>
              <span class="spec-value">¥{{ hardware.price }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-label">库存</span>
              <span class="spec-value">{{ hardware.stock }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-label">参数</span>
              <span class="spec-value">{{ hardware.parameters }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-label">兼容规格</span>
              <span class="spec-value">{{ hardware.compatible_specs || '暂无信息' }}</span>
            </div>
          </div>
        </div>

        <!-- 兼容硬件推荐 -->
        <div class="compatible-hardware">
          <h3>兼容硬件推荐</h3>
          <div class="compatible-list">
            <div v-for="item in compatibleHardwares" :key="item.id" class="compatible-item"
              @click="goToHardwareDetail(item.id)">
              <div class="compatible-image">
                <img :src="item.imageUrl" :alt="item.model">
              </div>
              <div class="compatible-info">
                <h4>{{ item.brand }} {{ item.model }}</h4>
                <p class="compatible-params">{{ item.parameters }}</p>
                <span class="compatible-price">¥{{ item.price }}</span>
              </div>
            </div>
            <div v-if="compatibleHardwares.length === 0" class="no-compatible">
              <p>暂无兼容硬件推荐</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 硬件不存在 -->
      <div v-else class="not-found-container">
        <div class="not-found-icon">?</div>
        <h3>硬件不存在</h3>
        <p>未找到指定的硬件信息</p>
        <router-link to="/assembly" class="btn-primary">返回选配</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { API_BASE_URL } from '../services/ApiService.js'
import Header from '../components/Header.vue'

const route = useRoute()
const router = useRouter()

const hardwareId = ref(parseInt(route.params.id))
const hardware = ref(null)
const hardwareCategory = ref(null)
const compatibleHardwares = ref([])
const loading = ref(true)
const error = ref(null)

// 获取硬件详情
const getHardwareDetail = async () => {
  loading.value = true
  error.value = null

  try {
    const response = await fetch(`${API_BASE_URL}/hardware/${hardwareId.value}`)
    if (!response.ok) {
      throw new Error('获取硬件详情失败')
    }

    const data = await response.json()
    logging.log('获取硬件详情成功:', data)
    if (data.success) {
      hardware.value = data.data

      // 获取分类信息
      if (hardware.value.categoryId) {
        const categoryResponse = await fetch(`${API_BASE_URL}/categories/${hardware.value.categoryId}`)
        if (categoryResponse.ok) {
          const categoryData = await categoryResponse.json()
          if (categoryData.success) {
            hardwareCategory.value = categoryData.data
          }
        }
      }

      getCompatibleHardwares()
    } else {
      throw new Error(data.message || '获取硬件详情失败')
    }
  } catch (err) {
    error.value = err.message
    console.error('获取硬件详情失败:', err)
  } finally {
    loading.value = false
  }
}

// 获取兼容硬件推荐
const getCompatibleHardwares = async () => {
  if (!hardware.value || !hardware.value.categoryId) return

  try {
    const response = await fetch(`${API_BASE_URL}/hardware/compatible/${hardwareId.value}`)
    if (response.ok) {
      const data = await response.json()
      if (data.success) {
        compatibleHardwares.value = data.data
      }
    } else {
      // 如果兼容硬件API不存在，使用备用方案
      getCompatibleHardwaresFallback()
    }
  } catch (err) {
    console.error('获取兼容硬件失败:', err)
    // 使用备用方案
    getCompatibleHardwaresFallback()
  }
}

// 备用方案：获取其他分类的硬件作为兼容推荐
const getCompatibleHardwaresFallback = async () => {
  if (!hardware.value || !hardware.value.categoryId) return

  try {
    const response = await fetch(`${API_BASE_URL}/hardware`)
    if (response.ok) {
      const data = await response.json()
      if (data.success) {
        // 过滤掉当前分类的硬件，获取其他分类的硬件
        const otherHardwares = data.data.filter(h => h.categoryId !== hardware.value.categoryId)
        // 限制数量
        compatibleHardwares.value = otherHardwares.slice(0, 6)
      }
    }
  } catch (err) {
    console.error('获取备用兼容硬件失败:', err)
  }
}

// 加入配置
const addToCart = async () => {
  if (!hardware.value) return

  try {
    // 这里可以实现真正的加入配置逻辑
    // 例如调用API或存储到localStorage
    alert('已加入配置！')
  } catch (err) {
    console.error('加入配置失败:', err)
    alert('加入配置失败，请稍后重试')
  }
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
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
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
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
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
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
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

/* 硬件不存在 */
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

/* 无兼容硬件 */
.no-compatible {
  grid-column: 1 / -1;
  text-align: center;
  padding: 60px 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  color: #999;
  font-size: 16px;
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
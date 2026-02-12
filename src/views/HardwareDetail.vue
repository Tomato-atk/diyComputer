<template>
  <div class="hardware-detail">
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

      <!-- 硬件详情内容 -->
      <div v-else-if="hardware" class="hardware-content">
        <!-- 面包屑导航 -->
        <div class="breadcrumb">
          <router-link to="/">首页</router-link>
          <span>/</span>
          <router-link to="/assembly">装配选配</router-link>
          <span>/</span>
          <span class="current">{{ hardware.name }}</span>
        </div>

        <!-- 硬件基本信息 -->
        <div class="hardware-header">
          <div class="hardware-image">
            <img :src="hardware.image || '/default-hardware.jpg'" :alt="hardware.name">
          </div>
          <div class="hardware-info">
            <h1 class="hardware-name">{{ hardware.name }}</h1>
            <div class="hardware-price">¥{{ hardware.price }}</div>
            <div class="hardware-brand">品牌：{{ hardware.brand }}</div>
            <div class="hardware-category">类别：{{ getCategoryName(hardware.category) }}</div>
            <div class="hardware-stock" :class="{ 'out-of-stock': hardware.stock <= 0 }">
              库存：{{ hardware.stock > 0 ? `有货(${hardware.stock})` : '缺货' }}
            </div>
            <div class="hardware-actions">
              <button class="btn-primary" :disabled="hardware.stock <= 0" @click="addToAssembly">
                添加到装配
              </button>
              <button class="btn-secondary" @click="goBack">返回</button>
            </div>
          </div>
        </div>

        <!-- 规格参数 -->
        <div class="specifications">
          <h2 class="section-title">规格参数</h2>
          <div class="specs-grid">
            <div class="spec-item" v-for="(spec, key) in hardware.specifications" :key="key">
              <span class="spec-label">{{ key }}</span>
              <span class="spec-value">{{ spec }}</span>
            </div>
          </div>
        </div>

        <!-- 产品描述 -->
        <div class="description">
          <h2 class="section-title">产品描述</h2>
          <div class="description-content" v-html="hardware.description || '<p>暂无描述</p>'"></div>
        </div>

        <!-- 相关推荐 -->
        <div class="related-hardware">
          <h2 class="section-title">相关推荐</h2>
          <div class="related-grid">
            <div class="related-item" v-for="item in relatedHardware" :key="item.id">
              <router-link :to="`/hardware/${item.id}`" class="related-link">
                <div class="related-image">
                  <img :src="item.image || '/default-hardware.jpg'" :alt="item.name">
                </div>
                <div class="related-info">
                  <h3 class="related-name">{{ item.name }}</h3>
                  <div class="related-price">¥{{ item.price }}</div>
                </div>
              </router-link>
            </div>
            <div v-if="relatedHardware.length === 0" class="no-related">
              暂无相关推荐
            </div>
          </div>
        </div>
      </div>

      <!-- 未找到硬件 -->
      <div v-else class="not-found">
        <i class="el-icon-warning-outline"></i>
        <h2>硬件不存在</h2>
        <p>抱歉，您查找的硬件不存在或已被删除</p>
        <router-link to="/assembly" class="btn-primary">返回装配选配</router-link>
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
const hardware = ref(null)
const relatedHardware = ref([])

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

// 获取硬件详情
const fetchHardwareDetail = async () => {
  try {
    const { id } = route.params
    loading.value = true
    error.value = ''

    // 调用API获取硬件详情
    const response = await ApiService.getHardwareDetail(id)
    hardware.value = response.data

    // 获取相关推荐
    await fetchRelatedHardware(hardware.value.category)
  } catch (err) {
    error.value = err.message || '获取硬件详情失败'
    console.error('获取硬件详情失败:', err)
  } finally {
    loading.value = false
  }
}

// 获取相关推荐
const fetchRelatedHardware = async (category) => {
  try {
    const response = await ApiService.getHardwareList({ category, limit: 4 })
    relatedHardware.value = response.data.filter(item => item.id !== route.params.id)
  } catch (err) {
    console.error('获取相关推荐失败:', err)
  }
}

// 添加到装配
const addToAssembly = () => {
  if (hardware.value) {
    // 跳转到装配页面并传递硬件信息
    router.push({
      path: '/assembly',
      query: { addHardware: hardware.value.id }
    })
  }
}

// 返回上一页
const goBack = () => {
  router.back()
}

// 页面加载时获取硬件详情
onMounted(() => {
  fetchHardwareDetail()
})
</script>

<style scoped>
.hardware-detail {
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

/* 硬件内容 */
.hardware-content {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 40px;
}

/* 硬件头部信息 */
.hardware-header {
  display: flex;
  gap: 40px;
  margin-bottom: 40px;
  padding-bottom: 40px;
  border-bottom: 1px solid #eee;
}

.hardware-image {
  flex: 0 0 400px;
}

.hardware-image img {
  width: 100%;
  height: auto;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.hardware-info {
  flex: 1;
}

.hardware-name {
  font-size: 28px;
  color: #333;
  margin-bottom: 20px;
  line-height: 1.3;
}

.hardware-price {
  font-size: 32px;
  color: #f00;
  font-weight: bold;
  margin-bottom: 20px;
}

.hardware-brand,
.hardware-category,
.hardware-stock {
  font-size: 16px;
  color: #666;
  margin-bottom: 10px;
}

.hardware-stock.out-of-stock {
  color: #ff4d4f;
}

.hardware-actions {
  display: flex;
  gap: 20px;
  margin-top: 40px;
}

.btn-primary {
  padding: 12px 30px;
  background-color: #f00;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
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

.btn-secondary {
  padding: 12px 30px;
  background-color: #f0f0f0;
  color: #333;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
  border-color: #ccc;
}

/* 章节标题 */
.section-title {
  font-size: 24px;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #f00;
}

/* 规格参数 */
.specifications {
  margin-bottom: 40px;
}

.specs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.spec-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}

.spec-label {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.spec-value {
  font-size: 14px;
  color: #333;
}

/* 产品描述 */
.description {
  margin-bottom: 40px;
}

.description-content {
  font-size: 16px;
  line-height: 1.6;
  color: #333;
}

.description-content p {
  margin-bottom: 15px;
}

/* 相关推荐 */
.related-hardware {
  margin-bottom: 20px;
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.related-item {
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.related-item:hover {
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  transform: translateY(-5px);
}

.related-link {
  display: block;
  text-decoration: none;
}

.related-image {
  height: 150px;
  overflow: hidden;
}

.related-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.related-item:hover .related-image img {
  transform: scale(1.05);
}

.related-info {
  padding: 15px;
}

.related-name {
  font-size: 14px;
  color: #333;
  margin-bottom: 10px;
  line-height: 1.3;
  height: 40px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.related-price {
  font-size: 16px;
  color: #f00;
  font-weight: bold;
}

.no-related {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px;
  color: #999;
  font-size: 16px;
}

/* 未找到 */
.not-found {
  text-align: center;
  padding: 80px 0;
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

  .hardware-header {
    gap: 30px;
  }

  .hardware-image {
    flex: 0 0 300px;
  }
}

@media (max-width: 768px) {
  .container {
    padding: 15px;
  }

  .hardware-content {
    padding: 20px;
  }

  .hardware-header {
    flex-direction: column;
    gap: 20px;
  }

  .hardware-image {
    flex: 0 0 auto;
  }

  .hardware-image img {
    width: 100%;
  }

  .hardware-name {
    font-size: 24px;
  }

  .hardware-price {
    font-size: 28px;
  }

  .hardware-actions {
    flex-direction: column;
  }

  .specs-grid {
    grid-template-columns: 1fr;
  }

  .related-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .related-grid {
    grid-template-columns: 1fr;
  }

  .hardware-actions {
    gap: 10px;
  }

  .btn-primary,
  .btn-secondary {
    width: 100%;
    text-align: center;
  }
}
</style>
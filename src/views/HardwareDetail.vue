<template>
  <div class="hardware-detail-page">
    <Header />

    <div class="container" v-loading="loading">
      <!-- 面包屑导航 -->
      <el-breadcrumb separator="/" class="breadcrumb-nav">
        <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item :to="{ path: '/assembly' }">装配选配</el-breadcrumb-item>
        <el-breadcrumb-item v-if="hardware">{{ hardware.brand }} {{ hardware.model }}</el-breadcrumb-item>
      </el-breadcrumb>

      <div v-if="hardware" class="detail-wrapper">
        <!-- 头部主信息区 -->
        <div class="main-info">
          <div class="image-section">
            <el-image :src="hardware.imageUrl" fit="contain" class="main-img" :preview-src-list="[hardware.imageUrl]">
              <template #error>
                <div class="image-slot"><el-icon :size="40">
                    <Picture />
                  </el-icon></div>
              </template>
            </el-image>
          </div>

          <div class="info-section">
            <div class="info-header">
              <el-tag size="small" type="danger" effect="dark" class="category-tag">
                {{ categoryName }}
              </el-tag>
              <h1 class="title">{{ hardware.brand }} {{ hardware.model }}</h1>
            </div>

            <div class="price-box">
              <span class="currency">¥</span>
              <span class="amount">{{ hardware.price }}</span>
            </div>

            <el-descriptions :column="1" class="mini-specs">
              <el-descriptions-item label="品牌">{{ hardware.brand }}</el-descriptions-item>
              <el-descriptions-item label="当前状态">
                <el-tag :type="hardware.status === 'online' ? 'success' : 'info'" size="small">
                  {{ hardware.status === 'online' ? '现货销售中' : '已下架' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="库存情况">
                <span :class="['stock-status', { 'empty': hardware.stock <= 0 }]">
                  {{ hardware.stock > 0 ? `有货 (${hardware.stock})` : '暂时缺货' }}
                </span>
              </el-descriptions-item>
            </el-descriptions>

            <div class="actions">
              <el-button type="danger" size="large" class="buy-btn"
                :disabled="hardware.stock <= 0 || hardware.status !== 'online'" @click="addToAssembly">
                <el-icon>
                  <ShoppingCart />
                </el-icon>添加到装配清单
              </el-button>
              <el-button size="large" @click="goBack">返回列表</el-button>
              <el-button size="large" circle @click="toggleFavorite">
                <el-icon>
                  <Star />
                </el-icon>
              </el-button>
            </div>
          </div>
        </div>

        <!-- 详细规格与描述 -->
        <div class="detail-tabs">
          <el-tabs type="border-card">
            <el-tab-pane label="规格参数">
              <el-descriptions :column="2" border>
                <el-descriptions-item v-for="(val, key) in parsedParameters" :key="key" :label="key">
                  {{ val }}
                </el-descriptions-item>
              </el-descriptions>
              <div v-if="!parsedParameters" class="no-data">暂无详细规格数据</div>
            </el-tab-pane>

            <el-tab-pane label="产品介绍">
              <div class="description-text" v-html="hardware.description || '<p>暂无详细介绍信息</p>'"></div>
            </el-tab-pane>
          </el-tabs>
        </div>

        <!-- 相关推荐 -->
        <div class="related-section">
          <h3 class="section-title">相关推荐</h3>
          <div class="related-grid" v-if="relatedHardware.length">
            <el-card v-for="item in relatedHardware" :key="item.id" class="related-card" shadow="hover"
              @click="router.push(`/hardware/${item.id}`)">
              <el-image :src="item.imageUrl" fit="contain" class="related-img" />
              <div class="related-info">
                <p class="name">{{ item.brand }} {{ item.model }}</p>
                <p class="price">¥{{ item.price }}</p>
              </div>
            </el-card>
          </div>
          <el-empty v-else description="暂无相关推荐硬件" :image-size="100" />
        </div>
      </div>

      <!-- 404 状态 -->
      <el-result v-else-if="!loading && !hardware" icon="warning" title="硬件不存在" sub-title="该硬件可能已下架或被移除">
        <template #extra>
          <el-button type="primary" @click="router.push('/assembly')">返回装配中心</el-button>
        </template>
      </el-result>
    </div>

    <Footer />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Picture, ShoppingCart, Star, UserFilled } from '@element-plus/icons-vue'
import Header from '../components/Header.vue'
import Footer from '../components/Footer.vue'
import ApiService from '../services/ApiService.js'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const hardware = ref(null)
const relatedHardware = ref([])
const categories = ref([])

// 计算规格参数 (处理字符串或对象)
const parsedParameters = computed(() => {
  if (!hardware.value?.parameters) return null
  if (typeof hardware.value.parameters === 'object') return hardware.value.parameters
  try {
    return JSON.parse(hardware.value.parameters)
  } catch (e) {
    // 如果不是 JSON，尝试按行分割显示
    return { '主要参数': hardware.value.parameters }
  }
})

// 分类名称获取
const categoryName = computed(() => {
  if (!hardware.value || !categories.value.length) return '未知分类'
  const cat = categories.value.find(c => c.id === hardware.value.categoryId)
  return cat ? cat.name : '其他'
})

// 初始化获取数据
const initData = async () => {
  const { id } = route.params
  if (!id) return

  loading.value = true
  try {
    // 1. 并行获取详情和分类列表
    const [detail, cats] = await Promise.all([
      ApiService.getHardwareById(id),
      ApiService.getCategories()
    ])

    hardware.value = detail
    categories.value = cats

    // 2. 获取推荐 (同分类下的其他硬件)
    const list = await ApiService.getHardwares()
    relatedHardware.value = list
      .filter(item => item.categoryId === detail.categoryId && item.id !== detail.id)
      .slice(0, 4)

  } catch (err) {
    ElMessage.error(err.message || '获取详情失败')
  } finally {
    loading.value = false
  }
}

const addToAssembly = () => {
  router.push({
    path: '/assembly',
    query: { addHardware: hardware.value.id }
  })
}

const toggleFavorite = async () => {
  try {
    await ApiService.addFavorite(hardware.value.id)
    ElMessage.success('收藏成功')
  } catch (err) {
    ElMessage.error(err.message)
  }
}

const goBack = () => router.back()

// 监听路由变化 (例如点击相关推荐切换详情)
watch(() => route.params.id, () => initData())

onMounted(initData)
</script>

<style scoped>
.hardware-detail-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.breadcrumb-nav {
  margin-bottom: 24px;
}

/* 主内容布局 */
.detail-wrapper {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.main-info {
  display: flex;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.image-section {
  flex: 0 0 480px;
  padding: 40px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  border-right: 1px solid #f0f0f0;
}

.main-img {
  width: 100%;
  height: 400px;
}

.image-slot {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  background: #f5f7fa;
  color: #909399;
}

.info-section {
  flex: 1;
  padding: 40px;
}

.info-header {
  margin-bottom: 24px;
}

.category-tag {
  margin-bottom: 12px;
}

.title {
  font-size: 28px;
  color: #303133;
  margin: 0;
  line-height: 1.4;
}

.price-box {
  margin-bottom: 32px;
  color: #f56c6c;
}

.currency {
  font-size: 20px;
  font-weight: bold;
}

.amount {
  font-size: 36px;
  font-weight: 800;
  margin-left: 4px;
}

.mini-specs {
  margin-bottom: 40px;
}

.stock-status {
  font-weight: bold;
  color: #67c23a;
}

.stock-status.empty {
  color: #f56c6c;
}

.actions {
  display: flex;
  gap: 16px;
}

.buy-btn {
  flex: 1;
  font-weight: bold;
}

/* 详情选项卡 */
.description-text {
  padding: 20px;
  line-height: 1.8;
  color: #606266;
}

.no-data {
  text-align: center;
  padding: 40px;
  color: #909399;
}

/* 相关推荐 */
.related-section {
  margin-top: 16px;
}

.section-title {
  font-size: 20px;
  margin-bottom: 20px;
  padding-left: 12px;
  border-left: 4px solid #f56c6c;
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.related-card {
  cursor: pointer;
  transition: all 0.3s;
}

.related-card:hover {
  transform: translateY(-5px);
}

.related-img {
  width: 100%;
  height: 150px;
}

.related-info {
  padding-top: 12px;
}

.related-info .name {
  font-size: 14px;
  margin: 0 0 8px;
  height: 40px;
  overflow: hidden;
  color: #303133;
}

.related-info .price {
  font-size: 16px;
  color: #f56c6c;
  font-weight: bold;
  margin: 0;
}

/* 响应式适配 */
@media (max-width: 992px) {
  .main-info {
    flex-direction: column;
  }

  .image-section {
    flex: 0 0 auto;
    width: 100%;
    padding: 20px;
  }

  .related-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
<template>
  <div class="plan-detail-page">
    <Header />

    <div class="container" v-loading="loading">
      <!-- 面包屑导航 -->
      <el-breadcrumb separator="/" class="breadcrumb-nav">
        <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item :to="{ path: '/plans' }">方案列表</el-breadcrumb-item>
        <el-breadcrumb-item v-if="plan">{{ plan.name }}</el-breadcrumb-item>
      </el-breadcrumb>

      <!-- 方案详情内容 -->
      <template v-if="plan">
        <div class="detail-wrapper">
          <!-- 1. 方案头部卡片 -->
          <el-card class="plan-header-card" shadow="never">
            <div class="plan-main-info">
              <div class="title-row">
                <h2>{{ plan.name }}</h2>
                <div class="tags">
                  <el-tag v-if="plan.isOfficial" type="danger" effect="dark" size="small">官方出品</el-tag>
                  <el-tag v-if="plan.isRecommended" type="warning" effect="dark" size="small">精品推荐</el-tag>
                  <el-tag v-for="tag in (plan.tags || [])" :key="tag" size="small">{{ tag }}</el-tag>
                </div>
              </div>
              <p class="description">{{ plan.description }}</p>

              <div class="price-action-row">
                <div class="price-box">
                  <span class="label">预估总价：</span>
                  <span class="currency">¥</span>
                  <span class="amount">{{ plan.totalPrice }}</span>
                </div>
                <div class="actions">
                  <el-button type="danger" size="large" @click="reusePlan">一键复用方案</el-button>
                  <el-button size="large" :icon="Star" @click="collectPlan">收藏</el-button>
                  <el-button size="large" :icon="Share" @click="sharePlan">分享</el-button>
                </div>
              </div>
            </div>
          </el-card>

          <div class="content-grid">
            <!-- 2. 硬件清单 (左侧) -->
            <div class="hardware-section">
              <el-card header="详细硬件配置" shadow="never">
                <div v-if="planHardwares.length" class="hardware-list">
                  <div v-for="item in planHardwares" :key="item.id" class="hardware-item"
                    @click="goToHardwareDetail(item.id)">
                    <el-image :src="item.imageUrl" fit="contain" class="hw-img" />
                    <div class="hw-info">
                      <h4>{{ item.brand }} {{ item.model }}</h4>
                      <p class="hw-params">{{ item.parameters }}</p>
                      <span class="hw-price">¥{{ item.price }}</span>
                    </div>
                    <el-icon class="arrow-icon">
                      <ArrowRight />
                    </el-icon>
                  </div>
                </div>
                <el-empty v-else description="暂无硬件配置信息" />
              </el-card>
            </div>

            <!-- 3. 对比与侧边栏 (右侧) -->
            <div class="side-section">
              <el-card header="方案对比" shadow="never">
                <div v-if="otherPlans.length" class="compare-list">
                  <div v-for="other in otherPlans" :key="other.id" class="compare-item"
                    @click="router.push(`/plan/${other.id}`)">
                    <div class="other-title">{{ other.name }}</div>
                    <div class="other-price">¥{{ other.totalPrice }}</div>
                  </div>
                </div>
                <el-empty v-else :image-size="60" description="暂无其他方案" />
              </el-card>

              <el-card class="tip-card" shadow="never">
                <template #header>
                  <div class="tip-header"><el-icon>
                      <InfoFilled />
                    </el-icon> 温馨提示</div>
                </template>
                <p>以上价格为硬件预估价格，实际装配时由于库存和促销活动可能会有小幅波动。</p>
              </el-card>
            </div>
          </div>
        </div>
      </template>

      <!-- 方案不存在或加载失败 -->
      <el-result v-else-if="!loading" icon="error" title="加载失败" :sub-title="error || '未能找到指定的方案信息'">
        <template #extra>
          <el-button type="primary" @click="getPlanDetail">重试</el-button>
          <el-button @click="router.push('/assembly')">返回选配</el-button>
        </template>
      </el-result>
    </div>

    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElNotification } from 'element-plus'
import { Star, Share, ArrowRight, InfoFilled } from '@element-plus/icons-vue'
import ApiService from '../services/ApiService.js'
import Header from '../components/Header.vue'
import Footer from '../components/Footer.vue'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const error = ref(null)
const plan = ref(null)
const planHardwares = ref([])
const otherPlans = ref([])

// 获取方案详情及其硬件详情
const getPlanDetail = async () => {
  const id = route.params.id
  if (!id) return

  loading.value = true
  error.value = null
  try {
    // 1. 获取方案基础信息 (包含 hardwareIds)
    const data = await ApiService.getPlanById(id)
    plan.value = data

    // 2. 并行获取所有硬件详情
    if (data.hardwareIds && data.hardwareIds.length > 0) {
      const hwPromises = data.hardwareIds.map(hid => ApiService.getHardwareById(hid))
      planHardwares.value = await Promise.all(hwPromises)
    }

    // 3. 获取其他方案用于对比
    const allPlans = await ApiService.getPlans()
    otherPlans.value = allPlans
      .filter(p => p.id !== parseInt(id))
      .slice(0, 3)

  } catch (err) {
    error.value = err.message
    ElMessage.error(error.value)
  } finally {
    loading.value = false
  }
}

// 一键复用方案
const reusePlan = () => {
  if (!planHardwares.value.length) return

  const categoryIdMap = {
    1: 'cpu',
    2: 'motherboard',
    3: 'graphicsCard',
    4: 'memory',
    5: 'hardDrive',
    6: 'powerSupply',
    7: 'case'
  }

  const selectedHardwares = {}

  planHardwares.value.forEach(hw => {
    const key = categoryIdMap[hw.categoryId]
    if (key) {
      selectedHardwares[key] = { ...hw }
    }
  })

  // 存储到 localStorage 供 Assembly 页面使用
  localStorage.setItem('reusedPlanHardwares', JSON.stringify(selectedHardwares))

  ElNotification({
    title: '复用成功',
    message: '已将该方案硬件载入装配清单',
    type: 'success'
  })

  router.push('/assembly')
}

const sharePlan = () => {
  ElMessage.success('分享链接已复制到剪贴板')
}

const collectPlan = () => {
  ElMessage.success('方案收藏成功')
}

const goToHardwareDetail = (id) => {
  router.push(`/hardware/${id}`)
}

// 监听 ID 变化（如点击对比方案）
watch(() => route.params.id, () => getPlanDetail())

onMounted(getPlanDetail)
</script>

<style scoped>
.plan-detail-page {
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

.detail-wrapper {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 头部卡片 */
.plan-header-card {
  border: none;
  border-radius: 12px;
}

.title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.title-row h2 {
  margin: 0;
  font-size: 28px;
  color: #303133;
}

.tags {
  display: flex;
  gap: 8px;
}

.description {
  color: #606266;
  font-size: 16px;
  line-height: 1.6;
  margin: 0 0 30px;
}

.price-action-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.price-box {
  color: #f56c6c;
}

.price-box .label {
  font-size: 14px;
  color: #909399;
}

.price-box .currency {
  font-size: 20px;
  font-weight: bold;
}

.price-box .amount {
  font-size: 32px;
  font-weight: 800;
}

.actions {
  display: flex;
  gap: 12px;
}

/* 内容网格 */
.content-grid {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 24px;
}

.hardware-item {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid transparent;
}

.hardware-item:hover {
  background-color: #f5f7fa;
  border-color: #e4e7ed;
}

.hw-img {
  width: 80px;
  height: 80px;
  flex-shrink: 0;
}

.hw-info {
  flex: 1;
}

.hw-info h4 {
  margin: 0 0 8px;
  font-size: 16px;
  color: #303133;
}

.hw-params {
  font-size: 13px;
  color: #909399;
  margin: 0 0 8px;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.hw-price {
  font-weight: bold;
  color: #f56c6c;
}

.arrow-icon {
  color: #c0c4cc;
}

/* 侧边栏 */
.side-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.compare-item {
  padding: 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.3s;
}

.compare-item:hover {
  background-color: #f5f7fa;
}

.other-title {
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.other-price {
  font-size: 14px;
  color: #f56c6c;
  font-weight: bold;
}

.tip-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: bold;
  color: #e6a23c;
}

.tip-card p {
  margin: 0;
  font-size: 13px;
  color: #909399;
  line-height: 1.6;
}

@media (max-width: 992px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
}
</style>
<template>
  <div class="home">
    <Header />

    <!-- 轮播图区域 -->
    <Carousel :items="carouselItems" />

    <!-- 硬件分类：采用更专业的卡片网格 -->
    <section id="hardware" class="section-container" v-loading="loading">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">硬件品类</h2>
          <p class="section-subtitle">精选全球优质硬件，为您提供最稳定的装机基石</p>
        </div>

        <div class="category-grid">
          <el-card
            v-for="category in categories"
            :key="category.id"
            class="category-card"
            shadow="hover"
            @click="goToCategory(category.id)"
          >
            <div class="category-icon-wrapper">
              <el-image
                :src="category.imageUrl || getCategoryImage(category.name)"
                fit="contain"
                class="category-img"
              />
            </div>
            <h3>{{ category.name }}</h3>
            <p>{{ category.description }}</p>
          </el-card>
        </div>
      </div>
    </section>

    <!-- 方案推荐：专业感十足的横向列表 -->
    <section id="plans" class="section-container bg-light">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">官方推荐方案</h2>
          <p class="section-subtitle">由装机专家精心搭配，平衡性能与预算的最优选</p>
        </div>

        <div class="plans-grid">
          <el-card
            v-for="plan in recommendedPlans"
            :key="plan.id"
            class="plan-card"
            :body-style="{ padding: '0px' }"
            shadow="hover"
          >
            <div class="plan-content">
              <div class="plan-info">
                <div class="plan-title-row">
                  <h3>{{ plan.name }}</h3>
                  <el-tag v-if="plan.isRecommended" type="danger" size="small" effect="dark">推荐</el-tag>
                </div>
                <p class="plan-desc">{{ plan.description }}</p>
                <div class="plan-tags">
                  <el-tag v-for="tag in (plan.tags || ['高性能', '稳定性'])" :key="tag" size="small" class="tag-item">
                    {{ tag }}
                  </el-tag>
                </div>
              </div>
              <div class="plan-footer">
                <div class="price-box">
                  <span class="currency">¥</span>
                  <span class="amount">{{ plan.totalPrice }}</span>
                </div>
                <el-button type="danger" plain @click="goToPlanDetail(plan.id)">查看详情</el-button>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </section>

    <!-- 快捷入口：极简 CTA 区域 -->
    <section class="cta-section">
      <div class="cta-content">
        <h2>还没有头绪？试试我们的实时装配系统</h2>
        <p>支持多维度硬件兼容性自检，一键生成预算清单</p>
        <el-button type="danger" size="large" class="cta-btn" @click="router.push('/assembly')">
          立即开始选配
        </el-button>
      </div>
    </section>

    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import Header from '../../components/Header.vue'
import Footer from '../../components/Footer.vue'
import ApiService from '../../services/ApiService.js'
import Carousel from './Carousel.vue'

const router = useRouter()
const categories = ref([])
const recommendedPlans = ref([])
const loading = ref(false)

// 轮播图数据
const carouselItems = ref([
  {
    title: '专业电脑装配方案',
    description: '根据您的需求，为您量身定制最适合的电脑配置',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20computer%20assembly%20workstation%20with%20various%20components&image_size=landscape_16_9',
    link: '/assembly',
    buttonText: '开始选配'
  },
  {
    title: '精选硬件推荐',
    description: '精选优质硬件，确保您的电脑性能稳定可靠',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=high%20quality%20computer%20hardware%20components%20including%20CPU%20motherboard%20graphics%20card&image_size=landscape_16_9',
    link: '#hardware',
    buttonText: '查看硬件'
  }
])

onMounted(async () => {
  try {
    loading.value = true
    // 并行获取重构后的数据，无需手动 mapping 字段（后端已 AS 对齐）
    const [categoriesData, plansData] = await Promise.all([
      ApiService.getCategories(),
      ApiService.getPlans()
    ])
    categories.value = categoriesData
    recommendedPlans.value = plansData
  } catch (error) {
    ElMessage.error('获取首页数据失败')
  } finally {
    loading.value = false
  }
})

const goToCategory = (id) => router.push(`/assembly?category=${id}`)
const goToPlanDetail = (id) => router.push(`/plan/${id}`)

const getCategoryImage = (name) => {
  // 备用图片逻辑
  return `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${name}%20computer%20component&image_size=square`
}
</script>

<style scoped>
.home { min-height: 100vh; background-color: #fff; }
.section-container { padding: 80px 0; }
.bg-light { background-color: #f8f9fa; }
.container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }

.section-header { text-align: center; margin-bottom: 50px; }
.section-title { font-size: 32px; font-weight: 700; color: #303133; margin-bottom: 12px; }
.section-subtitle { color: #909399; font-size: 16px; }

/* 分类网格 */
.category-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
.category-card { text-align: center; cursor: pointer; transition: all 0.3s; border: none; }
.category-icon-wrapper { height: 100px; display: flex; align-items: center; justify-content: center; margin-bottom: 15px; }
.category-img { width: 80px; height: 80px; }
.category-card h3 { font-size: 18px; margin-bottom: 8px; color: #303133; }
.category-card p { font-size: 13px; color: #909399; line-height: 1.5; margin: 0; }

/* 方案推荐 */
.plans-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px; }
.plan-card { border: none; }
.plan-content { display: flex; flex-direction: column; height: 100%; }
.plan-info { padding: 25px; flex: 1; }
.plan-title-row { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
.plan-title-row h3 { margin: 0; font-size: 20px; color: #303133; }
.plan-desc { font-size: 14px; color: #606266; margin-bottom: 15px; line-height: 1.6; height: 44px; overflow: hidden; }
.plan-tags { display: flex; gap: 8px; flex-wrap: wrap; }
.tag-item { border-radius: 4px; border: none; background: #f0f2f5; color: #606266; }

.plan-footer { padding: 15px 25px; background: #fff; border-top: 1px solid #f0f0f0; display: flex; justify-content: space-between; align-items: center; }
.price-box { color: #f56c6c; }
.currency { font-size: 14px; font-weight: bold; }
.amount { font-size: 24px; font-weight: 800; }

/* CTA 区域 */
.cta-section { padding: 100px 0; background: linear-gradient(135deg, #1e222d 0%, #303133 100%); color: #fff; text-align: center; }
.cta-content h2 { font-size: 36px; margin-bottom: 15px; }
.cta-content p { font-size: 18px; color: #a3acb9; margin-bottom: 40px; }
.cta-btn { padding: 25px 50px; font-size: 18px; font-weight: 700; border-radius: 30px; }

@media (max-width: 992px) {
  .category-grid { grid-template-columns: repeat(2, 1fr); }
  .plans-grid { grid-template-columns: 1fr; }
}
</style>
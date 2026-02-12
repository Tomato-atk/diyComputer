<template>
  <div class="home">
    <!-- 导航栏 -->
    <Header />

    <!-- 轮播图 -->
    <Carousel :items="carouselItems" />

    <!-- 硬件分类 -->
    <section id="hardware" class="hardware-section">
      <div class="container">
        <h2 class="section-title">硬件分类</h2>
        <div class="hardware-categories">
          <div v-for="category in categories" :key="category.id" class="category-card"
            @click="goToCategory(category.id)">
            <div class="category-icon">
              <img :src="category.imageUrl || getCategoryImage(category.name)" :alt="category.name">
            </div>
            <h3>{{ category.name }}</h3>
            <p>{{ category.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 方案推荐 -->
    <section id="plans" class="plans-section">
      <div class="container">
        <h2 class="section-title">方案推荐</h2>
        <div class="plans-list">
          <div v-for="plan in recommendedPlans" :key="plan.id" class="plan-card" @click="goToPlanDetail(plan.id)">
            <div class="plan-header">
              <h3>{{ plan.name }}</h3>
              <div class="plan-tags">
                <span v-for="(tag, index) in plan.tags" :key="index" class="tag">{{ tag }}</span>
              </div>
            </div>
            <p class="plan-description">{{ plan.description }}</p>
            <div class="plan-footer">
              <span class="plan-price">¥{{ plan.totalPrice }}</span>
              <button class="btn-secondary">查看详情</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 价格计算 -->
    <section class="calculator-section">
      <div class="container">
        <h2 class="section-title">价格测算</h2>
        <div class="calculator">
          <router-link to="/assembly" class="btn-primary large">开始选配</router-link>
          <p class="calculator-desc">实时计算选配硬件的总价，避免超预算</p>
        </div>
      </div>
    </section>

    <!-- 底部 -->
    <Footer />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Header from '../../components/Header.vue'
import Footer from '../../components/Footer.vue'
import ApiService from '../../services/ApiService.js'
import Carousel from './Carousel.vue'

const router = useRouter()

// 硬件分类数据
const categories = ref([])
const loading = ref(false)

// 从API获取硬件分类数据和推荐方案数据
onMounted(async () => {
  try {
    loading.value = true
    // 并行获取分类数据和推荐方案数据
    const [categoriesData, plansResponse] = await Promise.all([
      ApiService.getCategories(),
      ApiService.getPlans()
    ])

    // 格式化分类数据
    categories.value = categoriesData.map(item => ({
      id: item.category_id,
      name: item.category_name,
      description: item.description,
      imageUrl: item.image_url
    }))

    // 处理推荐方案数据
    if (plansResponse.success) {
      recommendedPlans.value = plansResponse.data
    }
  } catch (error) {
    console.error('获取数据失败:', error)
  } finally {
    loading.value = false
  }
})

// 推荐方案数据
const recommendedPlans = ref([])

// 从API获取推荐方案数据
const fetchRecommendedPlans = async () => {
  try {
    const response = await ApiService.getPlans()
    if (response.success) {
      recommendedPlans.value = response.data
    }
  } catch (error) {
    console.error('获取推荐方案数据失败:', error)
  }
}

const goToCategory = (categoryId) => {
  router.push(`/assembly?category=${categoryId}`)
}

const goToPlanDetail = (planId) => {
  router.push(`/plan/${planId}`)
}

// 轮播图数据，在Home页面中定义，传递给Carousel组件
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
  },
  {
    title: '官方推荐方案',
    description: '专业团队精心调配的装机方案，满足不同需求',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=computer%20build%20plans%20with%20hardware%20components%20layout&image_size=landscape_16_9',
    link: '#plans',
    buttonText: '查看方案'
  }
])
</script>

<style scoped>
/* 全局平滑滚动效果 */
html {
  scroll-behavior: smooth;
}

.home {
  min-height: 100vh;
}

.btn-primary {
  display: inline-block;
  background-color: #f00;
  color: #fff;
  padding: 12px 24px;
  text-decoration: none;
  border-radius: 4px;
  font-size: 16px;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  background-color: #d00;
  transform: translateY(-2px);
}

.btn-primary.large {
  padding: 16px 32px;
  font-size: 18px;
}

/* 硬件分类 */
.hardware-section {
  padding: 60px;
  background-color: #f9f9f9;
}

.section-title {
  font-size: 32px;
  text-align: center;
  margin-bottom: 40px;
  color: #333;
}

.hardware-categories {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.category-card {
  background-color: #fff;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.category-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.15);
}

.category-icon img {
  width: 80px;
  height: 80px;
  object-fit: contain;
  margin-bottom: 20px;
}

.category-card h3 {
  font-size: 20px;
  margin-bottom: 10px;
  color: #333;
}

.category-card p {
  color: #666;
  font-size: 14px;
}

/* 方案推荐 */
.plans-section {
  padding: 60px;
}

.plans-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 30px;
}

.plan-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 30px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.plan-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.15);
}

.plan-header {
  margin-bottom: 20px;
}

.plan-header h3 {
  font-size: 24px;
  margin-bottom: 10px;
  color: #333;
}

.plan-tags {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.tag {
  background-color: #f0f0f0;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  color: #666;
}

.plan-description {
  color: #666;
  margin-bottom: 20px;
  line-height: 1.5;
}

.plan-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.plan-price {
  font-size: 24px;
  font-weight: bold;
  color: #f00;
}

.btn-secondary {
  background-color: #333;
  color: #fff;
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background-color: #555;
}

/* 价格计算 */
.calculator-section {
  padding: 60px 0;
  background-color: #f0f0f0;
  text-align: center;
}

.calculator {
  max-width: 600px;
  margin: 0 auto;
}

.calculator-desc {
  margin-top: 20px;
  font-size: 16px;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .container {
    width: 90%;
  }

  .hardware-categories {
    grid-template-columns: repeat(3, 1fr);
  }

  .plans-list {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .hardware-categories {
    grid-template-columns: repeat(2, 1fr);
  }

  .plans-list {
    grid-template-columns: 1fr;
  }
}
</style>
<template>
  <div class="home">
    <!-- 导航栏 -->
    <Header />


    <!-- 轮播图 -->
    <section class="carousel">
      <el-carousel :interval="3000" height="500px" indicator-position="outside">
        <el-carousel-item v-for="(item, index) in carouselItems" :key="index">
          <img :src="item.image" :alt="item.title" class="carousel-image">
          <div class="carousel-content">
            <h2>{{ item.title }}</h2>
            <p>{{ item.description }}</p>
            <router-link :to="item.link" class="btn-primary">{{ item.buttonText }}</router-link>
          </div>
        </el-carousel-item>
      </el-carousel>
    </section>

    <!-- 硬件分类 -->
    <section id="hardware" class="hardware-section">
      <div class="container">
        <h2 class="section-title">硬件分类</h2>
        <div class="hardware-categories">
          <div v-for="category in categories" :key="category.id" class="category-card" @click="goToCategory(category.id)">
            <div class="category-icon">
              <img :src="getCategoryImage(category.name)" :alt="category.name">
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
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import Header from '../components/Header.vue'
import Footer from '../components/Footer.vue'

const router = useRouter()

// 模拟硬件分类数据
const categories = ref([
  { id: 1, name: 'CPU', description: '中央处理器，电脑的大脑' },
  { id: 2, name: '主板', description: '连接各个硬件的桥梁' },
  { id: 3, name: '显卡', description: '负责图形处理和显示' },
  { id: 4, name: '内存', description: '临时存储数据的地方' },
  { id: 5, name: '硬盘', description: '永久存储数据的设备' },
  { id: 6, name: '电源', description: '为电脑提供电力' },
  { id: 7, name: '机箱', description: '保护和容纳硬件的外壳' }
])

// 模拟推荐方案数据
const recommendedPlans = ref([
  { 
    id: 1, 
    name: '办公娱乐入门版', 
    tags: ['办公', '娱乐', '入门'], 
    description: '适合日常办公、网页浏览和轻度游戏', 
    totalPrice: 3999 
  },
  { 
    id: 2, 
    name: '游戏性能版', 
    tags: ['游戏', '性能', '主流'], 
    description: '适合主流游戏和创意设计', 
    totalPrice: 6999 
  },
  { 
    id: 3, 
    name: '发烧旗舰版', 
    tags: ['发烧', '旗舰', '高性能'], 
    description: '适合大型游戏和专业设计', 
    totalPrice: 12999 
  }
])

const carouselItems = ref([
  {
    title: '专业电脑装配方案',
    description: '根据您的需求，为您量身定制最适合的电脑配置',
    image: 'https://img.alicdn.com/img/i1/114355137/O1CN01PIHM8c1noni8dN5iZ_!!4611686018427382721-0-saturn_solar.jpg',
    link: '/assembly',
    buttonText: '开始选配'
  },
  {
    title: '精选硬件推荐',
    description: '精选优质硬件，确保您的电脑性能稳定可靠',
    image: 'https://img.alicdn.com/img/i1/114355137/O1CN01PIHM8c1noni8dN5iZ_!!4611686018427382721-0-saturn_solar.jpg',
    link: '#hardware',
    buttonText: '查看硬件'
  },
  {
    title: '官方推荐方案',
    description: '专业团队精心调配的装机方案，满足不同需求',
    image: 'https://img.alicdn.com/img/i1/114355137/O1CN01PIHM8c1noni8dN5iZ_!!4611686018427382721-0-saturn_solar.jpg',
    link: '#plans',
    buttonText: '查看方案'
  }
])

const getCategoryImage = (name) => {
  const imageMap = {
    'CPU': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=CPU%20processor%20chip&image_size=square',
    '主板': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=computer%20motherboard&image_size=square',
    '显卡': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=graphics%20card&image_size=square',
    '内存': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=RAM%20memory%20modules&image_size=square',
    '硬盘': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=SSD%20hard%20drive&image_size=square',
    '电源': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=computer%20power%20supply&image_size=square',
    '机箱': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=computer%20case&image_size=square'
  }
  return imageMap[name] || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=computer%20hardware&image_size=square'
}

const goToCategory = (categoryId) => {
  router.push(`/assembly?category=${categoryId}`)
}

const goToPlanDetail = (planId) => {
  router.push(`/plan/${planId}`)
}
</script>

<style scoped>
.home {
  min-height: 100vh;
}

/* 轮播图 */
.carousel {
  position: relative;
  margin-bottom: 60px;
}

.carousel-image {
  width: 100%;
  height: 500px;
  object-fit: cover;
  border-radius: 8px;
}

.carousel-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 40px;
  background: linear-gradient(transparent, rgba(0,0,0,0.8));
  color: #fff;
  border-radius: 0 0 8px 8px;
}

.carousel-content h2 {
  font-size: 36px;
  margin-bottom: 10px;
}

.carousel-content p {
  font-size: 18px;
  margin-bottom: 20px;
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
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.category-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0,0,0,0.15);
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
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  padding: 30px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.plan-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0,0,0,0.15);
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
  .carousel-content h2 {
    font-size: 24px;
  }
  
  .carousel-content p {
    font-size: 14px;
  }
  
  .hardware-categories {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .plans-list {
    grid-template-columns: 1fr;
  }
}
</style>
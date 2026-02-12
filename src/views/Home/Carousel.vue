<template>
  <div class="carousel-section">
    <el-carousel
      :height="carouselHeight"
      trigger="click"
      arrow="always"
      :interval="5000"
      pause-on-hover
      class="custom-carousel"
    >
      <el-carousel-item v-for="(item, index) in items" :key="index">
        <div class="carousel-item-content">
          <!-- 背景图片 -->
          <div class="image-wrapper">
            <el-image :src="item.image" fit="cover" class="bg-image">
              <template #placeholder>
                <div class="image-loading">加载中...</div>
              </template>
            </el-image>
            <div class="overlay"></div>
          </div>

          <!-- 文字内容 -->
          <div class="container content-container">
            <div class="text-content">
              <h2 class="animate-title">{{ item.title }}</h2>
              <p class="animate-desc">{{ item.description }}</p>
              <div class="animate-btn">
                <el-button
                  type="danger"
                  size="large"
                  class="action-btn"
                  @click="handleAction(item.link)"
                >
                  {{ item.buttonText || '立即查看' }}
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </el-carousel-item>
    </el-carousel>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  }
})

const router = useRouter()
const carouselHeight = ref('600px')

// 动态计算高度
const updateHeight = () => {
  const width = window.innerWidth
  if (width < 480) carouselHeight.value = '300px'
  else if (width < 768) carouselHeight.value = '400px'
  else if (width < 1200) carouselHeight.value = '500px'
  else carouselHeight.value = '600px'
}

const handleAction = (link) => {
  if (link.startsWith('http')) {
    window.open(link, '_blank')
  } else if (link.startsWith('#')) {
    const el = document.querySelector(link)
    el?.scrollIntoView({ behavior: 'smooth' })
  } else {
    router.push(link)
  }
}

onMounted(() => {
  updateHeight()
  window.addEventListener('resize', updateHeight)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateHeight)
})
</script>

<style scoped>
.carousel-section {
  width: 100%;
  margin-bottom: 20px;
}

.custom-carousel :deep(.el-carousel__indicators--horizontal) {
  bottom: 30px;
}

.custom-carousel :deep(.el-carousel__button) {
  width: 30px;
  height: 4px;
  border-radius: 2px;
}

.carousel-item-content {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.image-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.bg-image {
  width: 100%;
  height: 100%;
}

.overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    rgba(0, 0, 0, 0.7) 0%,
    rgba(0, 0, 0, 0.3) 50%,
    rgba(0, 0, 0, 0.1) 100%
  );
  z-index: 1;
}

.content-container {
  position: relative;
  z-index: 2;
  height: 100%;
  display: flex;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40px;
}

.text-content {
  max-width: 600px;
  color: #fff;
}

/* 文字进入动画 */
.animate-title {
  font-size: 48px;
  font-weight: 800;
  margin-bottom: 24px;
  animation: fadeInUp 0.8s ease backwards;
}

.animate-desc {
  font-size: 18px;
  line-height: 1.6;
  margin-bottom: 40px;
  color: rgba(255, 255, 255, 0.9);
  animation: fadeInUp 0.8s ease 0.2s backwards;
}

.animate-btn {
  animation: fadeInUp 0.8s ease 0.4s backwards;
}

.action-btn {
  padding: 15px 40px;
  font-size: 18px;
  border-radius: 8px;
  font-weight: 600;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式适配 */
@media (max-width: 992px) {
  .animate-title { font-size: 36px; }
  .animate-desc { font-size: 16px; }
}

@media (max-width: 768px) {
  .content-container { padding: 0 20px; justify-content: center; text-align: center; }
  .animate-title { font-size: 28px; }
  .animate-desc { font-size: 14px; margin-bottom: 20px; }
  .action-btn { padding: 10px 25px; font-size: 16px; }
}
</style>
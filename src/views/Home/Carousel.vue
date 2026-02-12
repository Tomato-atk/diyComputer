<template>
  <div class="carousel">
    <div class="carousel-container" ref="carouselContainer">
      <div class="carousel-wrapper" :style="carouselStyle">
        <!-- 克隆最后一张到开头 -->
        <div v-if="hasEnoughItems" class="carousel-item">
          <div class="carousel-image">
            <img :src="items[items.length - 1].image" :alt="items[items.length - 1].title">
          </div>
          <div class="carousel-content">
            <h2 class="carousel-title">{{ items[items.length - 1].title }}</h2>
            <p class="carousel-description">{{ items[items.length - 1].description }}</p>
            <router-link :to="items[items.length - 1].link" class="carousel-button">{{ items[items.length - 1].buttonText }}</router-link>
          </div>
        </div>
        
        <!-- 原始元素 -->
        <div v-for="(item, index) in items" :key="index" class="carousel-item">
          <div class="carousel-image">
            <img :src="item.image" :alt="item.title">
          </div>
          <div class="carousel-content">
            <h2 class="carousel-title">{{ item.title }}</h2>
            <p class="carousel-description">{{ item.description }}</p>
            <router-link :to="item.link" class="carousel-button">{{ item.buttonText }}</router-link>
          </div>
        </div>
        
        <!-- 克隆第一张到末尾 -->
        <div v-if="hasEnoughItems" class="carousel-item">
          <div class="carousel-image">
            <img :src="items[0].image" :alt="items[0].title">
          </div>
          <div class="carousel-content">
            <h2 class="carousel-title">{{ items[0].title }}</h2>
            <p class="carousel-description">{{ items[0].description }}</p>
            <router-link :to="items[0].link" class="carousel-button">{{ items[0].buttonText }}</router-link>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 指示器 -->
    <div class="carousel-indicators">
      <button 
        v-for="(item, index) in items" 
        :key="index"
        class="indicator"
        :class="{ active: index === (currentIndex - 1) }"
        @click="goToSlide(index)"
      ></button>
    </div>
    
    <!-- 左右箭头 -->
    <button class="carousel-arrow prev" @click="prevSlide">
      <span class="arrow-icon">‹</span>
    </button>
    <button class="carousel-arrow next" @click="nextSlide">
      <span class="arrow-icon">›</span>
    </button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  }
})

const router = useRouter()
const currentIndex = ref(1) // 初始位置在第一个原始元素（跳过克隆的最后一个元素）
const carouselContainer = ref(null)
let autoplayTimer = null
let isTransitioning = false

// 计算是否有足够的项目进行轮播
const hasEnoughItems = computed(() => {
  return props.items.length > 1
})

// 计算轮播样式
const carouselStyle = computed(() => {
  return {
    transform: `translateX(-${currentIndex.value * 100}%)`,
    transition: isTransitioning ? 'transform 0.5s ease-in-out' : 'none'
  }
})

// 切换到下一张
const nextSlide = async () => {
  if (!hasEnoughItems.value || isTransitioning) return
  
  isTransitioning = true
  const nextIndex = currentIndex.value + 1
  
  // 使用nextTick确保DOM更新后再进行动画
  await nextTick()
  currentIndex.value = nextIndex
  
  // 动画结束后检查是否需要无缝切换
  setTimeout(() => {
    if (currentIndex.value >= props.items.length + 1) {
      // 已经到了克隆的第一张，无缝切换到原始的第一张
      currentIndex.value = 1
    }
    isTransitioning = false
  }, 500)
}

// 切换到上一张
const prevSlide = async () => {
  if (!hasEnoughItems.value || isTransitioning) return
  
  isTransitioning = true
  const prevIndex = currentIndex.value - 1
  
  // 使用nextTick确保DOM更新后再进行动画
  await nextTick()
  currentIndex.value = prevIndex
  
  // 动画结束后检查是否需要无缝切换
  setTimeout(() => {
    if (currentIndex.value <= 0) {
      // 已经到了克隆的最后一张，无缝切换到原始的最后一张
      currentIndex.value = props.items.length
    }
    isTransitioning = false
  }, 500)
}

// 跳转到指定幻灯片
const goToSlide = async (index) => {
  if (!hasEnoughItems.value || isTransitioning || index === currentIndex.value - 1) return
  
  isTransitioning = true
  const targetIndex = index + 1 // 因为有克隆元素，所以需要+1
  
  // 使用nextTick确保DOM更新后再进行动画
  await nextTick()
  currentIndex.value = targetIndex
  
  // 动画结束后重新启用交互
  setTimeout(() => {
    isTransitioning = false
  }, 500)
}

// 开始自动播放
const startAutoplay = () => {
  if (!hasEnoughItems.value) return
  
  // 清除现有定时器
  if (autoplayTimer) {
    clearInterval(autoplayTimer)
  }
  
  // 设置新的定时器
  autoplayTimer = setInterval(async () => {
    // 确保在安全状态下执行
    if (!isTransitioning) {
      await nextSlide()
    }
  }, 5000)
}

// 停止自动播放
const stopAutoplay = () => {
  if (autoplayTimer) {
    clearInterval(autoplayTimer)
    autoplayTimer = null
  }
  isTransitioning = false
}

// 监听items变化，重置轮播
watch(
  () => props.items,
  () => {
    isTransitioning = false
    currentIndex.value = 1 // 重置到第一个原始元素
    stopAutoplay()
    startAutoplay()
  },
  { deep: true }
)

// 生命周期
onMounted(() => {
  // 初始化
  isTransitioning = false
  currentIndex.value = 1 // 确保初始位置在第一个原始元素
  startAutoplay()
})

onUnmounted(() => {
  stopAutoplay()
})
</script>

<style scoped>
.carousel {
  position: relative;
  width: 100%;
  height: 600px;
  overflow: hidden;
  margin-bottom: 60px;
}

.carousel-container {
  position: relative;
  width: 100%;
  height: 100%;
}

.carousel-wrapper {
  display: flex;
  width: 100%;
  height: 100%;
}

.carousel-item {
  position: relative;
  flex: 0 0 100%;
  height: 100%;
}

.carousel-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.carousel-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.carousel-content {
  position: absolute;
  top: 50%;
  left: 10%;
  transform: translateY(-50%);
  z-index: 2;
  max-width: 500px;
  color: #fff;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
}

.carousel-title {
  font-size: 48px;
  font-weight: bold;
  margin-bottom: 20px;
  line-height: 1.2;
}

.carousel-description {
  font-size: 18px;
  margin-bottom: 30px;
  line-height: 1.5;
  opacity: 0.9;
}

.carousel-button {
  display: inline-block;
  background-color: #f00;
  color: #fff;
  padding: 12px 30px;
  text-decoration: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.carousel-button:hover {
  background-color: #d00;
  transform: translateY(-2px);
}

.carousel-indicators {
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  z-index: 3;
}

.indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.5);
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
}

.indicator.active {
  background-color: #fff;
  width: 30px;
  border-radius: 6px;
}

.carousel-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.3);
  border: none;
  color: #fff;
  font-size: 32px;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.carousel-arrow:hover {
  background-color: rgba(255, 255, 255, 0.5);
  transform: translateY(-50%) scale(1.1);
}

.carousel-arrow.prev {
  left: 30px;
}

.carousel-arrow.next {
  right: 30px;
}

.arrow-icon {
  line-height: 1;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .carousel {
    height: 500px;
  }

  .carousel-title {
    font-size: 36px;
  }

  .carousel-description {
    font-size: 16px;
  }

  .carousel-arrow {
    width: 45px;
    height: 45px;
    font-size: 28px;
  }
}

@media (max-width: 768px) {
  .carousel {
    height: 400px;
  }

  .carousel-content {
    left: 5%;
    max-width: 80%;
  }

  .carousel-title {
    font-size: 28px;
  }

  .carousel-description {
    font-size: 14px;
    margin-bottom: 20px;
  }

  .carousel-button {
    padding: 10px 20px;
    font-size: 14px;
  }

  .carousel-arrow {
    width: 40px;
    height: 40px;
    font-size: 24px;
  }

  .carousel-arrow.prev {
    left: 15px;
  }

  .carousel-arrow.next {
    right: 15px;
  }

  .carousel-indicators {
    bottom: 20px;
  }
}

@media (max-width: 480px) {
  .carousel {
    height: 300px;
  }

  .carousel-title {
    font-size: 24px;
    margin-bottom: 15px;
  }

  .carousel-description {
    font-size: 12px;
    margin-bottom: 15px;
  }

  .carousel-button {
    padding: 8px 16px;
    font-size: 12px;
  }

  .carousel-arrow {
    width: 35px;
    height: 35px;
    font-size: 20px;
  }
}
</style>
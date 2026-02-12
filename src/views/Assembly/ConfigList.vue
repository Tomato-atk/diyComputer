<template>
  <div class="config-list">
    <div v-if="isEmpty" class="empty-config">
      <p>请选择硬件配置</p>
    </div>
    <div v-else class="config-items">
      <div v-for="(hardware, category) in selectedHardwares" :key="category" v-if="hardware" class="config-item">
        <div class="config-category">{{ getCategoryName(category) }}</div>
        <div class="config-info">
          <h4 class="config-name">{{ hardware.brand }} {{ hardware.model }}</h4>
          <p class="config-params">{{ hardware.parameters }}</p>
          <div class="config-price">¥{{ hardware.price }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  selectedHardwares: {
    type: Object,
    default: () => ({})
  }
})

// 检查是否为空
const isEmpty = computed(() => {
  return Object.values(props.selectedHardwares).every(item => item === null)
})

// 获取分类名称
const getCategoryName = (category) => {
  const categoryMap = {
    cpu: '处理器',
    motherboard: '主板',
    graphicsCard: '显卡',
    memory: '内存',
    hardDrive: '存储',
    powerSupply: '电源',
    case: '机箱'
  }
  return categoryMap[category] || category
}
</script>

<style scoped>
.config-list {
  margin-bottom: 30px;
}

.empty-config {
  text-align: center;
  padding: 40px;
  background-color: #f9f9f9;
  border: 1px dashed #ddd;
  border-radius: 8px;
}

.empty-config p {
  color: #999;
  font-size: 16px;
  margin: 0;
}

.config-items {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.config-item {
  display: flex;
  gap: 20px;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  border-left: 4px solid #f00;
}

.config-category {
  flex: 0 0 100px;
  font-size: 16px;
  font-weight: 500;
  color: #333;
  display: flex;
  align-items: center;
}

.config-info {
  flex: 1;
}

.config-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin: 0 0 10px 0;
}

.config-params {
  font-size: 14px;
  color: #666;
  margin: 0 0 10px 0;
  line-height: 1.4;
}

.config-price {
  font-size: 18px;
  font-weight: bold;
  color: #f00;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .config-item {
    flex-direction: column;
    gap: 10px;
  }

  .config-category {
    flex: 1;
    padding-bottom: 10px;
    border-bottom: 1px solid #e0e0e0;
  }
}
</style>
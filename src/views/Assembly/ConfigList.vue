<template>
  <div class="config-list">
    <!-- 空状态展示 -->
    <el-empty v-if="isEmpty" :image-size="100" description="尚未选择任何硬件配置" />

    <!-- 已选配置列表 -->
    <div v-else class="config-items">
      <template v-for="(hardware, category) in selectedHardwares" :key="category">
        <el-card v-if="hardware" class="config-item-card" shadow="hover" :body-style="{ padding: '15px' }">
          <div class="item-content">
            <div class="item-badge">
              <el-tag effect="dark" type="danger" size="small">{{ getCategoryName(category) }}</el-tag>
            </div>

            <div class="item-main">
              <div class="item-header">
                <h4 class="item-title">{{ hardware.brand }} {{ hardware.model }}</h4>
                <span class="item-price">¥{{ hardware.price }}</span>
              </div>

              <el-descriptions :column="1" size="small" class="item-desc">
                <el-descriptions-item label="核心规格">
                  <span class="params-text">{{ hardware.parameters }}</span>
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </div>
        </el-card>
      </template>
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

// 检查是否所有分类都为空
const isEmpty = computed(() => {
  return Object.values(props.selectedHardwares).every(item => item === null)
})

// 获取分类名称映射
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
  margin-bottom: 20px;
}

.config-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.config-item-card {
  border-left: 4px solid #f56c6c;
  /* 使用项目品牌红 */
  transition: all 0.3s ease;
}

.item-content {
  display: flex;
  gap: 16px;
}

.item-badge {
  flex: 0 0 70px;
  display: flex;
  align-items: flex-start;
  padding-top: 2px;
}

.item-main {
  flex: 1;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.item-title {
  margin: 0;
  font-size: 15px;
  color: #303133;
  font-weight: 600;
}

.item-price {
  font-size: 16px;
  font-weight: bold;
  color: #f56c6c;
}

.item-desc {
  margin-top: 4px;
}

.params-text {
  color: #606266;
  font-size: 13px;
  line-height: 1.4;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .item-content {
    flex-direction: column;
    gap: 8px;
  }

  .item-badge {
    flex: none;
  }

  .item-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>
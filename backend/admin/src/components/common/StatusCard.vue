<template>
  <div class="stat-card" :class="cardClass">
    <div class="stat-icon" :class="iconClass">
      <el-icon :size="24"><component :is="iconComponent" /></el-icon>
    </div>
    <div class="stat-info">
      <h4>{{ title }}</h4>
      <p class="stat-number">{{ displayValue }}</p>
      <p class="stat-change" :class="growthClass">
        {{ growth > 0 ? '+' : '' }}{{ growth }}% 较上月
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import {
  User,
  Grid,
  Ticket,
  Money
} from '@element-plus/icons-vue'

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  value: {
    type: [Number, String],
    required: true
  },
  growth: {
    type: Number,
    default: 0
  },
  icon: {
    type: String,
    required: true
  },
  iconClass: {
    type: String,
    default: ''
  },
  prefix: {
    type: String,
    default: ''
  }
})

// 图标映射
const iconMap = {
  User,
  Grid,
  Ticket,
  Money
}

// 计算属性：获取实际的图标组件
const iconComponent = computed(() => {
  return iconMap[props.icon] || User
})

const displayValue = computed(() => {
  return props.prefix + props.value
})

const growthClass = computed(() => {
  return props.growth >= 0 ? 'stat-positive' : 'stat-negative'
})

const cardClass = computed(() => {
  return props.iconClass ? `${props.iconClass}-card` : ''
})
</script>

<style scoped>
.stat-card {
  background-color: #fff;
  border-radius: 8px;
  padding: 25px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  gap: 20px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  box-shadow: 0 5px 20px rgba(0,0,0,0.15);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #fff;
}

.user-icon {
  background-color: #409eff;
}

.hardware-icon {
  background-color: #67c23a;
}

.order-icon {
  background-color: #e6a23c;
}

.revenue-icon {
  background-color: #f56c6c;
}

.stat-info h4 {
  font-size: 16px;
  margin: 0 0 10px 0;
  color: #666;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  margin: 0 0 5px 0;
  color: #333;
}

.stat-change {
  font-size: 14px;
  margin: 0;
  color: #67c23a;
}

.stat-negative {
  color: #f56c6c;
}
</style>
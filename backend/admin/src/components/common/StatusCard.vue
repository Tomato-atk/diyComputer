<template>
  <div class="stat-card" :style="cardStyle">
    <div class="stat-icon" :style="iconStyle">
      <el-icon :size="28">
        <component :is="iconMap[icon] || User" />
      </el-icon>
    </div>

    <div class="stat-info">
      <div class="stat-header">
        <h4>{{ title }}</h4>
        <el-tooltip v-if="description" :content="description" placement="top">
          <el-icon class="info-icon">
            <InfoFilled />
          </el-icon>
        </el-tooltip>
      </div>

      <div class="stat-value">
        <span class="prefix" v-if="prefix">{{ prefix }}</span>
        <span class="number">{{ formattedValue }}</span>
      </div>

      <!-- 仅在有增长率数据时显示 -->
      <p v-if="growth !== null" class="stat-change" :class="growth >= 0 ? 'up' : 'down'">
        <el-icon>
          <CaretTop v-if="growth >= 0" />
          <CaretBottom v-else />
        </el-icon>
        {{ Math.abs(growth) }}%
        <span class="label">较上期</span>
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import {
  User, Grid, Ticket, Money, InfoFilled, CaretTop, CaretBottom
} from '@element-plus/icons-vue'

const props = defineProps({
  title: String,
  value: [Number, String],
  icon: String,
  color: { type: String, default: '#409EFF' }, // 允许自定义主题色
  growth: { type: Number, default: null },     // 设为 null 则不显示增长率
  prefix: String,
  description: String                          // 增加提示描述
})

const iconMap = { User, Grid, Ticket, Money }

// 数值格式化 (增加千分位)
const formattedValue = computed(() => {
  if (typeof props.value === 'number') {
    return props.value.toLocaleString()
  }
  return props.value
})

// 动态样式：根据传入的颜色生成轻量背景
const cardStyle = computed(() => ({
  '--theme-color': props.color,
  '--bg-color': `${props.color}10` // 10% 透明度
}))

const iconStyle = computed(() => ({
  backgroundColor: props.color,
  boxShadow: `0 4px 12px ${props.color}40`
}))
</script>

<style scoped>
.stat-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  transition: transform 0.3s, box-shadow 0.3s;
  border: 1px solid #f0f0f0;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  /* 方圆角比纯圆更现代 */
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.stat-info {
  flex: 1;
}

.stat-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.stat-header h4 {
  margin: 0;
  font-size: 14px;
  color: #909399;
  font-weight: 500;
}

.info-icon {
  color: #c0c4cc;
  cursor: help;
  font-size: 14px;
}

.stat-value {
  display: flex;
  align-items: baseline;
  gap: 2px;
  margin-bottom: 6px;
}

.prefix {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.number {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
}

.stat-change {
  margin: 0;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.stat-change.up {
  color: #f56c6c;
}

/* 财务通常红色表示涨 */
.stat-change.down {
  color: #67c23a;
}

.stat-change .label {
  color: #999;
  margin-left: 4px;
}
</style>
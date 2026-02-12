<template>
  <div class="region-select">
    <!-- 省份选择 -->
    <el-select v-model="province" placeholder="请选择省份" @change="onProvinceChange" class="select-item">
      <el-option v-for="item in provinceOptions" :key="item.value" :label="item.label" :value="item.value" />
    </el-select>

    <!-- 城市选择 -->
    <el-select v-model="city" placeholder="请选择城市" :disabled="!province" @change="onCityChange" class="select-item">
      <el-option v-for="item in cityOptions" :key="item.value" :label="item.label" :value="item.value" />
    </el-select>

    <!-- 区县选择 -->
    <el-select v-model="district" placeholder="请选择区县" :disabled="!city" @change="emitUpdate" class="select-item">
      <el-option v-for="item in districtOptions" :key="item.value" :label="item.label" :value="item.value" />
    </el-select>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { regionData } from 'element-china-area-data'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({ province: '', city: '', district: '' })
  }
})

const emit = defineEmits(['update:modelValue'])

// 本地状态响应式同步
const province = ref(props.modelValue.province)
const city = ref(props.modelValue.city)
const district = ref(props.modelValue.district)

// 数据源
const provinceOptions = regionData

// 核心优化：使用计算属性自动派生下级列表，无需手动维护 cities/districts 数组
const cityOptions = computed(() => {
  const target = provinceOptions.find(it => it.value === province.value)
  return target?.children || []
})

const districtOptions = computed(() => {
  const target = cityOptions.value.find(it => it.value === city.value)
  return target?.children || []
})

// 处理变更
const onProvinceChange = () => {
  city.value = ''
  district.value = ''
  emitUpdate()
}

const onCityChange = () => {
  district.value = ''
  emitUpdate()
}

const emitUpdate = () => {
  emit('update:modelValue', {
    province: province.value,
    city: city.value,
    district: district.value
  })
}

// 监听外部 modelValue 变化（如父组件重置数据时）
watch(() => props.modelValue, (val) => {
  province.value = val.province
  city.value = val.city
  district.value = val.district
}, { deep: true })
</script>

<style scoped>
.region-select {
  display: flex;
  gap: 12px;
  width: 100%;
}

.select-item {
  flex: 1;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .region-select {
    flex-direction: column;
  }
}
</style>
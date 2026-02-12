<template>
  <div class="region-select">
    <div class="form-item">
      <label v-if="labels.province">{{ labels.province }}</label>
      <select v-model="localProvince" @change="handleProvinceChange" class="region-select-input">
        <option value="">请选择省份</option>
        <option v-for="province in provinces" :key="province.value" :value="province.value">{{ province.label }}
        </option>
      </select>
    </div>
    <div class="form-item">
      <label v-if="labels.city">{{ labels.city }}</label>
      <select v-model="localCity" @change="handleCityChange" class="region-select-input">
        <option value="">请选择城市</option>
        <option v-for="city in cities" :key="city.value" :value="city.value">{{ city.label }}</option>
      </select>
    </div>
    <div class="form-item">
      <label v-if="labels.district">{{ labels.district }}</label>
      <select v-model="localDistrict" @change="handleDistrictChange" class="region-select-input">
        <option value="">请选择区县</option>
        <option v-for="district in districts" :key="district.value" :value="district.value">{{ district.label }}
        </option>
      </select>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { regionData } from 'element-china-area-data'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({
      province: '',
      city: '',
      district: ''
    })
  },
  labels: {
    type: Object,
    default: () => ({
      province: '省份',
      city: '城市',
      district: '区县'
    })
  }
})

const emit = defineEmits(['update:modelValue'])

// 本地数据
const localProvince = ref(props.modelValue.province)
const localCity = ref(props.modelValue.city)
const localDistrict = ref(props.modelValue.district)

// 省份列表
const provinces = ref(regionData)

// 城市列表
const cities = ref([])

// 区县列表
const districts = ref([])

// 监听modelValue变化
watch(() => props.modelValue, (newValue) => {
  const newProvince = newValue.province || ''
  const newCity = newValue.city || ''
  const newDistrict = newValue.district || ''

  // 更新省份
  if (newProvince !== localProvince.value) {
    localProvince.value = newProvince
    // 更新城市列表
    if (newProvince) {
      // 使用展开运算符创建一个新的数组，确保Vue能够检测到变化
      const selectedProvince = provinces.value.find(p => p.value === newProvince)
      if (selectedProvince && selectedProvince.children) {
        cities.value = [...selectedProvince.children]
      } else {
        cities.value = []
      }
      // 清空区县列表
      districts.value = []
    }
  }

  // 更新城市
  localCity.value = newCity

  // 更新区县列表
  if (newCity) {
    for (const province of provinces.value) {
      const selectedCity = province.children?.find(c => c.value === newCity)
      if (selectedCity && selectedCity.children) {
        // 使用展开运算符创建一个新的数组，确保Vue能够检测到变化
        districts.value = [...selectedCity.children]
        break
      }
    }
  }

  // 更新区县
  localDistrict.value = newDistrict
}, { deep: true })

// 监听localProvince变化，确保cities数组的变化能够正确触发视图更新
watch(localProvince, (newProvince) => {
  if (newProvince) {
    // 更新城市列表
    const selectedProvince = provinces.value.find(p => p.value === newProvince)
    if (selectedProvince && selectedProvince.children) {
      // 使用展开运算符创建一个新的数组，确保Vue能够检测到变化
      cities.value = [...selectedProvince.children]
    } else {
      cities.value = []
    }
    // 清空区县列表
    districts.value = []
    // 只有当localCity.value对应的城市不在新的城市列表中时，才清空localCity.value
    const cityExists = cities.value.some(city => city.value === localCity.value)
    if (!cityExists) {
      localCity.value = ''
      localDistrict.value = ''
    }
    // 触发更新
    emitUpdate()
  }
})

// 处理省份变化
const handleProvinceChange = () => {
  // 更新城市列表
  const selectedProvince = provinces.value.find(p => p.value === localProvince.value)
  if (selectedProvince && selectedProvince.children) {
    // 使用展开运算符创建一个新的数组，确保Vue能够检测到变化
    cities.value = [...selectedProvince.children]
    console.log('城市列表:', cities.value)
  } else {
    cities.value = []
  }

  // 清空区县列表
  districts.value = []

  // 只有当localCity.value对应的城市不在新的城市列表中时，才清空localCity.value
  const cityExists = cities.value.some(city => city.value === localCity.value)
  if (!cityExists) {
    localCity.value = ''
    localDistrict.value = ''
  }

  // 触发更新
  emitUpdate()
  console.log('触发更新后的数据:', { province: localProvince.value, city: localCity.value, district: localDistrict.value })
}

// 处理城市变化
const handleCityChange = () => {
  console.log('选择的城市值:', localCity.value)

  // 保存当前的区县值
  const currentDistrict = localDistrict.value

  // 更新区县列表
  for (const province of provinces.value) {
    const selectedCity = province.children?.find(c => c.value === localCity.value)
    if (selectedCity && selectedCity.children) {
      // 使用展开运算符创建一个新的数组，确保Vue能够检测到变化
      districts.value = [...selectedCity.children]
      console.log('区县列表:', districts.value)
      break
    }
  }

  // 检查当前区县值是否在新的区县列表中
  const districtExists = districts.value.some(district => district.value === currentDistrict)
  if (!districtExists) {
    // 如果不在，清空区县
    localDistrict.value = ''
  }
  // 如果在，保持当前区县值

  // 触发更新
  emitUpdate()
  console.log('触发更新后的数据:', { province: localProvince.value, city: localCity.value, district: localDistrict.value })
}

// 处理区县变化
const handleDistrictChange = () => {
  // 触发更新
  emitUpdate()
}

// 触发更新
const emitUpdate = () => {
  emit('update:modelValue', {
    province: localProvince.value,
    city: localCity.value,
    district: localDistrict.value
  })
}

// 组件挂载时初始化
onMounted(() => {
  if (localProvince.value) {
    handleProvinceChange()
  }
  if (localCity.value) {
    handleCityChange()
  }
})
</script>

<style scoped>
.region-select {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
}

.form-item {
  flex: 1;
  min-width: 150px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.form-item label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.region-select-input {
  padding: 10px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s ease;
}

.region-select-input:focus {
  outline: none;
  border-color: #f00;
  box-shadow: 0 0 0 2px rgba(255, 0, 0, 0.1);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .region-select {
    flex-direction: column;
  }

  .form-item {
    width: 100%;
  }
}
</style>

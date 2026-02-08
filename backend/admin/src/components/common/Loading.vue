<template>
  <div 
    class="loading" 
    :class="{ 'loading-fullscreen': fullscreen }"
    v-loading="loading"
    :loading-text="text"
    :loading-spinner="spinner"
    :loading-background="background"
  >
    <slot></slot>
  </div>
</template>

<script setup>
import { ref, defineProps, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  text: {
    type: String,
    default: '加载中...'
  },
  fullscreen: {
    type: Boolean,
    default: false
  },
  spinner: {
    type: String,
    default: ''
  },
  background: {
    type: String,
    default: 'rgba(0, 0, 0, 0.7)'
  }
})

const loading = ref(props.modelValue)

watch(
  () => props.modelValue,
  (newValue) => {
    loading.value = newValue
  }
)
</script>

<style scoped>
.loading {
  position: relative;
}

.loading-fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
}
</style>
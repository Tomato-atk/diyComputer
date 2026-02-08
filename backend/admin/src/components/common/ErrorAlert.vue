<template>
  <div class="error-alert">
    <el-alert
      :title="message"
      type="error"
      show-icon
      :closable="false"
    >
      <template #default>
        <el-button v-if="showRetry" type="primary" size="small" @click="$emit('retry')">重试</el-button>
        <el-button size="small" @click="$emit('close')">关闭</el-button>
      </template>
    </el-alert>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
  message: {
    type: String,
    required: true
  },
  showRetry: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['retry', 'close'])
</script>

<style scoped>
.error-alert {
  margin-bottom: 20px;
}
</style>
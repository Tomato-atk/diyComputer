<template>
  <div class="top-nav">
    <div class="nav-left">
      <h3>{{ title }}</h3>
    </div>
    <div class="nav-right">
      <slot name="actions"></slot>
      <span class="admin-info">欢迎，{{ adminUser?.username }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import ApiService from '../../services/ApiService.js'

const props = defineProps({
  title: {
    type: String,
    required: true
  }
})

const adminUser = ref(null)

// 获取当前登录的管理员用户信息
const fetchAdminUser = () => {
  adminUser.value = ApiService.getAdminUser()
}

onMounted(() => {
  fetchAdminUser()
})
</script>

<style scoped>
.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  margin-bottom: 30px;
}

.top-nav h3 {
  font-size: 20px;
  margin: 0;
  color: #333;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.admin-info {
  font-size: 14px;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .top-nav {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .nav-right {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
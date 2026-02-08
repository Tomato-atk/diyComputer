<template>
  <div class="sidebar">
    <div class="sidebar-header">
      <h2>后台管理</h2>
    </div>
    <div class="sidebar-menu">
      <router-link to="/dashboard" class="menu-item" :class="{ active: currentRoute === '/dashboard' }">
        <i class="el-icon-s-home"></i>
        <span>仪表盘</span>
      </router-link>
      <router-link to="/users" class="menu-item" :class="{ active: currentRoute === '/users' }">
        <i class="el-icon-user"></i>
        <span>用户管理</span>
      </router-link>
      <router-link to="/hardware" class="menu-item" :class="{ active: currentRoute === '/hardware' }">
        <i class="el-icon-s-grid"></i>
        <span>硬件管理</span>
      </router-link>
      <router-link to="/orders" class="menu-item" :class="{ active: currentRoute === '/orders' }">
        <i class="el-icon-s-order"></i>
        <span>订单管理</span>
      </router-link>
      <div class="menu-item logout" @click="logout">
        <i class="el-icon-switch-button"></i>
        <span>退出登录</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import ApiService from '../services/ApiService.js'

const router = useRouter()
const route = useRoute()

const currentRoute = ref('/dashboard')

const updateCurrentRoute = () => {
  currentRoute.value = route.path
}

// 退出登录
const logout = () => {
  // 清除本地存储的登录状态
  ApiService.clearAdminUser()
  
  // 清除浏览器历史记录，使用 replace 方法确保用户不能通过后退按钮回到页面
  router.replace('/login')
  
  // 可选：添加额外的历史记录清理，确保用户无法通过任何方式回到之前的页面
  window.history.pushState(null, '', '/admin/login')
  window.history.back()
  window.history.forward()
}

onMounted(() => {
  updateCurrentRoute()
  // 监听路由变化
  router.afterEach(() => {
    updateCurrentRoute()
  })
})
</script>

<style scoped>
.sidebar {
  width: 250px;
  background-color: #333;
  color: #fff;
  height: 100vh;
  position: fixed;
  overflow-y: auto;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid #555;
}

.sidebar-header h2 {
  font-size: 20px;
  margin: 0;
}

.sidebar-menu {
  padding: 20px 0;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px 20px;
  color: #fff;
  text-decoration: none;
  transition: all 0.3s ease;
  cursor: pointer;
}

.menu-item:hover,
.menu-item.active {
  background-color: #555;
  border-left: 4px solid #f00;
}

.menu-item i {
  font-size: 18px;
}

.menu-item.logout {
  margin-top: 20px;
  border-top: 1px solid #555;
  padding-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sidebar {
    width: 200px;
  }
}

@media (max-width: 480px) {
  .sidebar {
    width: 100%;
    height: auto;
    position: relative;
  }
  
  .sidebar-menu {
    display: flex;
    overflow-x: auto;
    padding: 10px 0;
  }
  
  .menu-item {
    white-space: nowrap;
    border-left: none;
    border-bottom: 4px solid transparent;
  }
  
  .menu-item:hover,
  .menu-item.active {
    border-left: none;
    border-bottom: 4px solid #f00;
  }
  
  .menu-item.logout {
    border-top: none;
    margin-top: 0;
    padding-top: 15px;
  }
}
</style>
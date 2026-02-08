<template>
  <div class="header">
    <!-- 导航栏 -->
    <nav class="navbar">
      <div class="container">
        <div class="logo">
          <router-link to="/" class="logo-link">
            <h1>电脑DIY装配选配系统</h1>
          </router-link>
        </div>
        <div class="nav-menu">
          <router-link to="/" class="nav-item" exact>首页</router-link>
          <router-link to="/assembly" class="nav-item">装配选配</router-link>
          <template v-if="currentUser">
            <div class="nav-item user-info">
              <span class="username">{{ currentUser.username }}</span>
              <span class="logout" @click="logout">退出</span>
            </div>
          </template>
          <template v-else>
            <router-link to="/login" class="nav-item login-btn">登录</router-link>
          </template>
        </div>
      </div>
    </nav>
    
    <!-- 页面标题 (如果提供了 title) -->
    <div v-if="title" class="page-header">
      <div class="container">
        <h1>{{ title }}</h1>
        <p v-if="subtitle">{{ subtitle }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  subtitle: {
    type: String,
    default: ''
  }
})

const router = useRouter()
const currentUser = ref(null)

// 从本地存储获取用户信息
const getUserFromLocalStorage = () => {
  try {
    const userStr = localStorage.getItem('currentUser')
    if (userStr) {
      currentUser.value = JSON.parse(userStr)
    }
  } catch (error) {
    console.error('从本地存储获取用户信息失败:', error)
    currentUser.value = null
  }
}

// 退出登录
const logout = () => {
  localStorage.removeItem('currentUser')
  currentUser.value = null
  router.push('/')
}

// 组件挂载时获取用户信息
onMounted(() => {
  getUserFromLocalStorage()
})
</script>

<style scoped>
.header {
  width: 100%;
}

/* 导航栏样式 */
.navbar {
  background-color: #333;
  color: #fff;
  padding: 16px 0;
  position: sticky;
  top: 0;
  z-index: 1000;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.container {
  width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.logo {
  flex-shrink: 0;
}

.logo-link {
  text-decoration: none;
  color: #fff;
}

.logo h1 {
  font-size: 24px;
  margin: 0;
  font-weight: 700;
  color: #fff;
  transition: color 0.3s ease;
}

.logo h1:hover {
  color: #409eff;
}

.navbar .container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-menu {
  display: flex;
  align-items: center;
  gap: 20px;
}

.nav-item {
  color: #fff;
  text-decoration: none;
  font-size: 16px;
  padding: 8px 16px;
  border-radius: 4px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
}

.nav-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: #409eff;
}

.nav-item.router-link-active {
  background-color: rgba(64, 158, 255, 0.2);
  color: #409eff;
  font-weight: 600;
}

.login-btn {
  background-color: #409eff;
  color: #fff;
  font-weight: 600;
}

.login-btn:hover {
  background-color: #66b1ff;
  color: #fff;
}

/* 用户信息样式 */
.user-info {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 16px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}

.username {
  font-weight: 600;
  color: #409eff;
  font-size: 16px;
}

.logout {
  font-size: 14px;
  color: #ccc;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.logout:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: #fff;
}

/* 页面标题样式 */
.page-header {
  background-color: #f8f9fa;
  padding: 40px 0;
  border-bottom: 1px solid #e9ecef;
  margin-bottom: 30px;
}

.page-header h1 {
  font-size: 32px;
  color: #303133;
  margin: 0 0 8px 0;
  font-weight: 700;
}

.page-header p {
  font-size: 16px;
  color: #606266;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .container {
    width: 90%;
  }
}

@media (max-width: 768px) {
  .navbar .container {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .nav-menu {
    flex-wrap: wrap;
    gap: 10px;
  }
  
  .nav-item {
    font-size: 14px;
    padding: 6px 12px;
  }
  
  .logo h1 {
    font-size: 20px;
  }
  
  .page-header {
    padding: 30px 0;
  }
  
  .page-header h1 {
    font-size: 24px;
  }
  
  .page-header p {
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .navbar {
    padding: 12px 0;
  }
  
  .logo h1 {
    font-size: 18px;
  }
  
  .nav-menu {
    width: 100%;
    justify-content: space-between;
  }
  
  .nav-item {
    font-size: 12px;
    padding: 4px 8px;
  }
  
  .user-info {
    gap: 8px;
    padding: 6px 12px;
  }
  
  .username {
    font-size: 14px;
  }
  
  .logout {
    font-size: 12px;
  }
}
</style>
<template>
  <div class="header">
    <!-- 主导航栏 -->
    <nav class="navbar">
      <div class="container">
        <!-- Logo区域 -->
        <div class="logo">
          <router-link to="/" class="logo-link">
            <h1>电脑DIY装配系统</h1>
          </router-link>
        </div>
        
        <!-- 导航菜单 -->
        <div class="nav-menu">
          <router-link to="/" class="nav-item" exact>首页</router-link>
          <router-link to="/assembly" class="nav-item">装配选配</router-link>
          
          <template v-if="currentUser">
            <div class="user-section">
              <div class="user-avatar">{{ currentUser.username.charAt(0).toUpperCase() }}</div>
              <div class="user-dropdown">
                <router-link to="/profile" class="dropdown-item">个人资料</router-link>
                <div class="dropdown-item logout" @click="logout">退出登录</div>
              </div>
            </div>
          </template>
          <template v-else>
            <router-link to="/login" class="nav-btn login-btn">登录</router-link>
            <router-link to="/register" class="nav-btn signup-btn">注册</router-link>
          </template>
        </div>
        
        <!-- 移动端菜单按钮 -->
        <div class="mobile-menu-toggle" @click="toggleMobileMenu">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
      
      <!-- 移动端菜单 -->
      <div v-show="showMobileMenu" class="mobile-menu">
        <router-link to="/" class="mobile-nav-item" @click="closeMobileMenu">首页</router-link>
        <router-link to="/assembly" class="mobile-nav-item" @click="closeMobileMenu">装配选配</router-link>
        <router-link to="/plans" class="mobile-nav-item" @click="closeMobileMenu">装机方案</router-link>
        <template v-if="currentUser">
          <router-link to="/profile" class="mobile-nav-item" @click="closeMobileMenu">个人资料</router-link>
          <router-link to="/configs" class="mobile-nav-item" @click="closeMobileMenu">我的配置</router-link>
          <div class="mobile-nav-item logout" @click="logout">退出登录</div>
        </template>
        <template v-else>
          <router-link to="/login" class="mobile-nav-item" @click="closeMobileMenu">登录</router-link>
          <router-link to="/register" class="mobile-nav-item" @click="closeMobileMenu">注册</router-link>
        </template>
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
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../store/user.js'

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
const userStore = useUserStore()
const showMobileMenu = ref(false)

// 计算属性获取当前用户
const currentUser = computed(() => userStore.user)

// 退出登录
const logout = () => {
  userStore.logout()
  closeMobileMenu()
  router.push('/')
}

// 切换移动端菜单
const toggleMobileMenu = () => {
  showMobileMenu.value = !showMobileMenu.value
}

// 关闭移动端菜单
const closeMobileMenu = () => {
  showMobileMenu.value = false
}

// 组件挂载时初始化用户状态
onMounted(() => {
  userStore.init()
})
</script>

<style scoped>
.header {
  width: 100%;
}

/* 导航栏样式 */
.navbar {
  background: linear-gradient(135deg, #2c3e50 0%, #1a2a3a 100%);
  color: #fff;
  padding: 16px 0;
  position: sticky;
  top: 0;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.container {
  width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* Logo样式 */
.logo {
  display: flex;
  align-items: center;
}

.logo-link {
  display: flex;
  align-items: center;
  text-decoration: none;
  color: #fff;
}

.logo-icon {
  font-size: 28px;
  margin-right: 12px;
}

.logo h1 {
  font-size: 22px;
  font-weight: 700;
  margin: 0;
  letter-spacing: 0.5px;
  background: linear-gradient(90deg, #409eff, #64b5f6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.navbar .container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-menu {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* 导航项样式 */
.nav-item {
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  transition: all 0.3s ease;
  background: transparent;
}

.nav-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.nav-item.router-link-active {
  background-color: #409eff;
  color: white;
  font-weight: 600;
  box-shadow: 0 4px 8px rgba(64, 158, 255, 0.3);
}

/* 按钮样式 */
.nav-btn {
  text-decoration: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-weight: 600;
  transition: all 0.3s ease;
  display: inline-block;
  text-align: center;
  font-size: 15px;
}

.login-btn {
  background-color: transparent;
  color: #409eff;
  border: 2px solid #409eff;
}

.login-btn:hover {
  background-color: rgba(64, 158, 255, 0.1);
  color: #66b1ff;
}

.signup-btn {
  background: linear-gradient(90deg, #409eff, #66b1ff);
  color: #fff;
  border: 2px solid #409eff;
}

.signup-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(64, 158, 255, 0.4);
  background: linear-gradient(90deg, #66b1ff, #409eff);
}

/* 用户信息区域 */
.user-section {
  position: relative;
  display: flex;
  align-items: center;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #409eff, #64b5f6);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 14px;
  cursor: pointer;
}

.user-dropdown {
  position: absolute;
  top: 50px;
  right: 0;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
  min-width: 180px;
  overflow: hidden;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-10px);
  transition: all 0.3s ease;
  z-index: 100;
}

.user-section:hover .user-dropdown {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.dropdown-item {
  display: block;
  padding: 12px 20px;
  color: #333;
  text-decoration: none;
  font-size: 15px;
  transition: all 0.2s ease;
}

.dropdown-item:hover {
  background-color: #f5f7fa;
  color: #409eff;
}

.logout {
  color: #f56c6c !important;
  cursor: pointer;
}

.logout:hover {
  background-color: #fef0ef !important;
  color: #f78989 !important;
}

/* 页面标题样式 */
.page-header {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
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

/* 移动端菜单按钮 */
.mobile-menu-toggle {
  display: none;
  flex-direction: column;
  cursor: pointer;
  padding: 4px;
}

.mobile-menu-toggle span {
  width: 25px;
  height: 3px;
  background-color: #fff;
  margin: 3px 0;
  transition: 0.3s;
  border-radius: 2px;
}

/* 移动端菜单 */
.mobile-menu {
  display: none;
  background: #2c3e50;
  padding: 10px 0;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
}

.mobile-nav-item {
  display: block;
  padding: 12px 20px;
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
  font-size: 16px;
  transition: all 0.3s ease;
  border-left: 3px solid transparent;
}

.mobile-nav-item:hover,
.mobile-nav-item.router-link-active {
  background-color: rgba(255, 255, 255, 0.1);
  color: #409eff;
  border-left: 3px solid #409eff;
}

.logout.mobile-nav-item {
  color: #f56c6c !important;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .container {
    width: 95%;
  }
}

@media (max-width: 768px) {
  .nav-menu {
    display: none;
  }
  
  .mobile-menu-toggle {
    display: flex;
  }
  
  .mobile-menu {
    display: block;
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
  
  .logo-icon {
    font-size: 24px;
    margin-right: 8px;
  }
  
  .page-header {
    padding: 25px 0;
  }
  
  .page-header h1 {
    font-size: 22px;
  }
}
</style>
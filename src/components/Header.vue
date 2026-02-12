<template>
  <header class="header-wrapper">
    <!-- 主导航栏 -->
    <nav class="navbar" :class="{ 'navbar-scrolled': isScrolled }">
      <div class="container nav-container">
        <!-- Logo区域 -->
        <router-link to="/" class="logo">
          <el-icon :size="28" color="#f56c6c">
            <Monitor />
          </el-icon>
          <h1>电脑DIY装配系统</h1>
        </router-link>

        <!-- 桌面端导航菜单 -->
        <div class="nav-menu">
          <router-link to="/" class="nav-item">首页</router-link>
          <router-link to="/assembly" class="nav-item">装配选配</router-link>
          <router-link to="/plans" class="nav-item">推荐方案</router-link>

          <div class="divider"></div>

          <template v-if="currentUser">
            <el-dropdown trigger="click" @command="handleCommand">
              <div class="user-profile">
                <el-avatar :size="32" class="avatar">
                  {{ currentUser.username.charAt(0).toUpperCase() }}
                </el-avatar>
                <span class="username">{{ currentUser.nickname || currentUser.username }}</span>
                <el-icon>
                  <ArrowDown />
                </el-icon>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="profile" :icon="User">个人中心</el-dropdown-item>
                  <el-dropdown-item command="orders" :icon="Ticket">我的订单</el-dropdown-item>
                  <el-dropdown-item divided command="logout" :icon="SwitchButton" class="logout-cmd">
                    退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
          <template v-else>
            <div class="auth-btns">
              <el-button link class="login-btn" @click="router.push('/login')">登录</el-button>
              <el-button type="danger" class="signup-btn" @click="router.push('/register')">立即注册</el-button>
            </div>
          </template>
        </div>

        <!-- 移动端触发器 -->
        <div class="mobile-toggle" @click="showMobileMenu = true">
          <el-icon :size="24">
            <MenuIcon />
          </el-icon>
        </div>
      </div>
    </nav>

    <!-- 移动端侧边抽屉 -->
    <el-drawer v-model="showMobileMenu" direction="rtl" size="280px" :with-header="false" custom-class="mobile-drawer">
      <div class="drawer-content">
        <div class="drawer-header">
          <el-icon :size="24" color="#f56c6c">
            <Monitor />
          </el-icon>
          <span>菜单导航</span>
        </div>
        <div class="drawer-menu">
          <router-link to="/" class="drawer-item" @click="showMobileMenu = false">首页</router-link>
          <router-link to="/assembly" class="drawer-item" @click="showMobileMenu = false">装配选配</router-link>
          <router-link to="/plans" class="drawer-item" @click="showMobileMenu = false">推荐方案</router-link>

          <el-divider />

          <template v-if="currentUser">
            <router-link to="/profile" class="drawer-item" @click="showMobileMenu = false">个人资料</router-link>
            <div class="drawer-item logout" @click="handleLogout">退出登录</div>
          </template>
          <template v-else>
            <router-link to="/login" class="drawer-item" @click="showMobileMenu = false">登录账户</router-link>
            <router-link to="/register" class="drawer-item" @click="showMobileMenu = false">注册新用户</router-link>
          </template>
        </div>
      </div>
    </el-drawer>

    <!-- 页面子标题区域 -->
    <div v-if="title" class="sub-header">
      <div class="container sub-container">
        <div class="title-content">
          <h1>{{ title }}</h1>
          <p v-if="subtitle">{{ subtitle }}</p>
        </div>
        <el-breadcrumb separator="/" class="breadcrumb">
          <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item>{{ title }}</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import {
  Monitor, User, Ticket, SwitchButton,
  ArrowDown, Menu as MenuIcon
} from '@element-plus/icons-vue'
import { useUserStore } from '../store/user.js'

const props = defineProps({
  title: String,
  subtitle: String
})

const router = useRouter()
const userStore = useUserStore()
const showMobileMenu = ref(false)
const isScrolled = ref(false)

const currentUser = computed(() => userStore.user)

// 滚动监听
const handleScroll = () => {
  isScrolled.value = window.scrollY > 20
}

const handleCommand = (command) => {
  if (command === 'logout') {
    handleLogout()
  } else if (command === 'profile') {
    router.push('/profile')
  } else if (command === 'orders') {
    router.push('/profile') // 假设在个人中心内
  }
}

const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logout()
    showMobileMenu.value = false
    ElMessage.success('已安全退出')
    router.push('/')
  }).catch(() => { })
}

onMounted(() => {
  userStore.init()
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.header-wrapper {
  width: 100%;
}

.navbar {
  background-color: #1a1a1a;
  height: 72px;
  display: flex;
  align-items: center;
  position: sticky;
  top: 0;
  z-index: 1000;
  transition: all 0.3s;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.navbar-scrolled {
  height: 64px;
  background-color: rgba(26, 26, 26, 0.95);
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.nav-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

/* Logo */
.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
}

.logo h1 {
  font-size: 20px;
  font-weight: 700;
  margin: 0;
  color: #fff;
  letter-spacing: 0.5px;
}

/* 菜单 */
.nav-menu {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-item {
  color: #a3acb9;
  text-decoration: none;
  padding: 8px 16px;
  font-size: 15px;
  font-weight: 500;
  transition: all 0.3s;
  border-radius: 6px;
}

.nav-item:hover {
  color: #fff;
  background-color: rgba(255, 255, 255, 0.05);
}

.nav-item.router-link-active {
  color: #f56c6c;
  font-weight: 600;
}

.divider {
  width: 1px;
  height: 20px;
  background-color: rgba(255, 255, 255, 0.1);
  margin: 0 12px;
}

/* 用户 */
.user-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 8px;
  transition: 0.3s;
}

.user-profile:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

.avatar {
  background-color: #f56c6c;
  color: #fff;
  font-weight: bold;
}

.username {
  font-size: 14px;
  color: #eee;
}

.logout-cmd {
  color: #f56c6c !important;
}

/* 按钮 */
.auth-btns {
  display: flex;
  align-items: center;
  gap: 12px;
}

.login-btn {
  color: #eee !important;
}

.signup-btn {
  font-weight: 600;
  border-radius: 8px;
}

/* 子头部 */
.sub-header {
  background: linear-gradient(135deg, #f8f9fa 0%, #eef2f7 100%);
  padding: 48px 0;
  border-bottom: 1px solid #e4e7ed;
}

.sub-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title-content h1 {
  font-size: 32px;
  color: #1a1a1a;
  margin: 0 0 8px;
  font-weight: 800;
}

.title-content p {
  font-size: 16px;
  color: #606266;
  margin: 0;
}

/* 移动端 */
.mobile-toggle {
  display: none;
  color: #fff;
  cursor: pointer;
}

.drawer-header {
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid #f0f0f0;
  font-weight: bold;
}

.drawer-menu {
  padding: 12px 0;
}

.drawer-item {
  display: block;
  padding: 16px 24px;
  color: #333;
  text-decoration: none;
  font-size: 16px;
  transition: 0.3s;
}

.drawer-item:active {
  background-color: #f5f7fa;
}

.drawer-item.logout {
  color: #f56c6c;
}

@media (max-width: 992px) {
  .nav-menu {
    display: none;
  }

  .mobile-toggle {
    display: block;
  }

  .sub-container {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }
}
</style>
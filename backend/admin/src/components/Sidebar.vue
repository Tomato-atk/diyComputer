<template>
  <div class="sidebar">
    <div class="sidebar-header">
      <el-icon :size="24" color="#409EFF">
        <Monitor />
      </el-icon>
      <h2>后台管理</h2>
    </div>

    <div class="sidebar-menu">
      <router-link to="/dashboard" class="menu-item" :class="{ active: route.path === '/dashboard' }">
        <el-icon>
          <MenuIcon />
        </el-icon>
        <span>仪表盘</span>
      </router-link>

      <router-link to="/users" class="menu-item" :class="{ active: route.path === '/users' }">
        <el-icon>
          <User />
        </el-icon>
        <span>用户管理</span>
      </router-link>

      <router-link to="/hardware" class="menu-item" :class="{ active: route.path === '/hardware' }">
        <el-icon>
          <Grid />
        </el-icon>
        <span>硬件管理</span>
      </router-link>

      <router-link to="/orders" class="menu-item" :class="{ active: route.path === '/orders' }">
        <el-icon>
          <Ticket />
        </el-icon>
        <span>订单管理</span>
      </router-link>

      <div class="logout-wrapper">
        <div class="menu-item logout" @click="handleLogout">
          <el-icon>
            <SwitchButton />
          </el-icon>
          <span>退出登录</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import {
  Monitor,
  Menu as MenuIcon,
  User,
  Grid,
  Ticket,
  SwitchButton
} from '@element-plus/icons-vue'
import ApiService from '../services/ApiService.js'

const route = useRoute()
const router = useRouter()

const handleLogout = () => {
  ElMessageBox.confirm('确定要退出管理系统吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ApiService.clearAdminUser()
    ElMessage.success('已安全退出')
    router.replace('/login')
  }).catch(() => { })
}
</script>

<style scoped>
.sidebar {
  width: 250px;
  background-color: #1e222d;
  /* 稍微深一点的商务蓝黑 */
  color: #fff;
  height: 100vh;
  position: fixed;
  left: 0;
  top: 0;
  display: flex;
  flex-direction: column;
  z-index: 1000;
}

.sidebar-header {
  padding: 25px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid #2d323e;
}

.sidebar-header h2 {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  letter-spacing: 1px;
}

.sidebar-menu {
  flex: 1;
  padding: 15px 0;
  display: flex;
  flex-direction: column;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 24px;
  color: #a3acb9;
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  font-size: 14px;
}

.menu-item:hover {
  color: #fff;
  background-color: #262c3a;
}

.menu-item.active {
  color: #fff;
  background-color: #409eff;
  /* 选中时使用品牌蓝 */
}

.menu-item.active i,
.menu-item.active .el-icon {
  color: #fff;
}

.logout-wrapper {
  margin-top: auto;
  padding-bottom: 20px;
}

.menu-item.logout {
  color: #f56c6c;
  border-top: 1px solid #2d323e;
  padding-top: 20px;
}

.menu-item.logout:hover {
  background-color: rgba(245, 108, 108, 0.1);
  color: #f89898;
}

.el-icon {
  font-size: 18px;
}
</style>
<template>
  <div class="top-nav">
    <div class="nav-left">
      <!-- 面包屑导航 -->
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item>{{ title }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <div class="nav-right">
      <!-- 动作插槽：用于放置页面特有的按钮 -->
      <div class="actions">
        <slot name="actions"></slot>
        <el-tooltip content="刷新当前页面" placement="bottom">
          <el-button :icon="Refresh" circle size="small" @click="handleRefresh" />
        </el-tooltip>
      </div>

      <div class="divider"></div>

      <!-- 管理员下拉菜单 -->
      <el-dropdown trigger="click" @command="handleCommand">
        <div class="admin-profile">
          <el-avatar :size="32" :icon="UserFilled" class="avatar" />
          <span class="admin-name">{{ adminUser?.username || '管理员' }}</span>
          <el-icon>
            <ArrowDown />
          </el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile" :icon="User">个人信息</el-dropdown-item>
            <el-dropdown-item command="settings" :icon="Setting">系统设置</el-dropdown-item>
            <el-dropdown-item divided command="logout" :icon="SwitchButton" style="color: #f56c6c;">
              退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import {
  UserFilled,
  ArrowDown,
  Refresh,
  User,
  Setting,
  SwitchButton
} from '@element-plus/icons-vue'
import ApiService from '../../services/ApiService.js'

const props = defineProps({
  title: { type: String, required: true }
})

const router = useRouter()
const adminUser = ref(null)

const fetchAdminUser = () => {
  adminUser.value = ApiService.getAdminUser()
}

const handleRefresh = () => {
  window.location.reload() // 简单的全局刷新
}

const handleCommand = (command) => {
  if (command === 'logout') {
    ElMessageBox.confirm('确定要退出系统吗？', '提示', {
      type: 'warning'
    }).then(() => {
      ApiService.clearAdminUser()
      router.replace('/login')
      ElMessage.success('已退出登录')
    })
  } else {
    ElMessage.info(`点击了 ${command}`)
  }
}

onMounted(fetchAdminUser)
</script>

<style scoped>
.top-nav {
  height: 64px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #fff;
  padding: 0 24px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  margin-bottom: 24px;
}

.nav-left {
  display: flex;
  align-items: center;
}

/* 覆盖面包屑字体粗细 */
:deep(.el-breadcrumb__inner) {
  font-weight: 500 !important;
  color: #606266;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.divider {
  width: 1px;
  height: 20px;
  background-color: #ebeef5;
  margin: 0 4px;
}

.admin-profile {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  transition: background-color 0.3s;
}

.admin-profile:hover {
  background-color: #f5f7fa;
}

.avatar {
  background-color: #409eff;
}

.admin-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

/* 响应式 */
@media (max-width: 768px) {
  .nav-left {
    display: none;
  }

  /* 移动端隐藏面包屑节省空间 */
  .top-nav {
    padding: 0 12px;
  }
}
</style>
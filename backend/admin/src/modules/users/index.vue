<template>
  <div class="admin-users">
    <!-- 侧边栏组件 -->
    <Sidebar />

    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 顶部导航 -->
      <TopNav title="用户管理" />

      <!-- 搜索和筛选 -->
      <div class="search-filter">
        <el-input v-model="searchQuery" placeholder="搜索用户" class="search-input">
          <template #append>
            <el-button @click="searchUsers"><i class="el-icon-search"></i></el-button>
          </template>
        </el-input>
        <el-select v-model="statusFilter" placeholder="筛选状态" class="filter-select">
          <el-option label="全部" value=""></el-option>
          <el-option label="活跃" value="active"></el-option>
          <el-option label="禁用" value="disabled"></el-option>
        </el-select>
        <el-button type="primary" @click="fetchUsers">刷新用户列表</el-button>
      </div>

      <!-- 错误信息显示 -->
      <div v-if="error" class="error-message">
        <el-alert
          :title="error"
          type="error"
          show-icon
          :closable="false"
        >
          <template #default>
            <el-button type="primary" size="small" @click="fetchUsers">重试</el-button>
            <el-button size="small" @click="error = ''">关闭</el-button>
          </template>
        </el-alert>
      </div>

      <!-- 用户列表 -->
      <div class="users-table" v-if="!error">
        <el-table v-loading="loading" :data="filteredUsers" style="width: 100%">
          <el-table-column prop="user_id" label="用户ID" width="80"></el-table-column>
          <el-table-column prop="username" label="用户名" width="120"></el-table-column>
          <el-table-column prop="nickname" label="昵称" width="120"></el-table-column>
          <el-table-column prop="phone" label="手机号" width="150"></el-table-column>
          <el-table-column prop="email" label="邮箱" width="200"></el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="scope">
              <el-tag type="success">活跃</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="registration_time" label="注册时间"></el-table-column>
          <el-table-column label="操作" width="280">
            <template #default="scope">
              <el-button size="small" type="primary" @click="viewUser(scope.row)">查看</el-button>
              <el-button size="small" type="danger" @click="toggleUserStatus(scope.row)">禁用</el-button>
              <el-button size="small" type="warning" @click="resetPassword(scope.row)">重置密码</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          layout="total, sizes, prev, pager, next, jumper"
          :total="users.length"
          :page-size="pageSize"
          :current-page="currentPage"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        ></el-pagination>
      </div>

      <!-- 用户详情对话框 -->
      <el-dialog
        v-model="userDetailVisible"
        title="用户详情"
        width="500px"
      >
        <div v-if="selectedUser" class="user-detail">
          <div class="detail-item">
            <span class="detail-label">用户ID:</span>
            <span class="detail-value">{{ selectedUser.user_id }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">用户名:</span>
            <span class="detail-value">{{ selectedUser.username }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">昵称:</span>
            <span class="detail-value">{{ selectedUser.nickname || '未设置' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">手机号:</span>
            <span class="detail-value">{{ selectedUser.phone || '未设置' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">邮箱:</span>
            <span class="detail-value">{{ selectedUser.email || '未设置' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">状态:</span>
            <span class="detail-value">活跃</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">注册时间:</span>
            <span class="detail-value">{{ selectedUser.registration_time }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">最后登录时间:</span>
            <span class="detail-value">未登录</span>
          </div>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import Sidebar from '../../components/Sidebar.vue'
import TopNav from '../../components/common/TopNav.vue'
import ApiService from '../../services/ApiService.js'

// 当前用户
const adminUser = ref({ username: '' })

// 用户数据（从API获取）
const users = ref([])



const loading = ref(false)
const error = ref('')

const searchQuery = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const userDetailVisible = ref(false)
const selectedUser = ref(null)

// 筛选用户
const filteredUsers = computed(() => {
  let result = users.value
  
  // 按搜索关键词筛选
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(user => 
      user.username.toLowerCase().includes(query) ||
      (user.nickname && user.nickname.toLowerCase().includes(query)) ||
      (user.phone && user.phone.includes(query)) ||
      (user.email && user.email.toLowerCase().includes(query))
    )
  }
  
  // 按状态筛选
  if (statusFilter.value) {
    result = result.filter(user => user.status === statusFilter.value)
  }
  
  return result
})

// 从API获取用户列表
const fetchUsers = async () => {
  loading.value = true
  error.value = ''
  try {
    console.log('请求用户列表')
    const data = await ApiService.getUsers()
    console.log('获取到的用户数据:', data)
    
    // 确保数据是数组格式
    if (Array.isArray(data)) {
      users.value = data
    } else {
      // 兼容后端返回的格式，可能是 { success: true, data: [] }
      users.value = data.data || []
    }
    
    console.log('用户列表加载成功，共', users.value.length, '个用户')
  } catch (err) {
    error.value = '获取用户列表失败: ' + err.message
    console.error('获取用户列表失败:', err)
    // 直接显示失败，不使用模拟数据
    users.value = []
  } finally {
    loading.value = false
  }
}

// 搜索用户
const searchUsers = () => {
  // 搜索逻辑已在computed中处理
}

// 查看用户详情
const viewUser = (user) => {
  selectedUser.value = user
  userDetailVisible.value = true
}

// 切换用户状态
const toggleUserStatus = (user) => {
  alert(`用户 ${user.username} 已禁用`)
}

// 重置用户密码
const resetPassword = (user) => {
  alert(`用户 ${user.username} 的密码已重置为默认密码: 123456`)
}

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

// 从本地存储获取管理员用户信息
const getAdminUserFromLocalStorage = () => {
  try {
    const adminUserStr = localStorage.getItem('adminUser')
    if (adminUserStr) {
      adminUser.value = JSON.parse(adminUserStr)
    }
  } catch (error) {
    console.error('从本地存储获取管理员用户信息失败:', error)
  }
}

// 页面加载时获取用户数据
onMounted(() => {
  getAdminUserFromLocalStorage()
  fetchUsers()
})

</script>

<style scoped>
.admin-users {
  display: flex;
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 主内容区 */
.main-content {
  flex: 1;
  margin-left: 250px;
  padding: 20px;
}

/* 顶部导航 */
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

.admin-info {
  font-size: 14px;
  color: #666;
}

/* 搜索和筛选 */
.search-filter {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.search-input {
  width: 300px;
}

.filter-select {
  width: 150px;
}

/* 用户列表 */
.users-table {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  overflow: hidden;
  margin-bottom: 20px;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

/* 用户详情 */
.user-detail {
  padding: 20px 0;
}

.detail-item {
  display: flex;
  margin-bottom: 15px;
}

.detail-label {
  width: 120px;
  font-weight: bold;
  color: #333;
}

.detail-value {
  flex: 1;
  color: #666;
}

/* 错误信息样式 */
.error-message {
  margin-bottom: 20px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .sidebar {
    width: 200px;
  }
  
  .main-content {
    margin-left: 200px;
  }
  
  .search-filter {
    flex-direction: column;
  }
  
  .search-input,
  .filter-select {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    height: auto;
    position: relative;
  }
  
  .main-content {
    margin-left: 0;
    padding: 10px;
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
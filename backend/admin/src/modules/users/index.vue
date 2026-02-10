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
        <el-input v-model="searchQuery" placeholder="搜索用户名，昵称或手机号" class="search-input" clearable />
        <el-select v-model="statusFilter" placeholder="筛选状态" class="filter-select">
          <el-option label="全部" value=""></el-option>
          <el-option label="活跃" value="active"></el-option>
          <el-option label="禁用" value="disabled"></el-option>
        </el-select>
        <el-button type="primary" @click="fetchUsers">刷新用户列表</el-button>
      </div>

      <!-- 错误信息显示 -->
      <div v-if="error" class="error-message">
        <el-alert :title="error" type="error" show-icon :closable="false">
          <template #default>
            <el-button type="primary" size="small" @click="fetchUsers">重试</el-button>
            <el-button size="small" @click="error = ''">关闭</el-button>
          </template>
        </el-alert>
      </div>

      <!-- 用户列表 -->
      <div class="users-table" v-if="!error">
        <el-table v-if="!loading && paginatedUsers.length > 0" v-loading="loading" :data="paginatedUsers"
          style="width: 100%">
          <el-table-column prop="user_id" label="用户ID" width="80"></el-table-column>
          <el-table-column prop="username" label="用户名" width="120"></el-table-column>
          <el-table-column prop="nickname" label="昵称" width="120"></el-table-column>
          <el-table-column prop="phone" label="手机号" width="150"></el-table-column>
          <el-table-column prop="email" label="邮箱" width="200"></el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
                {{ scope.row.status === 'active' ? '活跃' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="注册时间">
            <template #default="scope">
              {{ formatDateTime(scope.row.registration_time) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template #default="scope">
              <el-button size="small" type="primary" @click="viewUser(scope.row)">查看</el-button>
              <el-button size="small" :type="scope.row.status === 'active' ? 'danger' : 'success'"
                @click="toggleUserStatus(scope.row)">
                {{ scope.row.status === 'active' ? '禁用' : '激活' }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <!-- 没有用户时的提示 -->
        <div v-else-if="!loading && paginatedUsers.length === 0" class="no-users">
          <el-empty description="暂无用户数据" />
        </div>
      </div>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination layout="total, sizes, prev, pager, next, jumper" :total="filteredUsers.length"
          :page-size="pageSize" :current-page="currentPage" @size-change="handleSizeChange"
          @current-change="handleCurrentChange"></el-pagination>
      </div>

      <!-- 用户详情对话框 -->
      <el-dialog v-model="userDetailVisible" title="用户详情" width="500px">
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
            <span class="detail-value">{{ selectedUser.status === 'active' ? '活跃' : '禁用' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">注册时间:</span>
            <span class="detail-value">{{ formatDateTime(selectedUser.registration_time) }}</span>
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
    // 检查用户对象是否有status属性，如果没有，默认认为是活跃状态
    result = result.filter(user => {
      // 如果用户对象有status属性，使用它进行筛选
      if (user.status !== undefined) {
        return user.status === statusFilter.value
      }
      // 如果用户对象没有status属性，默认认为是活跃状态
      return statusFilter.value === 'active'
    })
  }

  return result
})

// 分页后的数据
const paginatedUsers = computed(() => {
  const startIndex = (currentPage.value - 1) * pageSize.value
  const endIndex = startIndex + pageSize.value
  return filteredUsers.value.slice(startIndex, endIndex)
})

// 从API获取用户列表
const fetchUsers = async () => {
  loading.value = true
  error.value = ''
  try {
    const data = await ApiService.getUsers()
    // 确保数据是数组格式
    users.value = Array.isArray(data) ? data : (data.data || [])
  } catch (err) {
    error.value = '获取用户列表失败: ' + err.message
    users.value = []
  } finally {
    loading.value = false
  }
}

// 查看用户详情
const viewUser = (user) => {
  selectedUser.value = user
  userDetailVisible.value = true
}

// 切换用户状态
const toggleUserStatus = async (user) => {
  try {
    // 确定新状态
    const newStatus = user.status === 'active' ? 'disabled' : 'active'

    // 调用API切换状态
    await ApiService.toggleUserStatus(user.user_id, newStatus)

    // 更新本地数据
    user.status = newStatus

    alert(`用户 ${user.username} 已${newStatus === 'active' ? '激活' : '禁用'}`)
  } catch (err) {
    console.error('切换用户状态失败:', err)
    alert('切换用户状态失败: ' + err.message)
  }
}

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return ''
  const date = new Date(dateTime)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

// 页面加载时获取用户数据
onMounted(() => {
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
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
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
  .main-content {
    margin-left: 0;
    padding: 10px;
  }
}
</style>
<template>
  <div class="admin-users">
    <Sidebar />

    <div class="main-content">
      <TopNav title="用户管理" />

      <!-- 搜索和筛选 -->
      <div class="search-filter">
        <el-input v-model="searchQuery" placeholder="搜索用户名、昵称、手机号或邮箱" class="search-input" clearable
          :prefix-icon="Search" />
        <el-select v-model="statusFilter" placeholder="筛选状态" class="filter-select" clearable>
          <el-option label="活跃" value="active" />
          <el-option label="禁用" value="disabled" />
        </el-select>
        <el-button type="primary" @click="fetchUsers" :loading="loading">刷新列表</el-button>
      </div>

      <!-- 用户列表 -->
      <div class="users-table">
        <el-table v-loading="loading" :data="paginatedUsers" style="width: 100%" border>
          <el-table-column prop="user_id" label="ID" width="70" />
          <el-table-column prop="username" label="用户名" width="120" show-overflow-tooltip />
          <el-table-column prop="nickname" label="昵称" width="120" show-overflow-tooltip>
            <template #default="{ row }">{{ row.nickname || '-' }}</template>
          </el-table-column>
          <el-table-column prop="phone" label="手机号" width="130" />
          <el-table-column prop="email" label="邮箱" min-width="180" show-overflow-tooltip />
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
                {{ row.status === 'active' ? '活跃' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="注册时间" width="180">
            <template #default="{ row }">{{ formatDateTime(row.registration_time) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <el-button size="small" @click="viewUser(row)">查看</el-button>
              <el-button size="small" :type="row.status === 'active' ? 'danger' : 'success'"
                @click="handleStatusChange(row)">
                {{ row.status === 'active' ? '禁用' : '激活' }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 分页 -->
      <el-pagination v-if="filteredUsers.length > 0" class="pagination" layout="total, prev, pager, next"
        :total="filteredUsers.length" v-model:current-page="currentPage" :page-size="pageSize" />

      <!-- 用户详情对话框 -->
      <el-dialog v-model="userDetailVisible" title="用户资料详情" width="550px" destroy-on-close>
        <div v-if="selectedUser" class="user-detail">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="用户ID">{{ selectedUser.user_id }}</el-descriptions-item>
            <el-descriptions-item label="用户名">{{ selectedUser.username }}</el-descriptions-item>
            <el-descriptions-item label="昵称">{{ selectedUser.nickname || '未设置' }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="selectedUser.status === 'active' ? 'success' : 'danger'" size="small">
                {{ selectedUser.status === 'active' ? '活跃' : '禁用' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="手机号" :span="2">{{ selectedUser.phone || '未绑定' }}</el-descriptions-item>
            <el-descriptions-item label="邮箱" :span="2">{{ selectedUser.email || '未绑定' }}</el-descriptions-item>
            <el-descriptions-item label="注册时间" :span="2">
              {{ formatDateTime(selectedUser.registration_time) }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import Sidebar from '../../components/Sidebar.vue'
import TopNav from '../../components/common/TopNav.vue'
import ApiService from '../../services/ApiService.js'

// 响应式数据
const users = ref([])
const loading = ref(false)
const searchQuery = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = 10
const userDetailVisible = ref(false)
const selectedUser = ref(null)

// 获取用户列表
const fetchUsers = async () => {
  loading.value = true
  try {
    // ApiService 已经处理了 result.data，这里直接拿到数组
    users.value = await ApiService.getUsers()
  } catch (err) {
    ElMessage.error('获取用户列表失败: ' + err.message)
  } finally {
    loading.value = false
  }
}

// 逻辑过滤
const filteredUsers = computed(() => {
  return users.value.filter(user => {
    const query = searchQuery.value.toLowerCase()
    const matchSearch = !query ||
      user.username.toLowerCase().includes(query) ||
      (user.nickname && user.nickname.toLowerCase().includes(query)) ||
      (user.phone && user.phone.includes(query)) ||
      (user.email && user.email.toLowerCase().includes(query))

    const matchStatus = !statusFilter.value || user.status === statusFilter.value
    return matchSearch && matchStatus
  })
})

const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredUsers.value.slice(start, start + pageSize)
})

// 查看详情
const viewUser = (user) => {
  selectedUser.value = user
  userDetailVisible.value = true
}

// 状态变更（增加二次确认）
const handleStatusChange = async (user) => {
  const newStatus = user.status === 'active' ? 'disabled' : 'active'
  const actionText = newStatus === 'active' ? '激活' : '禁用'

  try {
    await ElMessageBox.confirm(
      `确定要${actionText}用户 "${user.username}" 吗？`,
      '权限变更确认',
      { confirmButtonText: actionText, type: 'warning' }
    )

    await ApiService.updateUserStatus(user.user_id, newStatus)

    user.status = newStatus // 本地更新状态
    ElMessage.success(`用户 ${user.username} 已${actionText}`)
  } catch (err) {
    if (err !== 'cancel') ElMessage.error('操作失败: ' + err.message)
  }
}

// 辅助函数
const formatDateTime = (ts) => ts ? new Date(ts).toLocaleString() : '-'

onMounted(fetchUsers)
</script>

<style scoped>
.admin-users {
  display: flex;
  min-height: 100vh;
  background: #f5f7fa;
}

.main-content {
  flex: 1;
  margin-left: 250px;
  padding: 24px;
}

.search-filter {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.search-input {
  width: 280px;
}

.filter-select {
  width: 140px;
}

.users-table {
  background: #fff;
  padding: 15px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.pagination {
  margin-top: 20px;
  justify-content: flex-end;
}

.user-detail {
  padding: 10px 0;
}
</style>
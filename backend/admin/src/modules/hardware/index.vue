<template>
  <div class="admin-hardware">
    <!-- 侧边栏组件 -->
    <Sidebar />

    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 顶部导航 -->
      <TopNav title="硬件管理" />

      <!-- 搜索和筛选 -->
      <div class="search-filter">
        <el-input v-model="searchQuery" placeholder="搜索硬件型号或品牌" class="search-input">
          <template #append>
            <el-button @click="searchHardware"><i class="el-icon-search"></i></el-button>
          </template>
        </el-input>
        <el-select v-model="categoryFilter" placeholder="筛选分类" class="filter-select">
          <el-option label="全部" value=""></el-option>
          <el-option v-for="category in categories" :key="category.id || category.name" :label="category.name"
            :value="category.id || ''"></el-option>
        </el-select>
        <el-select v-model="statusFilter" placeholder="筛选状态" class="filter-select">
          <el-option label="全部" value=""></el-option>
          <el-option label="上架" value="online"></el-option>
          <el-option label="下架" value="offline"></el-option>
        </el-select>
        <el-button type="primary" @click="addHardware">添加硬件</el-button>
      </div>

      <!-- 错误信息显示 -->
      <div v-if="error" class="error-message">
        <el-alert :title="error" type="error" show-icon :closable="false">
          <template #default>
            <el-button type="primary" size="small" @click="fetchHardwares">重试</el-button>
            <el-button size="small" @click="error = ''">关闭</el-button>
          </template>
        </el-alert>
      </div>

      <!-- 硬件列表 -->
      <div class="hardware-table" v-if="!error">
        <el-table v-loading="loading" :data="filteredHardwares" style="width: 100%">
          <el-table-column prop="id" label="硬件ID" width="80"></el-table-column>

          <el-table-column prop="model" label="型号"></el-table-column>
          <el-table-column prop="brand" label="品牌" width="100"></el-table-column>
          <el-table-column prop="categoryId" label="分类" width="100">
            <template #default="scope">
              {{ getCategoryName(scope.row.categoryId) }}
            </template>
          </el-table-column>
          <el-table-column prop="price" label="价格" width="100">
            <template #default="scope">
              ¥{{ scope.row.price }}
            </template>
          </el-table-column>
          <el-table-column prop="stock" label="库存" width="100"></el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.status === 'online' ? 'success' : 'danger'">
                {{ scope.row.status === 'online' ? '上架' : '下架' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="250">
            <template #default="scope">
              <el-button size="small" @click="editHardware(scope.row)">编辑</el-button>
              <el-button size="small" :type="scope.row.status === 'online' ? 'danger' : 'success'"
                @click="toggleHardwareStatus(scope.row)">
                {{ scope.row.status === 'online' ? '下架' : '上架' }}
              </el-button>
              <el-button size="small" type="danger" @click="deleteHardware(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination layout="total, sizes, prev, pager, next, jumper" :total="hardwares.length" :page-size="pageSize"
          :current-page="currentPage" @size-change="handleSizeChange"
          @current-change="handleCurrentChange"></el-pagination>
      </div>

      <!-- 硬件编辑对话框 -->
      <el-dialog v-model="hardwareDialogVisible" :title="editingHardware ? '编辑硬件' : '添加硬件'" width="600px">
        <el-form :model="hardwareForm" :rules="rules" ref="hardwareFormRef" label-width="100px">
          <el-form-item label="分类" prop="categoryId">
            <el-select v-model="hardwareForm.categoryId" placeholder="请选择分类">
              <el-option v-for="category in categories" :key="category.id || category.name" :label="category.name"
                :value="category.id || ''"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="品牌" prop="brand">
            <el-input v-model="hardwareForm.brand" placeholder="请输入品牌"></el-input>
          </el-form-item>
          <el-form-item label="型号" prop="model">
            <el-input v-model="hardwareForm.model" placeholder="请输入型号"></el-input>
          </el-form-item>
          <el-form-item label="价格" prop="price">
            <el-input v-model.number="hardwareForm.price" type="number" placeholder="请输入价格"></el-input>
          </el-form-item>
          <el-form-item label="库存" prop="stock">
            <el-input v-model.number="hardwareForm.stock" type="number" placeholder="请输入库存"></el-input>
          </el-form-item>
          <el-form-item label="参数" prop="parameters">
            <el-input v-model="hardwareForm.parameters" type="textarea" placeholder="请输入参数"></el-input>
          </el-form-item>
          <el-form-item label="图片URL" prop="imageUrl">
            <el-input v-model="hardwareForm.imageUrl" placeholder="请输入图片URL"></el-input>
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="hardwareForm.status">
              <el-radio value="online">上架</el-radio>
              <el-radio value="offline">下架</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="hardwareDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="saveHardware">保存</el-button>
          </span>
        </template>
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

// 硬件分类数据（从API获取）
const categories = ref([])

// 硬件数据（从API获取）
const hardwares = ref([])

// 加载状态
const loading = ref(false)
const error = ref('')



// 从API获取硬件分类数据
const fetchCategories = async () => {
  try {
    console.log('请求硬件分类数据')
    const data = await ApiService.getCategories()
    console.log('获取到的硬件分类数据:', data)

    // 确保数据是数组格式
    if (Array.isArray(data)) {
      categories.value = data
    } else {
      // 兼容后端返回的格式
      categories.value = data.data || []
    }

    console.log('硬件分类数据加载成功，共', categories.value.length, '个分类')
  } catch (err) {
    error.value = '获取硬件分类数据失败: ' + err.message
    console.error('获取硬件分类数据失败:', err)
    // 直接显示失败，不使用模拟数据
    categories.value = []
  }
}

// 从API获取硬件数据
const fetchHardwares = async () => {
  loading.value = true
  error.value = ''
  try {
    console.log('请求硬件数据')
    const data = await ApiService.getHardwares()
    console.log('获取到的硬件数据:', data)

    // 确保数据是数组格式
    if (Array.isArray(data)) {
      hardwares.value = data
    } else {
      // 兼容后端返回的格式
      hardwares.value = data.data || []
    }

    console.log('硬件数据加载成功，共', hardwares.value.length, '个硬件')
  } catch (err) {
    error.value = '获取硬件数据失败: ' + err.message
    console.error('获取硬件数据失败:', err)
    // 直接显示失败，不使用模拟数据
    hardwares.value = []
  } finally {
    loading.value = false
  }
}

const searchQuery = ref('')
const categoryFilter = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const hardwareDialogVisible = ref(false)
const editingHardware = ref(null)
const hardwareFormRef = ref(null)

const hardwareForm = ref({
  categoryId: '',
  brand: '',
  model: '',
  price: 0,
  stock: 0,
  parameters: '',
  imageUrl: '',
  status: 'online'
})

const rules = {
  categoryId: [{ required: true, message: '请选择分类', trigger: 'blur' }],
  brand: [{ required: true, message: '请输入品牌', trigger: 'blur' }],
  model: [{ required: true, message: '请输入型号', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }],
  stock: [{ required: true, message: '请输入库存', trigger: 'blur' }]
}

// 筛选硬件
const filteredHardwares = computed(() => {
  let result = hardwares.value

  // 按搜索关键词筛选
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(hardware =>
      hardware.model.toLowerCase().includes(query) ||
      hardware.brand.toLowerCase().includes(query)
    )
  }

  // 按分类筛选
  if (categoryFilter.value) {
    result = result.filter(hardware => hardware.categoryId === parseInt(categoryFilter.value))
  }

  // 按状态筛选
  if (statusFilter.value) {
    result = result.filter(hardware => hardware.status === statusFilter.value)
  }

  return result
})

// 获取分类名称
const getCategoryName = (categoryId) => {
  const category = categories.value.find(c => c.id === categoryId)
  return category ? category.name : '未知'
}

// 搜索硬件
const searchHardware = () => {
  // 搜索逻辑已在computed中处理
}

// 添加硬件
const addHardware = () => {
  editingHardware.value = null
  hardwareForm.value = {
    categoryId: '',
    brand: '',
    model: '',
    price: 0,
    stock: 0,
    parameters: '',
    imageUrl: '',
    status: 'online'
  }
  hardwareDialogVisible.value = true
}

// 编辑硬件
const editHardware = (hardware) => {
  editingHardware.value = hardware
  hardwareForm.value = {
    categoryId: hardware.categoryId,
    brand: hardware.brand,
    model: hardware.model,
    price: hardware.price,
    stock: hardware.stock,
    parameters: hardware.parameters || '',
    imageUrl: hardware.imageUrl || '',
    status: hardware.status
  }
  hardwareDialogVisible.value = true
}

// 保存硬件
const saveHardware = () => {
  if (hardwareFormRef.value) {
    hardwareFormRef.value.validate((valid) => {
      if (valid) {
        if (editingHardware.value) {
          // 编辑现有硬件
          Object.assign(editingHardware.value, hardwareForm.value)
          alert('硬件编辑成功！')
        } else {
          // 添加新硬件
          const newHardware = {
            id: hardwares.value.length + 1,
            ...hardwareForm.value
          }
          hardwares.value.push(newHardware)
          alert('硬件添加成功！')
        }
        hardwareDialogVisible.value = false
      }
    })
  }
}

// 切换硬件状态
const toggleHardwareStatus = (hardware) => {
  hardware.status = hardware.status === 'online' ? 'offline' : 'online'
  alert(`硬件 ${hardware.model} 已${hardware.status === 'online' ? '上架' : '下架'}`)
}

// 删除硬件
const deleteHardware = (hardware) => {
  if (confirm(`确定要删除硬件 ${hardware.model} 吗？`)) {
    const index = hardwares.value.findIndex(h => h.id === hardware.id)
    if (index !== -1) {
      hardwares.value.splice(index, 1)
      alert('硬件删除成功！')
    }
  }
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

// 页面加载时获取数据
onMounted(() => {
  getAdminUserFromLocalStorage()
  fetchCategories()
  fetchHardwares()
})


</script>

<style scoped>
.admin-hardware {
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
  align-items: center;
}

.search-input {
  width: 300px;
}

.filter-select {
  width: 150px;
}

/* 硬件列表 */
.hardware-table {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  margin-bottom: 20px;
}

.hardware-thumbnail {
  width: 50px;
  height: 50px;
  object-fit: contain;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

/* 错误信息样式 */
.error-message {
  margin-bottom: 20px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .search-filter {
    flex-wrap: wrap;
  }

  .search-input,
  .filter-select {
    flex: 1;
    min-width: 200px;
  }
}
</style>
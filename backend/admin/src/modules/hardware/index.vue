<template>
  <div class="admin-hardware">
    <Sidebar />

    <div class="main-content">
      <TopNav title="硬件管理" />

      <!-- 搜索和筛选 -->
      <div class="search-filter">
        <el-input v-model="searchQuery" placeholder="搜索型号或品牌" class="search-input" clearable :prefix-icon="Search" />
        <el-select v-model="categoryFilter" placeholder="筛选分类" class="filter-select" clearable>
          <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-select v-model="statusFilter" placeholder="状态" class="filter-select" clearable>
          <el-option label="上架" value="online" />
          <el-option label="下架" value="offline" />
        </el-select>
        <el-button type="primary" @click="openAddDialog">添加硬件</el-button>
        <el-button @click="fetchHardwares" :loading="loading">刷新</el-button>
      </div>

      <!-- 硬件列表 -->
      <div class="hardware-table">
        <el-table v-loading="loading" :data="paginatedHardwares" style="width: 100%" border>
          <el-table-column prop="id" label="ID" width="70" />
          <el-table-column prop="model" label="型号" show-overflow-tooltip />
          <el-table-column prop="brand" label="品牌" width="120" />
          <el-table-column label="分类" width="100">
            <template #default="{ row }">{{ getCategoryName(row.categoryId) }}</template>
          </el-table-column>
          <el-table-column label="价格" width="110">
            <template #default="{ row }">¥{{ row.price }}</template>
          </el-table-column>
          <el-table-column prop="stock" label="库存" width="90" />
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'online' ? 'success' : 'danger'">
                {{ row.status === 'online' ? '上架' : '下架' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="220" fixed="right">
            <template #default="{ row }">
              <el-button size="small" @click="openEditDialog(row)">编辑</el-button>
              <el-button size="small" :type="row.status === 'online' ? 'warning' : 'success'"
                @click="toggleStatus(row)">
                {{ row.status === 'online' ? '下架' : '上架' }}
              </el-button>
              <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-empty v-if="!loading && paginatedHardwares.length === 0" description="暂无符合条件的硬件" />
      </div>

      <!-- 分页 -->
      <el-pagination class="pagination" layout="total, prev, pager, next" :total="filteredHardwares.length"
        v-model:current-page="currentPage" :page-size="pageSize" />

      <!-- 硬件编辑/添加对话框 -->
      <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑硬件信息' : '添加新硬件'" width="550px" destroy-on-close>
        <el-form :model="hardwareForm" :rules="rules" ref="formRef" label-width="80px">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="分类" prop="categoryId">
                <el-select v-model="hardwareForm.categoryId" placeholder="选择分类" style="width: 100%">
                  <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="品牌" prop="brand">
                <el-input v-model="hardwareForm.brand" placeholder="如: Intel" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="型号" prop="model">
            <el-input v-model="hardwareForm.model" placeholder="具体型号" />
          </el-form-item>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="价格" prop="price">
                <el-input-number v-model="hardwareForm.price" :min="0" :precision="2" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="库存" prop="stock">
                <el-input-number v-model="hardwareForm.stock" :min="0" :precision="0" style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="参数" prop="parameters">
            <el-input v-model="hardwareForm.parameters" type="textarea" :rows="3" placeholder="硬件详细规格参数" />
          </el-form-item>

          <el-form-item label="图片URL">
            <el-input v-model="hardwareForm.imageUrl" placeholder="图片链接地址" />
          </el-form-item>

          <el-form-item label="状态">
            <el-radio-group v-model="hardwareForm.status">
              <el-radio-button label="online">上架</el-radio-button>
              <el-radio-button label="offline">下架</el-radio-button>
            </el-radio-group>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm" :loading="submitting">保存</el-button>
        </template>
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

// 数据状态
const categories = ref([])
const hardwares = ref([])
const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)

// 筛选与分页
const searchQuery = ref('')
const categoryFilter = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = 10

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
  categoryId: [{ required: true, message: '请选择分类', trigger: 'change' }],
  brand: [{ required: true, message: '请输入品牌', trigger: 'blur' }],
  model: [{ required: true, message: '请输入型号', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }]
}

// 初始化加载
const init = async () => {
  loading.value = true
  try {
    const [catData, hwData] = await Promise.all([
      ApiService.getCategories(),
      ApiService.getHardwares()
    ])
    categories.value = catData
    hardwares.value = hwData
  } catch (err) {
    ElMessage.error('加载数据失败: ' + err.message)
  } finally {
    loading.value = false
  }
}

const fetchHardwares = async () => {
  loading.value = true
  try {
    hardwares.value = await ApiService.getHardwares()
  } catch (err) {
    ElMessage.error(err.message)
  } finally {
    loading.value = false
  }
}

// 逻辑计算
const filteredHardwares = computed(() => {
  return hardwares.value.filter(h => {
    const matchSearch = !searchQuery.value ||
      h.model.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      h.brand.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchCat = !categoryFilter.value || h.categoryId === categoryFilter.value
    const matchStatus = !statusFilter.value || h.status === statusFilter.value
    return matchSearch && matchCat && matchStatus
  })
})

const paginatedHardwares = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredHardwares.value.slice(start, start + pageSize)
})

const getCategoryName = (id) => categories.value.find(c => c.id === id)?.name || '未知'

// 对话框逻辑
const openAddDialog = () => {
  isEdit.value = false
  hardwareForm.value = { categoryId: '', brand: '', model: '', price: 0, stock: 0, parameters: '', imageUrl: '', status: 'online' }
  dialogVisible.value = true
}

const openEditDialog = (row) => {
  isEdit.value = true
  hardwareForm.value = { ...row }
  dialogVisible.value = true
}

// 保存逻辑
const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    try {
      if (isEdit.value) {
        await ApiService.updateHardware(hardwareForm.value.id, hardwareForm.value)
        ElMessage.success('更新成功')
      } else {
        await ApiService.saveHardware(hardwareForm.value)
        ElMessage.success('添加成功')
      }
      dialogVisible.value = false
      fetchHardwares()
    } catch (err) {
      ElMessage.error(err.message)
    } finally {
      submitting.value = false
    }
  })
}

// 状态切换与删除
const toggleStatus = async (row) => {
  const newStatus = row.status === 'online' ? 'offline' : 'online'
  try {
    await ApiService.updateHardware(row.id, { ...row, status: newStatus })
    row.status = newStatus
    ElMessage.success(`硬件已${newStatus === 'online' ? '上架' : '下架'}`)
  } catch (err) {
    ElMessage.error(err.message)
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定要彻底删除硬件 "${row.brand} ${row.model}" 吗？`, '删除警告', { type: 'error' })
    await ApiService.deleteHardware(row.id)
    ElMessage.success('删除成功')
    fetchHardwares()
  } catch (err) {
    if (err !== 'cancel') ElMessage.error(err.message)
  }
}

onMounted(init)
</script>

<style scoped>
.admin-hardware {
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
  width: 260px;
}

.filter-select {
  width: 130px;
}

.hardware-table {
  background: #fff;
  padding: 15px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.pagination {
  margin-top: 20px;
  justify-content: flex-end;
}
</style>

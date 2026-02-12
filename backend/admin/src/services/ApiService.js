// API服务文件，封装所有API请求方法
const API_BASE_URL = 'http://localhost:3001/api/admin'

class ApiService {
  // 基础请求方法
  async request(path, options = {}) {
      const url = `${API_BASE_URL}${path}`
      const headers = {
        'Content-Type': 'application/json',
        ...options.headers
      }

      // 自动注入 Token
      const adminUser = this.getAdminUser()
      if (adminUser?.token) {
        headers.Authorization = `Bearer ${adminUser.token}`
      }

      try {
        const response = await fetch(url, { ...options, headers })
        const result = await response.json()

        // 处理后端返回的规范格式
        if (result.status === 'success') {
          return result.data
        }

        // 处理身份过期或权限不足
        if (response.status === 401 || response.status === 403) {
          this.clearAdminUser()
          window.location.href = '/admin/login' // 或触发全局状态管理跳转
        }

        throw new Error(result.message || '请求失败')
      } catch (error) {
        console.error(`API Error [${options.method || 'GET'} ${path}]:`, error.message)
        throw error
      }
    }

  // 快捷动词封装
    get(path) { return this.request(path, { method: 'GET' }) }
    post(path, body) { return this.request(path, { method: 'POST', body: JSON.stringify(body) }) }
    put(path, body) { return this.request(path, { method: 'PUT', body: JSON.stringify(body) }) }
    delete(path) { return this.request(path, { method: 'DELETE' }) }

    // --- 业务接口 (极其精简) ---

    // 管理员登录
    adminLogin(username, password) { return this.post('/login', { username, password }) }

    // 统计数据
    getStats() { return this.get('/stats') }

    // 用户管理
    getUsers() { return this.get('/users') }
    getUserById(id) { return this.get(`/users/${id}`) }
    updateUserStatus(id, status) { return this.put(`/users/${id}/status`, { status }) }

    // 硬件管理
    getHardwares() { return this.get('/hardware') }
    getHardwareById(id) { return this.get(`/hardware/${id}`) }
    saveHardware(data) { return this.post('/hardware', data) }
    updateHardware(id, data) { return this.put(`/hardware/${id}`, data) }
    deleteHardware(id) { return this.delete(`/hardware/${id}`) }
    getCategories() { return this.get('/categories') }

    // 订单管理
    getOrders() { return this.get('/orders') }
    getOrderById(id) { return this.get(`/orders/${id}`) }
    updateOrderStatus(id, statusId) { return this.put(`/orders/${id}/status`, { status_id: statusId }) }

    // --- 存储管理逻辑 ---

    getAdminUser() {
      try {
        const val = localStorage.getItem('adminUser')
        return val ? JSON.parse(val) : null
      } catch { return null }
    }

    saveAdminUser(user) { localStorage.setItem('adminUser', JSON.stringify(user)) }
    clearAdminUser() { localStorage.removeItem('adminUser') }
    isAdminLoggedIn() { return !!this.getAdminUser() }
  }

export default new ApiService()
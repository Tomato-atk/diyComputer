// API服务文件，封装所有API请求方法
const API_BASE_URL = 'http://localhost:3001/api/admin'

class ApiService {
  // 基础请求方法
  async request(url, options = {}) {
    try {
      // 构建请求头
      const headers = {
        'Content-Type': 'application/json',
        ...options.headers
      }

      // 如果有 token，添加认证头
      const adminUserStr = localStorage.getItem('adminUser')
      if (adminUserStr) {
        try {
          const adminUser = JSON.parse(adminUserStr)
          if (adminUser.token) {
            headers.Authorization = `Bearer ${adminUser.token}`
          }
        } catch (error) {
          console.error('解析adminUser失败:', error)
        }
      }

      const response = await fetch(url, {
        headers,
        ...options
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error('API请求失败:', error)
      throw error
    }
  }

  // 获取硬件分类
  async getCategories() {
    const url = `${API_BASE_URL}/categories`
    return this.request(url)
  }

  // 获取硬件列表
  async getHardwares() {
    const url = `${API_BASE_URL}/hardware`
    return this.request(url)
  }

  // 获取硬件详情
  async getHardwareById(id) {
    const url = `${API_BASE_URL}/hardware/${id}`
    return this.request(url)
  }

  // 获取方案列表
  async getPlans() {
    const url = `${API_BASE_URL}/plans`
    return this.request(url)
  }

  // 获取方案详情
  async getPlanById(id) {
    const url = `${API_BASE_URL}/plans/${id}`
    return this.request(url)
  }

  // 获取统计数据
  async getStats() {
    const url = `${API_BASE_URL}/stats`
    return this.request(url)
  }

  // 获取订单列表
  async getOrders() {
    const url = `${API_BASE_URL}/orders`
    return this.request(url)
  }

  // 获取订单硬件信息
  async getOrderHardware(orderId) {
    const url = `${API_BASE_URL}/orders/${orderId}/hardware`
    return this.request(url)
  }

  // 获取用户列表
  async getUsers() {
    const url = `${API_BASE_URL}/users`
    return this.request(url)
  }

  // 获取用户详情
  async getUserById(id) {
    const url = `${API_BASE_URL}/users/${id}`
    return this.request(url)
  }

  // 切换用户状态
  async toggleUserStatus(id, status) {
    const url = `${API_BASE_URL}/users/${id}`
    return this.request(url, {
      method: 'PUT',
      body: JSON.stringify({ status })
    })
  }

  // 管理员登录
  async adminLogin(username, password) {
    const url = `${API_BASE_URL}/login`
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify({ username, password })
    })
  }

  // 添加硬件
  async saveHardware(hardwareData) {
    const url = `${API_BASE_URL}/hardware`
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(hardwareData)
    })
  }

  // 更新硬件
  async updateHardware(id, hardwareData) {
    const url = `${API_BASE_URL}/hardware/${id}`
    return this.request(url, {
      method: 'PUT',
      body: JSON.stringify(hardwareData)
    })
  }

  // 删除硬件
  async deleteHardware(id) {
    const url = `${API_BASE_URL}/hardware/${id}`
    return this.request(url, {
      method: 'DELETE'
    })
  }

  // 更新订单状态
  async updateOrderStatus(id, statusId) {
    const url = `${API_BASE_URL}/orders/${id}/status`
    return this.request(url, {
      method: 'PUT',
      body: JSON.stringify({ status_id: statusId })
    })
  }

  // 管理员用户管理方法
  getAdminUser() {
    try {
      const adminUserStr = localStorage.getItem('adminUser')
      if (adminUserStr) {
        return JSON.parse(adminUserStr)
      }
      return null
    } catch (error) {
      console.error('从本地存储获取管理员信息失败:', error)
      return null
    }
  }

  saveAdminUser(adminUser) {
    try {
      localStorage.setItem('adminUser', JSON.stringify(adminUser))
    } catch (error) {
      console.error('保存管理员信息到本地存储失败:', error)
    }
  }

  clearAdminUser() {
    try {
      localStorage.removeItem('adminUser')
    } catch (error) {
      console.error('清除管理员信息失败:', error)
    }
  }

  isAdminLoggedIn() {
    return localStorage.getItem('adminUser') !== null
  }
}

export default new ApiService()
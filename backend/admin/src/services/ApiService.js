// API服务文件，封装所有API请求方法
import { API_BASE_URL, API_ENDPOINTS } from '../config/api.js'
async () => {
  await fetch('/api/test')
}
class ApiService {
  // 基础请求方法
  async request(url, options = {}) {
    try {
      // 构建请求头
      const headers = {
        'Content-Type': 'application/json',
        ...options.headers
      }
      
      // 如果有管理员 token，添加认证头
      const adminToken = localStorage.getItem('adminToken')
      if (adminToken) {
        headers.Authorization = `Bearer ${adminToken}`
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

  // 用户相关API
  async getUsers() {
    const url = `${API_BASE_URL}${API_ENDPOINTS.USERS}`
    return this.request(url)
  }

  // 硬件相关API
  async getHardwares() {
    const url = `${API_BASE_URL}${API_ENDPOINTS.HARDWARE}`
    return this.request(url)
  }

  async getHardwareById(id) {
    const url = `${API_BASE_URL}${API_ENDPOINTS.HARDWARE_BY_ID(id)}`
    return this.request(url)
  }

  // 硬件分类API
  async getCategories() {
    const url = `${API_BASE_URL}${API_ENDPOINTS.CATEGORIES}`
    return this.request(url)
  }

  // 方案相关API
  async getPlans() {
    const url = `${API_BASE_URL}${API_ENDPOINTS.PLANS}`
    return this.request(url)
  }

  async getPlanById(id) {
    const url = `${API_BASE_URL}${API_ENDPOINTS.PLANS_BY_ID(id)}`
    return this.request(url)
  }

  // 订单相关API
  async getOrders() {
    const url = `${API_BASE_URL}${API_ENDPOINTS.ORDERS}`
    return this.request(url)
  }

  async getOrderById(id) {
    const url = `${API_BASE_URL}${API_ENDPOINTS.ORDERS_BY_ID(id)}`
    return this.request(url)
  }

  async getOrderHardware(id) {
    const url = `${API_BASE_URL}${API_ENDPOINTS.ORDER_HARDWARE(id)}`
    return this.request(url)
  }

  async updateOrderStatus(id, statusId) {
    const url = `${API_BASE_URL}${API_ENDPOINTS.UPDATE_ORDER_STATUS(id)}`
    return this.request(url, {
      method: 'PUT',
      body: JSON.stringify({ status_id: statusId })
    })
  }

  // 管理员相关API
  async adminLogin(username, password) {
    const url = `${API_BASE_URL}${API_ENDPOINTS.ADMIN_LOGIN}`
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify({ username, password })
    })
  }

  // 本地存储管理方法
  getAdminUser() {
    try {
      const adminUserStr = localStorage.getItem('adminUser')
      if (adminUserStr) {
        return JSON.parse(adminUserStr)
      }
      return null
    } catch (error) {
      console.error('从本地存储获取管理员用户信息失败:', error)
      return null
    }
  }

  saveAdminUser(user) {
    try {
      localStorage.setItem('adminUser', JSON.stringify(user))
    } catch (error) {
      console.error('保存管理员用户信息到本地存储失败:', error)
    }
  }

  clearAdminUser() {
    try {
      localStorage.removeItem('adminUser')
      localStorage.removeItem('adminToken')
    } catch (error) {
      console.error('清除管理员用户信息失败:', error)
    }
  }

  isLoggedIn() {
    return localStorage.getItem('adminToken') !== null
  }
}

export default new ApiService()
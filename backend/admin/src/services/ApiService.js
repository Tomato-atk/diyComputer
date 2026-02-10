// API服务文件，封装所有API请求方法
const API_BASE_URL = 'http://localhost:3001/api'

class ApiService {
  #apiEndpoints = {}
  // 初始化时获取API端点映射
  constructor() {
    this.#initializeApiEndpoints()
  }

  // 初始化API端点映射
  async #initializeApiEndpoints() {
    try {
      const response = await fetch(`${API_BASE_URL}/api-endpoints?type=admin`)
      const data = await response.json()

      if (data.success && data.data) {
        // 更新API端点映射
        this.#apiEndpoints = data.data
        console.log('API端点映射初始化成功:', this.#apiEndpoints)
      }
    } catch (error) {
      console.error('API端点映射初始化失败，使用空对象:', error)
    }
  }

  // 检查并确保API端点映射已初始化
  async #ensureApiEndpointsInitialized() {
    // 如果API端点映射为空，尝试获取
    if (Object.keys(this.#apiEndpoints).length === 0) {
      await this.#initializeApiEndpoints()
    }

    // 确保必要的函数存在
    this.#ensureApiEndpointsFunctions()
  }

  // 确保API端点映射中的函数存在
  #ensureApiEndpointsFunctions() {
    // 默认的API端点映射
    const defaultEndpoints = {
      USERS: '/admin/users',
      USER_BY_ID: (id) => `/admin/users/${id}`,
      HARDWARE: '/admin/hardware',
      HARDWARE_BY_ID: (id) => `/admin/hardware/${id}`,
      CATEGORIES: '/admin/categories',
      PLANS: '/admin/plans',
      PLANS_BY_ID: (id) => `/admin/plans/${id}`,
      ORDERS: '/admin/orders',
      ORDERS_BY_ID: (id) => `/admin/orders/${id}`,
      ORDER_HARDWARE: (id) => `/admin/orders/${id}/hardware`,
      UPDATE_ORDER_STATUS: (id) => `/admin/orders/${id}/status`,
      LOGIN: '/admin/login'
    }

    // 合并默认端点和获取的端点，确保函数存在
    this.#apiEndpoints = {
      ...defaultEndpoints,
      ...this.#apiEndpoints
    }

    // 确保所有需要的函数都是函数
    if (typeof this.#apiEndpoints.USER_BY_ID !== 'function') {
      this.#apiEndpoints.USER_BY_ID = defaultEndpoints.USER_BY_ID
    }
    if (typeof this.#apiEndpoints.HARDWARE_BY_ID !== 'function') {
      this.#apiEndpoints.HARDWARE_BY_ID = defaultEndpoints.HARDWARE_BY_ID
    }
    if (typeof this.#apiEndpoints.PLANS_BY_ID !== 'function') {
      this.#apiEndpoints.PLANS_BY_ID = defaultEndpoints.PLANS_BY_ID
    }
    if (typeof this.#apiEndpoints.ORDERS_BY_ID !== 'function') {
      this.#apiEndpoints.ORDERS_BY_ID = defaultEndpoints.ORDERS_BY_ID
    }
    if (typeof this.#apiEndpoints.ORDER_HARDWARE !== 'function') {
      this.#apiEndpoints.ORDER_HARDWARE = defaultEndpoints.ORDER_HARDWARE
    }
    if (typeof this.#apiEndpoints.UPDATE_ORDER_STATUS !== 'function') {
      this.#apiEndpoints.UPDATE_ORDER_STATUS = defaultEndpoints.UPDATE_ORDER_STATUS
    }
  }

  // 基础请求方法
  async request(url, options = {}) {
    try {
      // 构建请求头
      const headers = {
        'Content-Type': 'application/json',
        ...options.headers
      }

      // 如果有管理员 token，添加认证头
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

  // 用户相关API
  async getUsers() {
    await this.#ensureApiEndpointsInitialized()
    const url = `${API_BASE_URL}${this.#apiEndpoints.USERS}`
    return this.request(url)
  }

  // 切换用户状态
  async toggleUserStatus(userId, status) {
    await this.#ensureApiEndpointsInitialized()
    const url = `${API_BASE_URL}${this.#apiEndpoints.USER_BY_ID(userId)}`
    return this.request(url, {
      method: 'PUT',
      body: JSON.stringify({ status })
    })
  }

  // 硬件相关API
  async getHardwares() {
    await this.#ensureApiEndpointsInitialized()
    const url = `${API_BASE_URL}${this.#apiEndpoints.HARDWARE}`
    return this.request(url)
  }

  async getHardwareById(id) {
    await this.#ensureApiEndpointsInitialized()
    const url = `${API_BASE_URL}${this.#apiEndpoints.HARDWARE_BY_ID(id)}`
    return this.request(url)
  }

  // 保存硬件（添加或更新）
  async saveHardware(hardware) {
    await this.#ensureApiEndpointsInitialized()
    if (hardware.id) {
      // 更新现有硬件
      const url = `${API_BASE_URL}${this.#apiEndpoints.HARDWARE_BY_ID(hardware.id)}`
      return this.request(url, {
        method: 'PUT',
        body: JSON.stringify(hardware)
      })
    } else {
      // 添加新硬件
      const url = `${API_BASE_URL}${this.#apiEndpoints.HARDWARE}`
      return this.request(url, {
        method: 'POST',
        body: JSON.stringify(hardware)
      })
    }
  }

  // 删除硬件
  async deleteHardware(id) {
    await this.#ensureApiEndpointsInitialized()
    const url = `${API_BASE_URL}${this.#apiEndpoints.HARDWARE_BY_ID(id)}`
    return this.request(url, {
      method: 'DELETE'
    })
  }

  // 硬件分类API
  async getCategories() {
    await this.#ensureApiEndpointsInitialized()
    const url = `${API_BASE_URL}${this.#apiEndpoints.CATEGORIES}`
    return this.request(url)
  }

  // 方案相关API
  async getPlans() {
    await this.#ensureApiEndpointsInitialized()
    const url = `${API_BASE_URL}${this.#apiEndpoints.PLANS}`
    return this.request(url)
  }

  async getPlanById(id) {
    await this.#ensureApiEndpointsInitialized()
    const url = `${API_BASE_URL}${this.#apiEndpoints.PLANS_BY_ID(id)}`
    return this.request(url)
  }

  // 订单相关API
  async getOrders() {
    await this.#ensureApiEndpointsInitialized()
    const url = `${API_BASE_URL}${this.#apiEndpoints.ORDERS}`
    return this.request(url)
  }

  async getOrderById(id) {
    await this.#ensureApiEndpointsInitialized()
    const url = `${API_BASE_URL}${this.#apiEndpoints.ORDERS_BY_ID(id)}`
    return this.request(url)
  }

  async getOrderHardware(id) {
    await this.#ensureApiEndpointsInitialized()
    const url = `${API_BASE_URL}${this.#apiEndpoints.ORDER_HARDWARE(id)}`
    return this.request(url)
  }

  async updateOrderStatus(id, statusId) {
    await this.#ensureApiEndpointsInitialized()
    const url = `${API_BASE_URL}${this.#apiEndpoints.UPDATE_ORDER_STATUS(id)}`
    return this.request(url, {
      method: 'PUT',
      body: JSON.stringify({ status_id: statusId })
    })
  }

  // 获取统计数据
  async getStats() {
    await this.#ensureApiEndpointsInitialized()
    const url = `${API_BASE_URL}${this.#apiEndpoints.STATS}`
    return this.request(url)
  }

  // 管理员相关API
  async adminLogin(username, password) {
    await this.#ensureApiEndpointsInitialized()
    const url = `${API_BASE_URL}${this.#apiEndpoints.LOGIN}`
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
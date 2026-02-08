// API 配置文件
// 后端 API 基础 URL
export const API_BASE_URL = 'http://localhost:3001/api'

// API 端点 - 管理员相关
export const API_ENDPOINTS = {
  // 管理员认证
  ADMIN_LOGIN: '/admin/login',
  
  // 用户管理
  USERS: '/admin/users',
  USER_BY_ID: (id) => `/admin/users/${id}`,
  
  // 硬件管理
  HARDWARE: '/admin/hardware',
  HARDWARE_BY_ID: (id) => `/admin/hardware/${id}`,
  
  // 分类管理
  CATEGORIES: '/admin/categories',
  
  // 方案管理
  PLANS: '/admin/plans',
  PLANS_BY_ID: (id) => `/admin/plans/${id}`,
  
  // 订单管理
  ORDERS: '/admin/orders',
  ORDER_BY_ID: (id) => `/admin/orders/${id}`,
  ORDER_HARDWARE: (id) => `/admin/orders/${id}/hardware`,
  UPDATE_ORDER_STATUS: (id) => `/admin/orders/${id}/status`,
  
  // 统计数据
  STATS: '/admin/stats'
}

// 构建完整的 API URL
export const buildApiUrl = (endpoint) => {
  if (typeof endpoint === 'function') {
    return (params) => `${API_BASE_URL}${endpoint(params)}`
  }
  return `${API_BASE_URL}${endpoint}`
}

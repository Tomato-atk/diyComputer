// API 配置文件
// 后端 API 基础 URL
export const API_BASE_URL = 'http://localhost:3001/api'

// API 端点 - 用户相关
export const USER_API = {
  // 用户认证
  REGISTER: '/user/register',
  LOGIN: '/user/login',
  
  // 忘记密码相关
  SEND_VERIFICATION_CODE: '/user/send-verification-code',
  VERIFY_VERIFICATION_CODE: '/user/verify-verification-code',
  RESET_PASSWORD: '/user/reset-password',
  
  // 用户订单
  ORDERS: '/user/orders',
  ORDER_BY_ID: (id) => `/user/orders/${id}`
}

// API 端点 - 管理员相关
export const ADMIN_API = {
  // 管理员认证
  LOGIN: '/admin/login',
  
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

// API 端点 - 公开相关
export const PUBLIC_API = {
  // 测试
  TEST: '/test',
  
  // 硬件相关
  HARDWARE: '/hardware',
  HARDWARE_BY_ID: (id) => `/hardware/${id}`,
  
  // 硬件分类
  CATEGORIES: '/categories',
  
  // 方案相关
  PLANS: '/plans',
  PLANS_BY_ID: (id) => `/plans/${id}`
}

// 构建完整的 API URL
export const buildApiUrl = (endpoint) => {
  if (typeof endpoint === 'function') {
    return (params) => `${API_BASE_URL}${endpoint(params)}`
  }
  return `${API_BASE_URL}${endpoint}`
}

// 根据登录状态获取 API 配置
export const getApiConfig = (userType) => {
  switch (userType) {
    case 'admin':
      return {
        ...USER_API,
        ...ADMIN_API,
        ...PUBLIC_API
      }
    case 'user':
      return {
        ...USER_API,
        ...PUBLIC_API
      }
    default:
      return PUBLIC_API
  }
}


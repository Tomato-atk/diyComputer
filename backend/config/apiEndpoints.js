// API端点映射表
// 用于统一管理API端点，方便后续修改

// 基础路径
export const BASE_PATH = '/api';

// 用户相关API
export const USER_API = {
  REGISTER: '/user/register',
  LOGIN: '/user/login',
  SEND_VERIFICATION_CODE: '/user/send-verification-code',
  VERIFY_VERIFICATION_CODE: '/user/verify-verification-code',
  RESET_PASSWORD: '/user/reset-password'
};

// 管理员相关API
export const ADMIN_API = {
  LOGIN: '/admin/login',
  USERS: '/admin/users',
  USER_BY_ID: (id) => `/admin/users/${id}`,
  HARDWARE: '/admin/hardware',
  HARDWARE_BY_ID: (id) => `/admin/hardware/${id}`,
  CATEGORIES: '/admin/categories',
  PLANS: '/admin/plans',
  PLANS_BY_ID: (id) => `/admin/plans/${id}`,
  ORDERS: '/admin/orders',
  ORDER_BY_ID: (id) => `/admin/orders/${id}`,
  ORDER_HARDWARE: (id) => `/admin/orders/${id}/hardware`,
  UPDATE_ORDER_STATUS: (id) => `/admin/orders/${id}/status`,
  STATS: '/admin/stats'
};

// 公开API
export const PUBLIC_API = {
  TEST: '/test',
  HARDWARE: '/hardware',
  HARDWARE_BY_ID: (id) => `/hardware/${id}`,
  CATEGORIES: '/categories',
  PLANS: '/plans',
  PLANS_BY_ID: (id) => `/plans/${id}`
};

// 订单相关API
export const ORDER_API = {
  ORDERS: '/user/orders',
  ORDER_BY_ID: (id) => `/user/orders/${id}`
};

// 构建完整的API路径
export const buildApiPath = (endpoint) => {
  if (typeof endpoint === 'function') {
    return (params) => `${BASE_PATH}${endpoint(params)}`;
  }
  return `${BASE_PATH}${endpoint}`;
};

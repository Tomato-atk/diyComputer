// API端点映射表
// 用于统一管理API端点，方便后续修改

// 用户相关API
export const USER_API = {
  REGISTER: '/user/register',
  LOGIN: '/user/login',
  INFO: '/user/info',
  SEND_CODE: '/user/send-code',
  VERIFY_CODE: '/user/verify-code',
  RESET_PASSWORD: '/user/reset-password',
  ADDRESS: '/user/address',
  ADDRESS_DEFAULT: (id) => `/user/address/${id}/default`,
  ADDRESS_BY_ID: (id) => `/user/address/${id}`,
  FAVORITES: '/user/favorites',
  FAVORITES_BY_ID: (id) => `/user/favorites/${id}`
};

// 管理员相关API
export const ADMIN_API = {
  LOGIN: '/admin/login',
  USERS: '/admin/users',
  USER_STATUS: (id) => `/admin/users/${id}/status`,
  HARDWARE: '/admin/hardware',
  HARDWARE_BY_ID: (id) => `/admin/hardware/${id}`,
  ORDERS: '/admin/orders',
  ORDER_BY_ID: (id) => `/admin/orders/${id}`,
  UPDATE_ORDER_STATUS: (id) => `/admin/orders/${id}/status`,
  STATS: '/admin/stats'
};

// 公开API
export const PUBLIC_API = {
  API_ENDPOINTS: '/api-endpoints',
  HARDWARE: '/hardware',
  HARDWARE_BY_ID: (id) => `/hardware/${id}`,
  CATEGORIES: '/categories',
  PLANS: '/plans',
  PLANS_BY_ID: (id) => `/plans/${id}`
};

// 订单相关API (用户侧)
export const ORDER_API = {
  ORDERS: '/user/orders',
  ORDER_BY_ID: (id) => `/user/orders/${id}`
};

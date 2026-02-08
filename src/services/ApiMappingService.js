// API映射服务
// 用于从后端获取API映射，避免硬编码

const API_BASE_URL = 'http://localhost:3001/api';

// 存储API映射
let apiEndpoints = null;

// 从后端获取API映射
export const fetchApiEndpoints = async (type, field) => {
  try {
    let url = `${API_BASE_URL}/api-endpoints`;

    // 如果指定了类型和字段，只获取匹配的字段
    if (type && field) {
      url += `?type=${type}&field=${field}`;
    }
    // 如果只指定了类型，获取该类型的所有API
    else if (type) {
      url += `?type=${type}`;
    }

    const response = await fetch(url);
    const data = await response.json();

    if (data.success) {
      // 如果获取的是特定类型的所有API，更新对应类型的映射
      if (type && !field) {
        if (!apiEndpoints) {
          apiEndpoints = {};
        }
        apiEndpoints[type] = data.data;
      }
      // 如果获取的是所有API映射，更新整个映射
      else if (!type && !field) {
        apiEndpoints = data.data;
      }
      // 如果获取的是特定字段，更新对应类型的对应字段
      else if (type && field) {
        if (!apiEndpoints) {
          apiEndpoints = {};
        }
        if (!apiEndpoints[type]) {
          apiEndpoints[type] = {};
        }
        apiEndpoints[type][field] = data.data[field];
      }


      return apiEndpoints;
    } else {
      console.error('API映射获取失败:', data.error);
      return null;
    }
  } catch (error) {
    console.error('获取API映射时发生错误:', error);
    return null;
  }
};

// 获取API映射
export const getApiEndpoints = () => {
  return apiEndpoints;
};

// 构建API URL
export const buildApiUrl = (endpoint) => {
  return `${API_BASE_URL}${endpoint}`;
};

// 构建带认证头的请求选项
export const buildRequestOptions = (options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  // 如果有用户token，添加认证头
  const userToken = localStorage.getItem('userToken');
  if (userToken) {
    headers.Authorization = `Bearer ${userToken}`;
  }

  return {
    headers,
    ...options
  };
};

// 获取用户API映射
export const getUserApi = () => {
  return apiEndpoints?.user || {
    // 默认值，以防API映射获取失败
    REGISTER: '/user/register',
    LOGIN: '/user/login',
    SEND_VERIFICATION_CODE: '/user/send-verification-code',
    VERIFY_VERIFICATION_CODE: '/user/verify-verification-code',
    RESET_PASSWORD: '/user/reset-password'
  };
};

// 获取管理员API映射
export const getAdminApi = () => {
  return apiEndpoints?.admin || {
    // 默认值，以防API映射获取失败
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
};

// 获取公开API映射
export const getPublicApi = () => {
  return apiEndpoints?.public || {
    // 默认值，以防API映射获取失败
    TEST: '/test',
    HARDWARE: '/hardware',
    HARDWARE_BY_ID: (id) => `/hardware/${id}`,
    CATEGORIES: '/categories',
    PLANS: '/plans',
    PLANS_BY_ID: (id) => `/plans/${id}`
  };
};

// 获取订单API映射
export const getOrderApi = () => {
  return apiEndpoints?.order || {
    // 默认值，以防API映射获取失败
    ORDERS: '/user/orders',
    ORDER_BY_ID: (id) => `/user/orders/${id}`
  };
};

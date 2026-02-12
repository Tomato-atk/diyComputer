// API服务文件，封装所有API请求方法
import { useUserStore } from '../store/user.js';

const API_BASE_URL = 'http://localhost:3001/api';

class ApiService {
  /**
   * 核心请求拦截与响应处理
   */
  async request(path, options = {}) {
    const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    // 自动注入用户 Token
    try {
      const userStore = useUserStore();
      if (userStore?.token) {
        headers.Authorization = `Bearer ${userStore.token}`;
      }
    } catch (e) {
      console.warn('UserStore未就绪或未引用');
    }

    const fetchOptions = {
      method: options.method || 'GET',
      headers,
      ...options,
      body: options.body ? JSON.stringify(options.body) : undefined
    };

    try {
      const response = await fetch(url, fetchOptions);
      const result = await response.json();

      // 1. 处理成功响应 (status: success)
      if (result.status === 'success') {
        return result.data;
      }

      // 2. 处理身份失效 (401/403)
      if (response.status === 401 || response.status === 403) {
        const userStore = useUserStore();
        userStore?.logout(); // 假设 store 有登出方法
        window.location.href = '/login';
      }

      // 3. 处理业务失败 (status: fail/error)
      throw new Error(result.message || '请求失败');
    } catch (error) {
      console.error(`API Error [${fetchOptions.method} ${path}]:`, error.message);
      throw error;
    }
  }

  // 快捷动词封装
  get(path) { return this.request(path, { method: 'GET' }); }
  post(path, body) { return this.request(path, { method: 'POST', body }); }
  put(path, body) { return this.request(path, { method: 'PUT', body }); }
  delete(path) { return this.request(path, { method: 'DELETE' }); }

  // --- 用户账户相关 ---
  register(userData) { return this.post('/user/register', userData); }
  login(username, password) { return this.post('/user/login', { username, password }); }
  sendCode(data) { return this.post('/user/send-code', data); }
  verifyCode(data) { return this.post('/user/verify-code', data); }
  resetPassword(data) { return this.post('/user/reset-password', data); }
  getUserInfo() { return this.get('/user/info'); }
  updateUserInfo(userData) { return this.put('/user/info', userData); }

  // --- 公开硬件与方案 ---
  getCategories() { return this.get('/categories'); }
  getHardwares() { return this.get('/hardware'); }
  getHardwareById(id) { return this.get(`/hardware/${id}`); }
  getPlans() { return this.get('/plans'); }
  getPlanById(id) { return this.get(`/plans/${id}`); }

  // --- 用户收货地址 (RESTful) ---
  getAddresses() { return this.get('/user/address'); }
  addAddress(data) { return this.post('/user/address', data); }
  updateAddress(id, data) { return this.put(`/user/address/${id}`, data); }
  setDefaultAddress(id) { return this.put(`/user/address/${id}/default`); }
  deleteAddress(id) { return this.delete(`/user/address/${id}`); }

  // --- 订单管理 ---
  createOrder(orderData) { return this.post('/user/orders', orderData); }
  getOrders() { return this.get('/user/orders'); }
  getOrderById(id) { return this.get(`/user/orders/${id}`); }

  // --- 收藏夹 ---
  getFavorites() { return this.get('/user/favorites'); }
  addFavorite(hardware_id) { return this.post('/user/favorites', { hardware_id }); }
  removeFavorite(favoriteId) { return this.delete(`/user/favorites/${favoriteId}`); }

  /**
   * 旧版本兼容方法 (建议逐步替换)
   */
  async fetchApiEndpoints(type, field) {
    let url = `/api-endpoints`;
    if (type) url += `?type=${type}${field ? `&field=${field}` : ''}`;
    return this.get(url);
  }
}

export default new ApiService();
// API服务文件，封装所有API请求方法
import { useUserStore } from '../store/user.js';

const API_BASE_URL = 'http://localhost:3001/api/user';

class ApiService {
  // 基础请求方法
  async request(url, options = {}) {
    try {
      // 构建请求头
      const headers = {
        'Content-Type': 'application/json',
        ...options.headers
      };

      // 尝试获取userStore
      let userStore = null;
      try {
        userStore = useUserStore();
      } catch (error) {
        console.error('获取userStore失败:', error);
      }

      // 如果有用户 token，添加认证头
      if (userStore && userStore.token) {
        headers.Authorization = `Bearer ${userStore.token}`;
      } else {
        // 兼容旧代码：尝试从localStorage获取token
        try {
          const userToken = localStorage.getItem('userToken');
          if (userToken) {
            headers.Authorization = `Bearer ${userToken}`;
          }
        } catch (error) {
          console.error('从localStorage获取token失败:', error);
        }
      }

      const response = await fetch(url, {
        headers,
        ...options
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API请求失败:', error);
      throw error;
    }
  }

  // 从后端获取API映射
  async fetchApiEndpoints(type, field) {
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

      return await this.request(url);
    } catch (error) {
      console.error('获取API映射时发生错误:', error);
      return null;
    }
  }

  // 用户注册
  async register(userData) {
    const url = `${API_BASE_URL}/register`;
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  // 用户登录
  async login(username, password) {
    const url = `${API_BASE_URL}/login`;
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
  }

  // 发送验证码
  async sendVerificationCode(data) {
    const url = `${API_BASE_URL}/send-verification-code`;
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // 验证验证码
  async verifyVerificationCode(data) {
    const url = `${API_BASE_URL}/verify-verification-code`;
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // 重置密码
  async resetPassword(data) {
    const url = `${API_BASE_URL}/reset-password`;
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // 获取硬件分类
  async getCategories() {
    const url = `${API_BASE_URL}/categories`;
    return this.request(url);
  }

  // 获取硬件列表
  async getHardwares() {
    const url = `${API_BASE_URL}/hardware`;
    return this.request(url);
  }

  // 获取硬件详情
  async getHardwareById(id) {
    const url = `${API_BASE_URL}/hardware/${id}`;
    return this.request(url);
  }

  // 获取方案列表
  async getPlans() {
    const url = `${API_BASE_URL}/plans`;
    return this.request(url);
  }

  // 获取方案详情
  async getPlanById(id) {
    const url = `${API_BASE_URL}/plans/${id}`;
    return this.request(url);
  }

  // 保存方案
  async savePlan(planData) {
    const url = `${API_BASE_URL}/plans`;
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(planData)
    });
  }

  // 获取订单列表
  async getOrders() {
    const url = `${API_BASE_URL}/orders`;
    return this.request(url);
  }

  // 获取订单详情
  async getOrderById(id) {
    const url = `${API_BASE_URL}/orders/${id}`;
    return this.request(url);
  }
}

// 导出单例
export default new ApiService();

// 导出API_BASE_URL供其他文件使用
export { API_BASE_URL };
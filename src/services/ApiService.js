// API服务文件，封装所有API请求方法
import { useUserStore } from '../store/user.js';

const API_BASE_URL = 'http://localhost:3001/api';
const USER_API_BASE_URL = 'http://localhost:3001/api/user';

class ApiService {
  // 封装通用的 fetch 请求方法（包含认证和错误处理）
  async request(url, options = {}) {
    // 初始化请求头，确保基础 Content-Type
    const headers = {
      'Content-Type': 'application/json', // 显式设置，避免后端解析失败
      ...options.headers // 先合并外部传入的 headers，避免被覆盖
    };

    // 获取用户 Token（优化获取逻辑，兼容不同场景）
    let token = null;
    try {
      // 优先从 options 传入，其次从 store 获取
      if (options.token) {
        token = options.token;
      } else {
        const userStore = useUserStore();
        token = userStore?.token;
      }
    } catch (error) {
      console.error('获取userStore失败:', error);
      // 这里可以选择抛出错误或继续（根据业务需求）
      throw new Error('用户未登录或状态异常');
    }

    // 添加认证头（确保 Token 存在才添加）
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    // 合并配置：确保 method、headers 不被覆盖
    const fetchOptions = {
      method: options.method || 'GET', // 默认 GET 方法
      headers, // 这里的 headers 已经包含了所有配置
      ...options, // 最后合并其他选项，避免覆盖关键配置
      // DELETE 请求可能不需要 body，防止误传导致 400
      body: options.method === 'DELETE' ? undefined : options.body
    };

    try {
      const response = await fetch(url, fetchOptions);

      if (!response.ok) {
        // 完整解析后端错误信息（包括非 JSON 格式）
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            const errorData = await response.json();
            // 优先取后端返回的具体错误信息
            errorMessage = errorData.message || errorData.error || errorMessage;
            // 打印完整的错误数据，方便定位
            console.error('后端返回错误详情:', errorData);
          } else {
            // 解析非 JSON 格式的错误响应
            const text = await response.text();
            errorMessage = text || errorMessage;
          }
        } catch (parseError) {
          console.error('解析错误响应失败:', parseError);
        }
        throw new Error(errorMessage);
      }

      // 解析成功响应（兼容空响应）
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      } else {
        return await response.text();
      }
    } catch (networkError) {
      console.error('请求网络错误:', networkError);
      throw networkError; // 抛出错误让上层处理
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
    const url = `${USER_API_BASE_URL}/register`;
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  // 用户登录
  async login(username, password) {
    const url = `${USER_API_BASE_URL}/login`;
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
  }

  // 发送验证码
  async sendVerificationCode(data) {
    const url = `${USER_API_BASE_URL}/send-verification-code`;
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // 验证验证码
  async verifyVerificationCode(data) {
    const url = `${USER_API_BASE_URL}/verify-verification-code`;
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // 重置密码
  async resetPassword(data) {
    const url = `${USER_API_BASE_URL}/reset-password`;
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
    const url = `${USER_API_BASE_URL}/plans`;
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(planData)
    });
  }

  // 获取订单列表
  async getOrders() {
    const url = `${USER_API_BASE_URL}/orders`;
    return this.request(url);
  }

  // 获取订单详情
  async getOrderById(id) {
    const url = `${USER_API_BASE_URL}/orders/${id}`;
    return this.request(url);
  }

  // 保存收货地址
  async saveShippingAddress(addressData) {
    const url = `${USER_API_BASE_URL}/shipping-address`;
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(addressData)
    });
  }

  // 更新收货地址
  async updateShippingAddress(addressId, addressData) {
    const url = `${USER_API_BASE_URL}/shipping-address/${addressId}`;
    console.log('更新收货地址请求URL:', url);
    console.log('更新收货地址请求数据:', addressData);
    try {
      const response = await this.request(url, {
        method: 'PUT',
        body: JSON.stringify(addressData)
      });
      console.log('更新收货地址成功:', response);
      return response;
    } catch (error) {
      console.error('更新收货地址失败:', error);
      throw error;
    }
  }

  // 获取订单硬件信息
  async getOrderHardware(orderId) {
    const url = `${USER_API_BASE_URL}/orders/${orderId}/hardware`;
    return this.request(url);
  }

  // 获取收货地址信息
  async getShippingAddress(addressId) {
    const url = `${USER_API_BASE_URL}/shipping-address/${addressId}`;
    try {
      const response = await this.request(url);
      return response;
    } catch (error) {
      console.error('获取收货地址失败:', error);
      return null;
    }
  }

  // 获取用户收货地址列表
  async getShippingAddresses() {
    const url = `${USER_API_BASE_URL}/shipping-address`;
    try {
      const response = await this.request(url);
      return response;
    } catch (error) {
      console.error('获取收货地址列表失败:', error);
      return [];
    }
  }

  // 删除收货地址
  async deleteShippingAddress(addressId) {
    if (!addressId || isNaN(Number(addressId))) {
      throw new Error('收货地址ID必须是有效数字'); // 提前校验 ID 格式
    }

    const url = `${USER_API_BASE_URL}/shipping-address/${addressId}`;
    return this.request(url, {
      method: 'DELETE' // 明确指定 DELETE 方法
    });
  }

  // 获取用户信息
  async getUserInfo() {
    const url = `${USER_API_BASE_URL}/info`;
    return this.request(url);
  }

  // 更新用户信息
  async updateUserInfo(userData) {
    const url = `${USER_API_BASE_URL}/info`;
    return this.request(url, {
      method: 'PUT',
      body: JSON.stringify(userData)
    });
  }

  // 获取地址列表
  async getAddresses() {
    const url = `${USER_API_BASE_URL}/shipping-address`;
    return this.request(url);
  }

  // 添加地址
  async addAddress(addressData) {
    const url = `${USER_API_BASE_URL}/shipping-address`;
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(addressData)
    });
  }

  // 更新地址
  async updateAddress(addressId, addressData) {
    const url = `${USER_API_BASE_URL}/shipping-address/${addressId}`;
    return this.request(url, {
      method: 'PUT',
      body: JSON.stringify(addressData)
    });
  }

  // 设置默认地址
  async setDefaultAddress(addressId) {
    const url = `${USER_API_BASE_URL}/shipping-address/${addressId}/default`;
    return this.request(url, {
      method: 'PUT'
    });
  }

  // 删除地址
  async deleteAddress(addressId) {
    const url = `${USER_API_BASE_URL}/shipping-address/${addressId}`;
    return this.request(url, {
      method: 'DELETE'
    });
  }

  // 获取收藏列表
  async getFavorites() {
    const url = `${USER_API_BASE_URL}/favorites`;
    return this.request(url);
  }

  // 移除收藏
  async removeFavorite(favoriteId) {
    const url = `${USER_API_BASE_URL}/favorites/${favoriteId}`;
    return this.request(url, {
      method: 'DELETE'
    });
  }
}

// 导出单例
export default new ApiService();

// 导出API_BASE_URL和USER_API_BASE_URL供其他文件使用
export { API_BASE_URL, USER_API_BASE_URL };
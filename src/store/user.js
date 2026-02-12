import { defineStore } from 'pinia'
import { USER_API_BASE_URL } from '../services/ApiService.js'

export const useUserStore = defineStore('user', {
  state: () => ({
    user: null,
    token: null,
    isLoading: false,
    error: null
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    currentUser: (state) => state.user
  },

  actions: {
    // 初始化用户状态，从localStorage加载
    init() {
      const savedUser = localStorage.getItem('user')
      const savedToken = localStorage.getItem('userToken')

      if (savedUser) {
        try {
          this.user = JSON.parse(savedUser)
        } catch (error) {
          console.error('解析用户数据失败:', error)
        }
      }

      if (savedToken) {
        this.token = savedToken
      }
    },

    // 登录
    async login(username, password, phone, verificationCode) {
      this.isLoading = true
      this.error = null

      try {
        // 调用后端登录 API
        const response = await fetch(`${USER_API_BASE_URL}/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ username, password, phone, verificationCode })
        })

        const data = await response.json()

        if (data.success) {
          // 登录成功
          this.user = data.user || null
          this.token = data.token

          // 保存到localStorage
          if (data.user) {
            localStorage.setItem('user', JSON.stringify(data.user))
          }
          if (data.token) {
            localStorage.setItem('userToken', data.token)
          }

          return true
        } else {
          this.error = data.message || data.error || '登录失败'
          return false
        }
      } catch (error) {
        console.error('登录请求失败:', error)
        this.error = '网络错误，请稍后重试'
        return false
      } finally {
        this.isLoading = false
      }
    },

    // 登出
    logout() {
      this.user = null
      this.token = null
      this.error = null

      // 清除localStorage
      localStorage.removeItem('user')
      localStorage.removeItem('userToken')
    },

    // 更新用户信息
    updateUser(userInfo) {
      this.user = { ...this.user, ...userInfo }

      // 保存到localStorage
      if (this.user) {
        localStorage.setItem('user', JSON.stringify(this.user))
      }
    }
  }
})

import { defineStore } from 'pinia'
import ApiService from '../services/ApiService.js'

export const useUserStore = defineStore('user', {
  state: () => ({
    user: null,
    token: null,
    isLoading: false,
    error: null
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    currentUser: (state) => state.user,
    userId: (state) => state.user?.id || state.user?.userId
  },

  actions: {
    // 初始化用户状态
    init() {
      const savedUser = localStorage.getItem('user')
      const savedToken = localStorage.getItem('userToken')

      if (savedToken) {
        this.token = savedToken
        if (savedUser) {
          try {
            this.user = JSON.parse(savedUser)
          } catch (error) {
            console.error('存储数据解析失败:', error)
            this.logout()
          }
        }
      }
    },

    // 登录
    async login(username, password) {
      this.isLoading = true
      this.error = null

      try {
        // 使用 ApiService 调用后端，它会自动抛出非成功响应的错误
        const data = await ApiService.login(username, password)
        
        // 这里的 data 对应后端返回的 data 字段: { user, token }
        this.user = data.user
        this.token = data.token

        // 持久化存储
        localStorage.setItem('user', JSON.stringify(this.user))
        localStorage.setItem('userToken', this.token)

        return true
      } catch (error) {
        // 捕获 ApiService 抛出的后端错误消息
        this.error = error.message || '登录失败，请检查账号密码'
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
      localStorage.removeItem('user')
      localStorage.removeItem('userToken')
    },

    // 更新用户信息 (例如修改个人资料后同步 Store)
    updateUser(userInfo) {
      this.user = { ...this.user, ...userInfo }
      localStorage.setItem('user', JSON.stringify(this.user))
    },

    // 刷新用户信息 (从后端获取最新数据)
    async refreshUserInfo() {
      try {
        const userInfo = await ApiService.getUserInfo()
        this.updateUser(userInfo)
      } catch (error) {
        console.error('同步用户信息失败:', error)
      }
    }
  }
})

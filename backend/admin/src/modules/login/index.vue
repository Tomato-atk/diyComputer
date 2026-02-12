<template>
  <div class="admin-login">
    <div class="login-wrapper">
      <!-- 左侧图片区域 -->
      <div class="login-left">
        <div class="left-content">
          <div class="logo-container">
            <div class="logo-icon">
              <el-icon :size="50">
                <Monitor />
              </el-icon>
            </div>
            <h2>电脑配置系统</h2>
            <p>专业的电脑DIY装配选配系统</p>
          </div>
          <div class="feature-list">
            <div class="feature-item"><el-icon>
                <Flag />
              </el-icon><span>硬件管理</span></div>
            <div class="feature-item"><el-icon>
                <ShoppingBag />
              </el-icon><span>订单管理</span></div>
            <div class="feature-item"><el-icon>
                <DataAnalysis />
              </el-icon><span>数据分析</span></div>
          </div>
        </div>
      </div>

      <!-- 右侧登录表单区域 -->
      <div class="login-right">
        <div class="login-container">
          <div class="login-header">
            <h1>管理员登录</h1>
            <p>请输入您的管理员账号和密码</p>
          </div>

          <el-form :model="loginForm" :rules="rules" ref="loginFormRef" label-position="top" @submit.prevent>
            <el-form-item prop="username" label="用户名">
              <el-input v-model="loginForm.username" placeholder="管理员账号" :prefix-icon="User" clearable autofocus />
            </el-form-item>
            <el-form-item prop="password" label="密码">
              <el-input v-model="loginForm.password" type="password" placeholder="管理员密码" :prefix-icon="Lock"
                show-password @keyup.enter="handleLogin" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleLogin" :loading="loading" class="login-btn">
                {{ loading ? '正在验证身份...' : '立即登录' }}
              </el-button>
            </el-form-item>
          </el-form>

          <div class="login-footer">
            <p>© 2026 电脑配置系统 管理员后台</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElNotification } from 'element-plus' // 使用更高级的 Notification
import { User, Lock, Monitor, Flag, ShoppingBag, DataAnalysis } from '@element-plus/icons-vue'
import ApiService from '../../services/ApiService.js'

const router = useRouter()
const loginFormRef = ref(null)
const loading = ref(false)

const loginForm = ref({
  username: '',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入管理员账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入管理员密码', trigger: 'blur' }]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return

  try {
    await loginFormRef.value.validate()
    loading.value = true

    // 调用重构后的 Service
    const data = await ApiService.adminLogin(loginForm.value.username, loginForm.value.password)

    // 存储 Token 和用户信息
    ApiService.saveAdminUser(data)

    // 登录成功的视觉反馈
    ElNotification({
      title: '登录成功',
      message: `欢迎回来, ${data.username}`,
      type: 'success',
      duration: 2000
    })

    router.push('/dashboard')
  } catch (error) {
    // 接口抛出的错误会自动包含在 error.message 中
    if (error.message) {
      ElNotification({
        title: '登录失败',
        message: error.message,
        type: 'error'
      })
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.admin-login {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f0f2f5;
}

.login-wrapper {
  display: flex;
  width: 1000px;
  height: 550px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

/* 左侧图片区域 */
.login-left {
  flex: 1;
  background-image: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  padding: 40px;
}

.left-content {
  text-align: center;
  max-width: 300px;
}

.logo-container {
  margin-bottom: 40px;
}

.logo-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100px;
  height: 100px;
  background-color: rgba(255, 255, 255, 0.2);
  color: #fff;
  border-radius: 50%;
  margin-bottom: 20px;
  font-size: 50px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
}

.left-content h2 {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 10px;
}

.left-content p {
  font-size: 16px;
  margin-bottom: 40px;
  opacity: 0.9;
}

.feature-list {
  text-align: left;
}

.feature-item {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  font-size: 14px;
}

.feature-item i {
  font-size: 20px;
  margin-right: 12px;
  width: 30px;
  text-align: center;
}

/* 右侧登录表单区域 */
.login-right {
  flex: 1;
  padding: 60px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.login-container {
  width: 100%;
  max-width: 350px;
  transition: all 0.3s ease;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h1 {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 8px;
}

.login-header p {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

/* 表单 */
.login-form {
  margin-bottom: 30px;
}

.form-input {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.form-input:hover {
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.form-input.is-focus .el-input__wrapper {
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.3);
}

.login-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  margin-top: 10px;
}

.login-btn:hover {
  background-color: #66b1ff;
}

.login-btn:active {
  background-color: #3a8ee6;
}

.login-footer {
  text-align: center;
}

.login-footer p {
  font-size: 12px;
  color: #909399;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .login-left {
    display: none;
  }

  .login-wrapper {
    width: 400px;
    height: auto;
  }
}
</style>

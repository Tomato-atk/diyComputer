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
            <div class="feature-item">
              <el-icon :size="20">
                <Flag />
              </el-icon>
              <span>专业的硬件管理</span>
            </div>
            <div class="feature-item">
              <el-icon :size="20">
                <ShoppingBag />
              </el-icon>
              <span>智能的订单管理</span>
            </div>
            <div class="feature-item">
              <el-icon :size="20">
                <DataAnalysis />
              </el-icon>
              <span>全面的数据分析</span>
            </div>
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

          <div class="login-form">
            <el-form :model="loginForm" :rules="rules" ref="loginFormRef" label-position="top">
              <el-form-item prop="username" label="用户名">
                <el-input v-model="loginForm.username" placeholder="请输入管理员用户名" :prefix-icon="User" class="form-input"
                  @keyup.enter="login"></el-input>
              </el-form-item>
              <el-form-item prop="password" label="密码">
                <el-input v-model="loginForm.password" type="password" placeholder="请输入管理员密码" :prefix-icon="Lock"
                  class="form-input" @keyup.enter="login"></el-input>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="login" :loading="loading" class="login-btn">
                  {{ loading ? '登录中...' : '登录' }}
                </el-button>
              </el-form-item>
            </el-form>
          </div>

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
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
}

const login = async () => {
  if (!loginFormRef.value) return

  loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        // 调用后端API进行登录验证
        const response = await ApiService.adminLogin(loginForm.value.username, loginForm.value.password)

        if (response.success) {
          // 登录成功，保存登录状态
          const adminUser = {
            ...response.user,
            token: response.token
          }
          localStorage.setItem('adminUser', JSON.stringify(adminUser))
          // 跳转到仪表盘
          router.push('/dashboard')
        } else {
          alert(response.message || '用户名或密码错误')
        }
      } catch (error) {
        console.error('登录失败:', error)
        alert('登录失败，请稍后重试')
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.admin-login {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f8f9fa;
}

.login-wrapper {
  display: flex;
  width: 900px;
  max-width: 95%;
  height: 600px;
  background-color: #ffffff;
  border-radius: 16px;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  transition: all 0.3s ease;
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
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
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
  padding: 12px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
  background-color: #409eff;
  border: none;
  color: #fff;
  transition: all 0.3s ease;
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
@media (max-width: 992px) {
  .login-wrapper {
    flex-direction: column;
    height: auto;
  }

  .login-left {
    padding: 40px 20px;
  }

  .login-right {
    padding: 40px 20px;
  }
}

@media (max-width: 768px) {
  .login-container {
    max-width: 100%;
  }

  .login-header h1 {
    font-size: 20px;
  }

  .login-header p {
    font-size: 12px;
  }

  .left-content h2 {
    font-size: 24px;
  }

  .left-content p {
    font-size: 14px;
  }

  .logo-icon {
    width: 80px;
    height: 80px;
    font-size: 40px;
  }

  .login-btn {
    padding: 10px;
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .login-wrapper {
    max-width: 95%;
  }

  .login-left,
  .login-right {
    padding: 30px 20px;
  }

  .login-header h1 {
    font-size: 18px;
  }

  .left-content h2 {
    font-size: 20px;
  }

  .logo-icon {
    width: 60px;
    height: 60px;
    font-size: 30px;
  }
}
</style>

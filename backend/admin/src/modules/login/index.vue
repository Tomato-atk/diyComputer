<template>
  <div class="admin-login">
    <div class="login-container">
      <div class="login-header">
        <div class="login-icon">
          <i class="el-icon-s-custom"></i>
        </div>
        <h1>管理员登录</h1>
        <p>请输入您的管理员账号和密码</p>
      </div>

      <div class="login-form">
        <el-form :model="loginForm" :rules="rules" ref="loginFormRef" label-position="top">
          <el-form-item prop="username" label="用户名">
            <el-input v-model="loginForm.username" placeholder="请输入管理员用户名" :prefix-icon="User"
              class="form-input"></el-input>
          </el-form-item>
          <el-form-item prop="password" label="密码">
            <el-input v-model="loginForm.password" type="password" placeholder="请输入管理员密码" :prefix-icon="Lock"
              class="form-input"></el-input>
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
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { User, Lock } from '@element-plus/icons-vue'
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
          localStorage.setItem('adminToken', response.token)
          localStorage.setItem('adminUser', JSON.stringify(response.user))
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
  background-image: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-container {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 400px;
  max-width: 90%;
  transition: all 0.3s ease;
}

.login-container:hover {
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  background-color: #409eff;
  color: #fff;
  border-radius: 50%;
  margin-bottom: 20px;
  font-size: 40px;
  box-shadow: 0 4px 15px rgba(64, 158, 255, 0.3);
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
@media (max-width: 768px) {
  .login-container {
    padding: 30px 20px;
  }

  .login-header h1 {
    font-size: 20px;
  }

  .login-header p {
    font-size: 12px;
  }

  .login-icon {
    width: 60px;
    height: 60px;
    font-size: 30px;
    margin-bottom: 15px;
  }

  .login-btn {
    padding: 10px;
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .login-container {
    padding: 20px 15px;
  }

  .login-header h1 {
    font-size: 18px;
  }

  .login-icon {
    width: 50px;
    height: 50px;
    font-size: 25px;
    margin-bottom: 10px;
  }
}
</style>

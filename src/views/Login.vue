<template>
  <div class="user-login">
    <div class="login-container">
      <div class="login-header">
        <div class="login-icon">
          <component is="Key" class="el-icon"></component>
        </div>
        <h1>用户登录</h1>
        <p>请输入您的账号信息</p>
      </div>
      <div class="login-form">
        <el-form :model="loginForm" :rules="rules" ref="loginFormRef" label-position="top">
          <el-form-item prop="username" label="请输入用户名">
            <el-input v-model="loginForm.username" placeholder="请输入您的用户名" :prefix-icon="User" class="form-input"></el-input>
          </el-form-item>
          <el-form-item prop="password" label="请输入密码">
            <el-input v-model="loginForm.password" :type="passwordVisible ? 'text' : 'password'" placeholder="请输入您的密码" :prefix-icon="Lock" class="form-input" @keyup.enter="login">
              <template #suffix>
                <span class="password-toggle" @click="togglePasswordVisibility">
                  <el-icon :size="20"><component :is="passwordVisible ? View : Hide" /></el-icon>
                </span>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item class="remember-forgot">
            <el-checkbox v-model="loginForm.remember" class="remember-checkbox">记住密码</el-checkbox>
            <router-link to="/forgot-password" type="primary" class="forgot-link">忘记密码？</router-link>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="login" class="login-btn">
              <span v-if="!loading">登录</span>
              <el-icon v-else class="is-loading"><Loading /></el-icon>
            </el-button>
          </el-form-item>
          <el-form-item class="register-link">
            <span>还没有账号？</span>
            <router-link to="/register" class="register-btn">立即注册</router-link>
          </el-form-item>
        </el-form>
      </div>
      <div class="login-footer">
        <p>© 2026 电脑配置系统</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { Key, User, Lock, Loading, View, Hide } from '@element-plus/icons-vue'
import { API_ENDPOINTS, buildApiUrl } from '../config/api'

const router = useRouter()
const loginFormRef = ref(null)
const loading = ref(false)
const passwordVisible = ref(false)

const loginForm = reactive({
  username: '',
  password: '',
  remember: false
})

// 页面加载时从本地存储读取保存的密码
const loadSavedCredentials = () => {
  const savedUser = localStorage.getItem('userCredentials')
  if (savedUser) {
    const credentials = JSON.parse(savedUser)
    loginForm.username = credentials.username
    loginForm.password = credentials.password
    loginForm.remember = true
  }
}

// 调用函数加载保存的凭证
loadSavedCredentials()

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
}

const togglePasswordVisibility = () => {
  passwordVisible.value = !passwordVisible.value
}

// 保存用户信息到本地存储
const saveUserToLocalStorage = (user) => {
  localStorage.setItem('currentUser', JSON.stringify(user))
}

const login = async () => {
  if (loginFormRef.value) {
    loginFormRef.value.validate((valid) => {
      if (valid) {
        loading.value = true
        // 调用后端登录 API
        const loginUrl = buildApiUrl(API_ENDPOINTS.USER_LOGIN)
        fetch(loginUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            username: loginForm.username,
            password: loginForm.password
          })
        })
        .then(response => response.json())
        .then(data => {
          loading.value = false
          if (data.success) {
            // 登录成功，保存用户状态到本地存储
            const user = {
              id: data.user.user_id,
              username: data.user.username,
              nickname: data.user.nickname,
              phone: data.user.phone,
              email: data.user.email,
              registrationTime: data.user.registration_time
            }
            saveUserToLocalStorage(user)
            
            // 根据用户选择保存或清除密码
            if (loginForm.remember) {
              localStorage.setItem('userCredentials', JSON.stringify({
                username: loginForm.username,
                password: loginForm.password
              }))
            } else {
              localStorage.removeItem('userCredentials')
            }
            
            router.push('/')
          } else {
            alert('用户名或密码错误')
          }
        })
        .catch(error => {
          console.error('登录请求失败:', error)
          loading.value = false
          alert('网络错误，请稍后重试')
        })
      }
    })
  }
}

const forgotPassword = () => {
  alert('忘记密码功能暂未实现，请联系系统管理员')
}
</script>

<style scoped>
.user-login {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f8f9fa;
}

.login-container {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 400px;
  max-width: 90%;
  transition: all 0.3s ease;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-icon {
  width: 80px;
  height: 80px;
  background-color: #409eff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
}

.login-icon .el-icon {
  font-size: 40px;
  color: #fff;
}

.login-header h1 {
  font-size: 28px;
  color: #303133;
  margin-bottom: 8px;
  font-weight: 600;
}

.login-header p {
  color: #909399;
  font-size: 14px;
  margin-bottom: 0;
}

.login-form {
  margin-top: 10px;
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

.remember-forgot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.remember-checkbox {
  font-size: 14px;
  color: #606266;
  cursor: pointer;
}

.forgot-link {
  margin-left: 20px;
}

.register-link {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  font-size: 14px;
  color: #606266;
}

.register-btn {
  color: #409eff;
  text-decoration: none;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.register-btn:hover {
  color: #66b1ff;
  background-color: rgba(64, 158, 255, 0.1);
}

.login-btn {
  width: 100%;
  padding: 12px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
  transition: all 0.3s ease;
  background-color: #409eff;
  border: none;
  color: #fff;
}

.login-btn:hover {
  background-color: #66b1ff;
}

.login-btn:active {
  background-color: #3a8ee6;
}

.password-toggle {
  cursor: pointer;
  color: #909399;
  transition: color 0.3s ease;
  padding: 8px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.password-toggle:hover {
  color: #409eff;
}

.login-footer {
  text-align: center;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.login-footer p {
  color: #c0c4cc;
  font-size: 12px;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-container {
    padding: 32px 24px;
    width: 100%;
    margin: 0 20px;
  }
  
  .login-header h1 {
    font-size: 24px;
  }
  
  .login-icon {
    width: 64px;
    height: 64px;
  }
  
  .login-icon .el-icon {
    font-size: 32px;
  }
}

@media (max-width: 480px) {
  .login-container {
    padding: 24px 20px;
  }
  
  .login-header h1 {
    font-size: 22px;
  }
  
  .remember-forgot {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .login-btn {
    padding: 10px;
    font-size: 14px;
  }
  
  .form-input {
    margin-bottom: 12px;
  }
}

.el-form-item {
  margin-bottom: 20px;
}

.el-form-item__error {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 4px;
  font-size: 12px;
  color: #f56c6c;
}
</style>
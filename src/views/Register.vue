<template>
  <div class="register">
    <!-- 导航栏 -->
    <Header />

    <div class="container">
      <!-- 页面标题 -->
      <h1 class="page-title">用户注册</h1>

      <!-- 错误提示 -->
      <div v-if="error" class="error-message">
        <div class="error-content">
          <i class="el-icon-error"></i>
          <span>{{ error }}</span>
          <button class="close-btn" @click="error = ''">&times;</button>
        </div>
      </div>

      <!-- 成功提示 -->
      <div v-if="success" class="success-message">
        <div class="success-content">
          <i class="el-icon-success"></i>
          <span>{{ success }}</span>
          <button class="close-btn" @click="success = ''">&times;</button>
        </div>
      </div>

      <!-- 注册表单 -->
      <div class="register-form">
        <form @submit.prevent="register">
          <div class="form-group">
            <label>用户名</label>
            <input type="text" v-model="form.username" placeholder="请输入用户名" required>
          </div>
          <div class="form-group">
            <label>昵称</label>
            <input type="text" v-model="form.nickname" placeholder="请输入昵称">
          </div>
          <div class="form-group">
            <label>手机号</label>
            <input type="tel" v-model="form.phone" placeholder="请输入手机号">
          </div>
          <div class="form-group">
            <label>邮箱</label>
            <input type="email" v-model="form.email" placeholder="请输入邮箱">
          </div>
          <div class="form-group">
            <label>密码</label>
            <input type="password" v-model="form.password" placeholder="请输入密码" required>
          </div>
          <div class="form-group">
            <label>确认密码</label>
            <input type="password" v-model="form.confirmPassword" placeholder="请确认密码" required>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn-primary" :disabled="loading">注册</button>
            <router-link to="/login" class="btn-secondary">已有账号？去登录</router-link>
          </div>
        </form>
      </div>
    </div>

    <!-- 底部 -->
    <Footer />
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import Header from '../components/Header.vue'
import Footer from '../components/Footer.vue'
import ApiService from '../services/ApiService.js'

const router = useRouter()
const loading = ref(false)
const error = ref('')
const success = ref('')

const form = reactive({
  username: '',
  nickname: '',
  phone: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const register = async () => {
  try {
    // 验证密码
    if (form.password !== form.confirmPassword) {
      error.value = '两次输入的密码不一致'
      return
    }

    loading.value = true
    error.value = ''

    // 调用注册API
    const response = await ApiService.register({
      username: form.username,
      nickname: form.nickname,
      phone: form.phone,
      email: form.email,
      password: form.password
    })

    success.value = '注册成功！请登录'
    
    // 3秒后跳转到登录页
    setTimeout(() => {
      router.push('/login')
    }, 3000)
  } catch (err) {
    error.value = err.message || '注册失败，请稍后重试'
    console.error('注册失败:', err)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px 20px;
}

.page-title {
  font-size: 32px;
  color: #333;
  margin-bottom: 40px;
  text-align: center;
}

/* 错误提示 */
.error-message {
  background-color: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.error-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.error-content i {
  color: #ff4d4f;
  font-size: 20px;
}

.error-content span {
  flex: 1;
  color: #ff4d4f;
  font-size: 14px;
}

/* 成功提示 */
.success-message {
  background-color: #f0f9eb;
  border: 1px solid #b7eb8f;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.success-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.success-content i {
  color: #52c41a;
  font-size: 20px;
}

.success-content span {
  flex: 1;
  color: #52c41a;
  font-size: 14px;
}

/* 关闭按钮 */
.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #999;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background-color: rgba(0, 0, 0, 0.1);
  color: #333;
}

/* 注册表单 */
.register-form {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 40px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.form-group input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s ease;
}

.form-group input:focus {
  outline: none;
  border-color: #f00;
  box-shadow: 0 0 0 2px rgba(255, 0, 0, 0.1);
}

.form-actions {
  display: flex;
  gap: 20px;
  margin-top: 40px;
}

/* 按钮样式 */
.btn-primary {
  flex: 1;
  padding: 12px;
  background-color: #f00;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary:hover:not(:disabled) {
  background-color: #d00;
  transform: translateY(-2px);
}

.btn-primary:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.btn-secondary {
  flex: 1;
  padding: 12px;
  background-color: #f0f0f0;
  color: #333;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
  text-align: center;
  text-decoration: none;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
  border-color: #ccc;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .container {
    padding: 20px 15px;
  }

  .page-title {
    font-size: 24px;
    margin-bottom: 30px;
  }

  .register-form {
    padding: 20px;
  }

  .form-actions {
    flex-direction: column;
  }

  .btn-primary,
  .btn-secondary {
    width: 100%;
  }
}
</style>

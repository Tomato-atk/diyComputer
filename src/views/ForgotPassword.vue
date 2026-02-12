<template>
  <div class="forgot-password">
    <!-- 导航栏 -->
    <Header />

    <div class="container">
      <!-- 页面标题 -->
      <h1 class="page-title">忘记密码</h1>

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

      <!-- 忘记密码表单 -->
      <div class="forgot-password-form">
        <form @submit.prevent="resetPassword">
          <div class="form-group">
            <label>邮箱</label>
            <input type="email" v-model="form.email" placeholder="请输入注册时的邮箱" required>
          </div>
          <div class="form-group">
            <label>验证码</label>
            <div class="verification-code">
              <input type="text" v-model="form.verificationCode" placeholder="请输入验证码" required>
              <button type="button" class="send-code-btn" :disabled="counting" @click="sendVerificationCode">
                {{ counting ? `${countdown}秒后重发` : '发送验证码' }}
              </button>
            </div>
          </div>
          <div class="form-group">
            <label>新密码</label>
            <input type="password" v-model="form.newPassword" placeholder="请输入新密码" required>
          </div>
          <div class="form-group">
            <label>确认新密码</label>
            <input type="password" v-model="form.confirmPassword" placeholder="请确认新密码" required>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn-primary" :disabled="loading">重置密码</button>
            <router-link to="/login" class="btn-secondary">返回登录</router-link>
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
const counting = ref(false)
const countdown = ref(60)
let countdownTimer = null

const form = reactive({
  email: '',
  verificationCode: '',
  newPassword: '',
  confirmPassword: ''
})

// 发送验证码
const sendVerificationCode = async () => {
  try {
    if (!form.email) {
      error.value = '请输入邮箱'
      return
    }

    loading.value = true
    error.value = ''

    // 调用发送验证码API
    await ApiService.sendVerificationCode({ email: form.email })

    success.value = '验证码已发送，请注意查收'
    startCountdown()
  } catch (err) {
    error.value = err.message || '发送验证码失败，请稍后重试'
    console.error('发送验证码失败:', err)
  } finally {
    loading.value = false
  }
}

// 开始倒计时
const startCountdown = () => {
  counting.value = true
  countdown.value = 60

  if (countdownTimer) {
    clearInterval(countdownTimer)
  }

  countdownTimer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(countdownTimer)
      counting.value = false
    }
  }, 1000)
}

// 重置密码
const resetPassword = async () => {
  try {
    // 验证密码
    if (form.newPassword !== form.confirmPassword) {
      error.value = '两次输入的密码不一致'
      return
    }

    loading.value = true
    error.value = ''

    // 调用重置密码API
    await ApiService.resetPassword({
      email: form.email,
      verificationCode: form.verificationCode,
      newPassword: form.newPassword
    })

    success.value = '密码重置成功！请登录'
    
    // 3秒后跳转到登录页
    setTimeout(() => {
      router.push('/login')
    }, 3000)
  } catch (err) {
    error.value = err.message || '重置密码失败，请稍后重试'
    console.error('重置密码失败:', err)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.forgot-password {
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

/* 忘记密码表单 */
.forgot-password-form {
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

/* 验证码输入框 */
.verification-code {
  display: flex;
  gap: 10px;
}

.verification-code input {
  flex: 1;
}

.send-code-btn {
  padding: 0 20px;
  background-color: #f0f0f0;
  color: #333;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.send-code-btn:hover:not(:disabled) {
  background-color: #e0e0e0;
  border-color: #ccc;
}

.send-code-btn:disabled {
  background-color: #f5f5f5;
  color: #999;
  cursor: not-allowed;
  border-color: #e8e8e8;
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

  .forgot-password-form {
    padding: 20px;
  }

  .verification-code {
    flex-direction: column;
  }

  .send-code-btn {
    padding: 12px;
    text-align: center;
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
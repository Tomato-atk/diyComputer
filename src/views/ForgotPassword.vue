<template>
  <div class="forgot-password-page">
    <Header />

    <div class="container"> <el-card class="forgot-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <el-icon :size="24" color="#f56c6c">
              <Lock />
            </el-icon>
            <h2>重置密码</h2>
          </div>
        </template>

        <el-form :model="form" :rules="rules" ref="formRef" label-position="top">
          <!-- 用户名 -->
          <el-form-item label="用户名" prop="username">
            <el-input v-model="form.username" placeholder="请输入您的账号名" :prefix-icon="User" />
          </el-form-item>

          <!-- 邮箱 -->
          <el-form-item label="绑定邮箱" prop="email">
            <el-input v-model="form.email" placeholder="注册时使用的邮箱地址" :prefix-icon="Message" />
          </el-form-item>

          <!-- 验证码 -->
          <el-form-item label="验证码" prop="code">
            <div class="verify-group">
              <el-input v-model="form.code" placeholder="6位验证码" maxlength="6" />
              <el-button type="primary" :disabled="counting || !form.email || !form.username" @click="handleSendCode"
                :loading="sendingCode">
                {{ counting ? `${countdown}s 后重发` : '获取验证码' }}
              </el-button>
            </div>
          </el-form-item>

          <!-- 新密码 -->
          <el-form-item label="新密码" prop="newPassword">
            <el-input v-model="form.newPassword" type="password" placeholder="6-18位字母或数字" show-password
              :prefix-icon="Lock" />
          </el-form-item>

          <!-- 确认密码 -->
          <el-form-item label="确认新密码" prop="confirmPassword">
            <el-input v-model="form.confirmPassword" type="password" placeholder="请再次输入新密码" show-password
              :prefix-icon="Lock" />
          </el-form-item>

          <div class="form-actions">
            <el-button type="danger" class="submit-btn" :loading="loading" @click="handleReset">
              重置密码
            </el-button>
            <router-link to="/login" class="back-link">
              <el-button link>返回登录</el-button>
            </router-link>
          </div>
        </el-form>
      </el-card>
    </div>

    <Footer />
  </div>
</template>

<script setup>
import { ref, reactive, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElNotification } from 'element-plus'
import { User, Message, Lock } from '@element-plus/icons-vue'
import ApiService from '../services/ApiService.js'
import Header from '../components/Header.vue'
import Footer from '../components/Footer.vue'

const router = useRouter()
const formRef = ref(null)
const loading = ref(false)
const sendingCode = ref(false)
const counting = ref(false)
const countdown = ref(60)
let timer = null

const form = reactive({
  username: '',
  email: '',
  code: '',
  newPassword: '',
  confirmPassword: ''
})

// 表单校验规则
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
  ],
  code: [{ required: true, message: '请输入验证码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 18, message: '长度在 6 到 18 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== form.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 发送验证码
const handleSendCode = async () => {
  sendingCode.value = true
  try {
    // 适配后端：send-code 需要 username 和 email
    await ApiService.sendCode({
      username: form.username,
      email: form.email
    })

    ElMessage.success('验证码已发送至您的邮箱')
    startCountdown()
  } catch (err) {
    ElMessage.error(err.message || '发送失败，请检查用户名和邮箱是否匹配')
  } finally {
    sendingCode.value = false
  }
}

const startCountdown = () => {
  counting.value = true
  countdown.value = 60
  timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
      counting.value = false
    }
  }, 1000)
}

// 提交重置
const handleReset = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    loading.value = true
    try {
      // 适配后端接口参数名
      await ApiService.resetPassword({
        username: form.username,
        contact: form.email,
        code: form.code,
        newPassword: form.newPassword
      })

      ElNotification({
        title: '重置成功',
        message: '您的密码已成功更新，请尝试登录',
        type: 'success'
      })

      router.push('/login')
    } catch (err) {
      ElMessage.error(err.message || '重置失败')
    } finally {
      loading.value = false
    }
  })
}

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.forgot-password-page {
  min-height: 100vh;
  background-color: #f8f9fa;
}

.container {
  display: flex;
  justify-content: center;
  padding: 80px 20px;
}

.forgot-card {
  width: 100%;
  max-width: 450px;
  border-radius: 12px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}

.verify-group {
  display: flex;
  gap: 12px;
}

.form-actions {
  margin-top: 32px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.submit-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  font-weight: bold;
}

.back-link {
  text-align: center;
}

:deep(.el-form-item__label) {
  font-weight: 600;
  padding-bottom: 4px;
}

@media (max-width: 480px) {
  .container {
    padding: 40px 15px;
  }
}
</style>
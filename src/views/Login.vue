<template>
  <div class="user-login">
    <div class="login-wrapper">
      <el-card class="login-card" shadow="hover">
        <template #header>
          <div class="login-header">
            <div class="login-icon">
              <el-icon :size="40" color="#fff">
                <Key />
              </el-icon>
            </div>
            <h1>用户登录</h1>
            <p>专业的电脑DIY装配选配系统</p>
          </div>
        </template>

        <el-form :model="loginForm" :rules="rules" ref="loginFormRef" label-position="top" @submit.prevent>
          <el-form-item prop="username" label="用户名">
            <el-input v-model="loginForm.username" placeholder="请输入您的用户名" :prefix-icon="User" clearable />
          </el-form-item>

          <el-form-item prop="password" label="密码">
            <el-input v-model="loginForm.password" :type="passwordVisible ? 'text' : 'password'" placeholder="请输入您的密码"
              :prefix-icon="Lock" show-password @keyup.enter="handleLogin" />
          </el-form-item>

          <div class="remember-forgot">
            <el-checkbox v-model="loginForm.remember">记住密码</el-checkbox>
            <router-link to="/forgot-password" class="forgot-link">忘记密码？</router-link>
          </div>

          <el-form-item>
            <el-button type="danger" @click="handleLogin" class="login-btn" :loading="userStore.isLoading">
              {{ userStore.isLoading ? '正在登录...' : '立即登录' }}
            </el-button>
          </el-form-item>

          <div class="register-tip">
            还没有账号？<router-link to="/register">立即注册</router-link>
          </div>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Key } from '@element-plus/icons-vue'
import { useUserStore } from '../store/user.js'

const router = useRouter()
const userStore = useUserStore()
const loginFormRef = ref(null)
const passwordVisible = ref(false)

onMounted(() => {
  userStore.init()
})

const loginForm = reactive({
  username: '',
  password: '',
  remember: false
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return

  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const success = await userStore.login(loginForm.username, loginForm.password)
        if (success) {
          ElMessage.success('登录成功，欢迎回来')
          router.push('/')
        } else {
          ElMessage.error(userStore.error || '登录失败')
        }
      } catch (error) {
        ElMessage.error('服务器连接失败，请稍后重试')
      }
    }
  })
}
</script>

<style scoped>
.user-login {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f8f9fa;
  padding: 20px;
}

.login-card {
  width: 400px;
  max-width: 100%;
  border-radius: 12px;
}

.login-header {
  text-align: center;
}

.login-icon {
  width: 72px;
  height: 72px;
  background-color: #f56c6c;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  box-shadow: 0 4px 12px rgba(245, 108, 108, 0.3);
}

.login-header h1 {
  font-size: 24px;
  color: #303133;
  margin: 0 0 8px;
  font-weight: 600;
}

.login-header p {
  color: #909399;
  font-size: 14px;
  margin: 0;
}

.remember-forgot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.forgot-link {
  font-size: 14px;
  color: #f56c6c;
  text-decoration: none;
}

.forgot-link:hover {
  text-decoration: underline;
}

.login-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
}

.register-tip {
  text-align: center;
  margin-top: 16px;
  font-size: 14px;
  color: #606266;
}

.register-tip a {
  color: #f56c6c;
  text-decoration: none;
  font-weight: 600;
  margin-left: 4px;
}

.register-tip a:hover {
  text-decoration: underline;
}

:deep(.el-form-item__label) {
  font-weight: 600;
  padding-bottom: 4px;
}

@media (max-width: 480px) {
  .login-card {
    padding: 10px;
  }
}
</style>
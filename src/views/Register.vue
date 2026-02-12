<template>
  <div class="register-page">
    <Header />

    <div class="container">
      <el-card class="register-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <el-icon :size="24" color="#f56c6c">
              <User />
            </el-icon>
            <h2>用户注册</h2>
          </div>
        </template>

        <el-form :model="form" :rules="rules" ref="formRef" label-position="top">
          <!-- 用户名 -->
          <el-form-item label="用户名" prop="username">
            <el-input v-model="form.username" placeholder="请输入用户名" :prefix-icon="User" />
          </el-form-item>

          <!-- 昵称 -->
          <el-form-item label="昵称" prop="nickname">
            <el-input v-model="form.nickname" placeholder="想让别人怎么称呼你" :prefix-icon="Edit" />
          </el-form-item>

          <el-row :gutter="20">
            <el-col :span="12">
              <!-- 手机号 -->
              <el-form-item label="手机号" prop="phone">
                <el-input v-model="form.phone" placeholder="11位手机号" :prefix-icon="Iphone" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <!-- 邮箱 -->
              <el-form-item label="电子邮箱" prop="email">
                <el-input v-model="form.email" placeholder="接收通知的邮箱" :prefix-icon="Message" />
              </el-form-item>
            </el-col>
          </el-row>

          <!-- 密码 -->
          <el-form-item label="登录密码" prop="password">
            <el-input v-model="form.password" type="password" placeholder="6-18位字母或数字" show-password
              :prefix-icon="Lock" />
          </el-form-item>

          <!-- 确认密码 -->
          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input v-model="form.confirmPassword" type="password" placeholder="请再次输入密码" show-password
              :prefix-icon="Lock" />
          </el-form-item>

          <div class="form-actions">
            <el-button type="danger" class="submit-btn" :loading="loading" @click="handleRegister">
              立即注册
            </el-button>
            <div class="login-tip">
              已有账号？<router-link to="/login">去登录</router-link>
            </div>
          </div>
        </el-form>
      </el-card>
    </div>

    <Footer />
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElNotification } from 'element-plus'
import { User, Lock, Message, Iphone, Edit } from '@element-plus/icons-vue'
import ApiService from '../services/ApiService.js'
import Header from '../components/Header.vue'
import Footer from '../components/Footer.vue'

const router = useRouter()
const formRef = ref(null)
const loading = ref(false)

const form = reactive({
  username: '',
  nickname: '',
  phone: '',
  email: '',
  password: '',
  confirmPassword: ''
})

// 表单校验规则
const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名在3-20个字符之间', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 18, message: '密码长度在 6 到 18 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== form.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const handleRegister = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    loading.value = true
    try {
      await ApiService.register({
        username: form.username,
        nickname: form.nickname,
        phone: form.phone,
        email: form.email,
        password: form.password
      })

      ElNotification({
        title: '注册成功',
        message: '账号已创建，即将为您跳转至登录页',
        type: 'success',
        duration: 2000
      })

      setTimeout(() => {
        router.push('/login')
      }, 2000)
    } catch (err) {
      ElMessage.error(err.message || '注册失败')
    } finally {
      loading.value = false
    }
  })
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  background-color: #f8f9fa;
}

.container {
  display: flex;
  justify-content: center;
  padding: 60px 20px;
}

.register-card {
  width: 100%;
  max-width: 500px;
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

.login-tip {
  text-align: center;
  font-size: 14px;
  color: #606266;
}

.login-tip a {
  color: #f56c6c;
  text-decoration: none;
  font-weight: 500;
}

.login-tip a:hover {
  text-decoration: underline;
}

:deep(.el-form-item__label) {
  font-weight: 600;
  padding-bottom: 4px;
}

@media (max-width: 768px) {
  .container {
    padding: 30px 15px;
  }
}
</style>

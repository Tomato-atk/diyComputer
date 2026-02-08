<template>
  <div class="user-register">
    <div class="register-container">
      <div class="register-header">
        <div class="register-icon">
          <component is="Key" class="el-icon"></component>
        </div>
        <h1>用户注册</h1>
        <p>请填写您的注册信息</p>
      </div>
      
      <!-- 步骤指示器 -->
      <div class="step-indicator">
        <div 
          v-for="(step, index) in steps" 
          :key="index"
          :class="['step-item', { 'active': currentStep === index, 'completed': currentStep > index }]"
        >
          <div class="step-number">{{ index + 1 }}</div>
          <div class="step-title">{{ step.title }}</div>
        </div>
      </div>
      
      <!-- 多步表单 -->
      <div class="register-form">
        <el-form :model="registerForm" :rules="rules" ref="registerFormRef" label-position="top">
          <!-- 步骤 1: 基本信息 -->
          <div v-if="currentStep === 0" class="form-step">
            <el-form-item prop="username" label="用户名">
              <el-input v-model="registerForm.username" placeholder="请输入用户名" :prefix-icon="User" class="form-input"></el-input>
            </el-form-item>
            <el-form-item prop="nickname" label="昵称">
              <el-input v-model="registerForm.nickname" placeholder="请输入昵称" :prefix-icon="Avatar" class="form-input"></el-input>
            </el-form-item>
          </div>
          
          <!-- 步骤 2: 联系信息 -->
          <div v-if="currentStep === 1" class="form-step">
            <el-form-item prop="phone" label="手机号">
              <el-input v-model="registerForm.phone" placeholder="请输入手机号" :prefix-icon="Phone" class="form-input"></el-input>
            </el-form-item>
            <el-form-item prop="email" label="邮箱">
              <el-input v-model="registerForm.email" placeholder="请输入邮箱" :prefix-icon="Message" class="form-input"></el-input>
            </el-form-item>
            <!-- 隐藏字段，用于验证手机号和邮箱至少填写一个 -->
            <el-form-item prop="contactInfo" class="hidden-form-item">
              <input type="hidden" v-model="registerForm.contactInfo">
            </el-form-item>
          </div>
          
          <!-- 步骤 3: 密码设置 -->
          <div v-if="currentStep === 2" class="form-step">
            <el-form-item prop="password" label="密码">
              <el-input v-model="registerForm.password" :type="passwordVisible ? 'text' : 'password'" placeholder="请输入密码" :prefix-icon="Lock" class="form-input">
                <template #suffix>
                  <span class="password-toggle" @click="togglePasswordVisibility">
                    <el-icon :size="20"><component :is="passwordVisible ? View : Hide" /></el-icon>
                  </span>
                </template>
              </el-input>
            </el-form-item>
            <el-form-item prop="confirmPassword" label="确认密码">
              <el-input v-model="registerForm.confirmPassword" :type="passwordVisible ? 'text' : 'password'" placeholder="请再次输入密码" :prefix-icon="Lock" class="form-input"></el-input>
            </el-form-item>
          </div>
          
          <!-- 步骤 4: 完成 -->
          <div v-if="currentStep === 3" class="form-step form-step-complete">
            <div class="complete-icon">
              <el-icon :size="60"><Check /></el-icon>
            </div>
            <h2>注册信息已提交</h2>
            <p>我们已收到您的注册信息，正在为您创建账号...</p>
          </div>
          
          <!-- 步骤导航按钮 -->
          <div v-if="currentStep < steps.length - 1" class="step-buttons">
            <el-button 
              type="default" 
              @click="prevStep" 
              :disabled="currentStep === 0"
              class="prev-btn"
            >
              上一步
            </el-button>
            <el-button 
              type="primary" 
              @click="nextStep"
              :loading="loading"
              class="next-btn"
            >
              <span v-if="currentStep < steps.length - 2">下一步</span>
              <span v-else>提交注册</span>
            </el-button>
          </div>
        </el-form>
      </div>
      
      <div class="register-footer">
        <p>© 2026 电脑配置系统</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { Key, User, Lock, Loading, View, Hide, Avatar, Phone, Message, Check } from '@element-plus/icons-vue'
import { API_ENDPOINTS, buildApiUrl } from '../config/api'

const router = useRouter()
const registerFormRef = ref(null)
const loading = ref(false)
const passwordVisible = ref(false)
const currentStep = ref(0)

const steps = [
  { title: '基本信息' },
  { title: '联系信息' },
  { title: '密码设置' },
  { title: '注册完成' }
]

const registerForm = reactive({
  username: '',
  nickname: '',
  phone: '',
  email: '',
  contactInfo: '',
  password: '',
  confirmPassword: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符之间', trigger: 'blur' }
  ],
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '昵称长度在 2 到 20 个字符之间', trigger: 'blur' }
  ],
  phone: [
    { required: false, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { required: false, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  // 自定义验证规则：手机号和邮箱至少填写一个
  contactInfo: [
    {
      validator: (rule, value, callback) => {
        if (!registerForm.phone && !registerForm.email) {
          callback(new Error('请至少填写手机号或邮箱中的一项'))
        } else {
          callback()
        }
      },
      trigger: ['blur', 'change']
    }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少为 6 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const togglePasswordVisibility = () => {
  passwordVisible.value = !passwordVisible.value
}

// 上一步
const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

// 下一步
const nextStep = () => {
  if (currentStep.value < steps.length - 1) {
    // 验证当前步骤的表单
    const currentStepProps = getCurrentStepProps()
    if (currentStepProps.length > 0) {
      // 使用 validate 方法验证整个表单
      registerFormRef.value.validate((valid) => {
        if (valid) {
          // 验证通过，进入下一步
          if (currentStep.value === steps.length - 2) {
            // 最后一步，提交注册
            submitRegister()
          } else {
            currentStep.value++
          }
        }
      })
    } else {
      // 没有需要验证的字段，直接进入下一步
      currentStep.value++
    }
  }
}

// 获取当前步骤需要验证的字段
const getCurrentStepProps = () => {
  switch (currentStep.value) {
    case 0:
      return ['username', 'nickname']
    case 1:
      return ['phone', 'email', 'contactInfo']
    case 2:
      return ['password', 'confirmPassword']
    default:
      return []
  }
}

// 保存用户信息到本地存储
const saveUserToLocalStorage = (user) => {
  localStorage.setItem('currentUser', JSON.stringify(user))
}

// 提交注册
const submitRegister = async () => {
  loading.value = true
  try {
    // 调用后端注册 API
    const registerUrl = buildApiUrl(API_ENDPOINTS.USER_REGISTER)
    const response = await fetch(registerUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: registerForm.username,
        nickname: registerForm.nickname,
        phone: registerForm.phone,
        email: registerForm.email,
        password: registerForm.password
      })
    })
    
    const data = await response.json()
    
    if (data.success) {
      // 注册成功，自动登录
      const loginUrl = buildApiUrl(API_ENDPOINTS.USER_LOGIN)
      const loginResponse = await fetch(loginUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: registerForm.username,
          password: registerForm.password
        })
      })
      
      const loginData = await loginResponse.json()
      
      if (loginData.success) {
        // 保存用户信息到本地存储
        const user = {
          id: loginData.user.user_id,
          username: loginData.user.username,
          nickname: loginData.user.nickname,
          phone: loginData.user.phone,
          email: loginData.user.email,
          registrationTime: loginData.user.registration_time
        }
        saveUserToLocalStorage(user)
        
        // 进入完成步骤
        currentStep.value++
        
        // 2秒后跳转到首页
        setTimeout(() => {
          loading.value = false
          router.push('/')
        }, 2000)
      } else {
        alert('注册成功，但自动登录失败，请手动登录')
        loading.value = false
        router.push('/login')
      }
    } else {
      alert(data.message || '注册失败')
      loading.value = false
    }
  } catch (error) {
    console.error('注册请求失败:', error)
    alert('网络错误，请稍后重试')
    loading.value = false
  }
}
</script>

<style scoped>
.user-register {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f8f9fa;
}

.register-container {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 400px;
  max-width: 90%;
  transition: all 0.3s ease;
}

.register-container:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.register-header {
  text-align: center;
  margin-bottom: 30px;
}

.register-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  background-color: #409eff;
  color: #fff;
  border-radius: 50%;
  margin-bottom: 20px;
}

.register-icon .el-icon {
  font-size: 30px;
}

.register-header h1 {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 8px;
}

.register-header p {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

/* 步骤指示器 */
.step-indicator {
  display: flex;
  justify-content: space-between;
  margin-bottom: 30px;
  padding: 0 10px;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  position: relative;
}

.step-number {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #e9ecef;
  color: #6c757d;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
  transition: all 0.3s ease;
  position: relative;
  z-index: 2;
}

.step-title {
  font-size: 12px;
  color: #6c757d;
  transition: all 0.3s ease;
  text-align: center;
}

.step-item.active .step-number {
  background-color: #409eff;
  color: #fff;
  box-shadow: 0 0 0 4px rgba(64, 158, 255, 0.2);
}

.step-item.active .step-title {
  color: #409eff;
  font-weight: 600;
}

.step-item.completed .step-number {
  background-color: #67c23a;
  color: #fff;
}

.step-item.completed .step-title {
  color: #67c23a;
}

/* 连接线条 */
.step-item:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 16px;
  left: 50%;
  right: -50%;
  height: 2px;
  background-color: #e9ecef;
  z-index: 1;
  transition: all 0.3s ease;
}

.step-item.completed::after {
  background-color: #67c23a;
}

.step-item.active:not(:last-child)::after {
  background-color: #409eff;
}

/* 表单步骤 */
.form-step {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.form-step-complete {
  text-align: center;
  padding: 40px 20px;
}

.complete-icon {
  color: #67c23a;
  margin-bottom: 20px;
}

.form-step-complete h2 {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 10px;
}

.form-step-complete p {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

/* 步骤导航按钮 */
.step-buttons {
  display: flex;
  justify-content: space-between;
  margin-top: 30px;
  gap: 10px;
}

.prev-btn,
.next-btn {
  flex: 1;
  padding: 12px;
  font-size: 14px;
  font-weight: 600;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.next-btn {
  background-color: #409eff;
  border: none;
  color: #fff;
}

.next-btn:hover {
  background-color: #66b1ff;
}

.next-btn:active {
  background-color: #3a8ee6;
}

.prev-btn {
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  color: #495057;
}

.prev-btn:hover {
  background-color: #e9ecef;
  border-color: #adb5bd;
}

.prev-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.prev-btn:disabled:hover {
  background-color: #f8f9fa;
  border-color: #dee2e6;
}

/* 隐藏表单字段 */
.hidden-form-item {
  display: none;
}

/* 表单输入 */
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

.register-footer {
  text-align: center;
  margin-top: 30px;
  font-size: 12px;
  color: #909399;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .step-indicator {
    padding: 0 5px;
  }
  
  .step-number {
    width: 28px;
    height: 28px;
    font-size: 12px;
  }
  
  .step-title {
    font-size: 10px;
  }
  
  .step-item:not(:last-child)::after {
    top: 14px;
  }
  
  .step-buttons {
    flex-direction: column;
  }
  
  .prev-btn,
  .next-btn {
    padding: 10px;
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .register-container {
    padding: 30px 20px;
  }
  
  .register-header h1 {
    font-size: 20px;
  }
  
  .register-header p {
    font-size: 12px;
  }
  
  .step-indicator {
    padding: 0;
  }
  
  .step-number {
    width: 24px;
    height: 24px;
    font-size: 10px;
  }
  
  .step-title {
    font-size: 9px;
  }
  
  .step-item:not(:last-child)::after {
    top: 12px;
  }
  
  .form-step-complete {
    padding: 30px 10px;
  }
  
  .form-step-complete h2 {
    font-size: 18px;
  }
  
  .form-step-complete p {
    font-size: 12px;
  }
  
  .prev-btn,
  .next-btn {
    padding: 10px;
    font-size: 12px;
  }
}
</style>
<template>
  <div class="forgot-password">
    <div class="forgot-container">
      <div class="forgot-header">
        <div class="forgot-icon">
          <component is="Key" class="el-icon"></component>
        </div>
        <h1>忘记密码</h1>
        <p>请按照以下步骤重置您的密码</p>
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
      <div class="forgot-form">
        <el-form :model="forgotForm" :rules="rules" ref="forgotFormRef" label-position="top">
          <!-- 步骤 1: 验证身份 -->
          <div v-if="currentStep === 0" class="form-step">
            <el-form-item prop="username" label="请输入用户名">
              <el-input v-model="forgotForm.username" placeholder="请输入您的用户名" :prefix-icon="User" class="form-input"></el-input>
            </el-form-item>
            <el-form-item :prop="verificationMethod === 'email' ? 'email' : 'phone'" label="请输入验证信息">
              <div class="input-with-select">
                <el-select v-model="verificationMethod" class="select-left" placeholder="选择">
                  <el-option label="邮箱" value="email"></el-option>
                  <el-option label="手机号" value="phone"></el-option>
                </el-select>
                <el-input 
                  v-model="verificationValue" 
                  :placeholder="verificationMethod === 'email' ? '请输入您的邮箱' : '请输入您的手机号'" 
                  :prefix-icon="verificationMethod === 'email' ? Message : Phone" 
                  class="form-input input-right"
                ></el-input>
              </div>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="sendVerificationCode" :loading="sendingCode">
                {{ sendingCode ? '发送中...' : '发送验证码' }}
              </el-button>
            </el-form-item>
            <el-form-item prop="verificationCode" label="请输入验证码">
              <el-input v-model="forgotForm.verificationCode" placeholder="请输入收到的验证码" :prefix-icon="Check" class="form-input"></el-input>
            </el-form-item>
          </div>
          
          <!-- 步骤 2: 设置新密码 -->
          <div v-if="currentStep === 1" class="form-step">
            <el-form-item prop="newPassword" label="请输入新密码">
              <el-input v-model="forgotForm.newPassword" :type="passwordVisible ? 'text' : 'password'" placeholder="请输入新密码" :prefix-icon="Lock" class="form-input">
                <template #suffix>
                  <span class="password-toggle" @click="togglePasswordVisibility">
                    <el-icon :size="20"><component :is="passwordVisible ? View : Hide" /></el-icon>
                  </span>
                </template>
              </el-input>
            </el-form-item>
            <el-form-item prop="confirmPassword" label="请确认新密码">
              <el-input v-model="forgotForm.confirmPassword" :type="passwordVisible ? 'text' : 'password'" placeholder="请再次输入新密码" :prefix-icon="Lock" class="form-input"></el-input>
            </el-form-item>
          </div>
          
          <!-- 步骤 3: 完成 -->
          <div v-if="currentStep === 2" class="form-step form-step-complete">
            <div class="complete-icon">
              <el-icon :size="60"><Check /></el-icon>
            </div>
            <h2>密码重置成功</h2>
            <p>您的密码已成功重置，请使用新密码登录</p>
            <el-button type="primary" @click="goToLogin" class="login-btn">
              去登录
            </el-button>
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
              <span v-if="currentStep === 0">验证身份</span>
              <span v-else>重置密码</span>
            </el-button>
          </div>
        </el-form>
      </div>
      
      <div class="forgot-footer">
        <p>© 2026 电脑配置系统</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Key, User, Message, Lock, Loading, View, Hide, Check, Phone } from '@element-plus/icons-vue'
import { getUserApi, buildApiUrl, fetchApiEndpoints } from '../services/ApiMappingService.js'

const router = useRouter()
const forgotFormRef = ref(null)
const loading = ref(false)
const sendingCode = ref(false)
const passwordVisible = ref(false)
const currentStep = ref(0)

// 获取用户API映射
const userApi = getUserApi()

// 组件挂载时只获取需要的字段
onMounted(async () => {
  try {
    await Promise.all([
      fetchApiEndpoints('user', 'SEND_VERIFICATION_CODE'),
      fetchApiEndpoints('user', 'VERIFY_VERIFICATION_CODE'),
      fetchApiEndpoints('user', 'RESET_PASSWORD')
    ])
  } catch (error) {
    console.error('获取忘记密码API映射失败:', error)
  }
})

const steps = [
  { title: '验证身份' },
  { title: '设置新密码' },
  { title: '重置完成' }
]

const verificationMethod = ref('email') // 验证方式：email 或 phone

const forgotForm = reactive({
  username: '',
  email: '',
  phone: '',
  verificationCode: '',
  newPassword: '',
  confirmPassword: ''
})

// 计算属性，用于处理验证值的双向绑定
const verificationValue = computed({
  get: () => {
    return verificationMethod.value === 'email' ? forgotForm.email : forgotForm.phone
  },
  set: (value) => {
    if (verificationMethod.value === 'email') {
      forgotForm.email = value
    } else {
      forgotForm.phone = value
    }
  }
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  verificationCode: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { min: 6, max: 6, message: '验证码长度为 6 位', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少为 6 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== forgotForm.newPassword) {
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

// 发送验证码
const sendVerificationCode = async () => {
  if (!forgotForm.username) {
    alert('请输入用户名')
    return
  }
  
  if (verificationMethod.value === 'email' && !forgotForm.email) {
    alert('请输入邮箱')
    return
  }
  
  if (verificationMethod.value === 'phone' && !forgotForm.phone) {
    alert('请输入手机号')
    return
  }
  
  sendingCode.value = true
  try {
    const sendCodeUrl = buildApiUrl(userApi.SEND_VERIFICATION_CODE)
    const response = await fetch(sendCodeUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: forgotForm.username,
        email: verificationMethod.value === 'email' ? forgotForm.email : '',
        phone: verificationMethod.value === 'phone' ? forgotForm.phone : ''
      })
    })
    
    const data = await response.json()
    if (data.success) {
      alert(`验证码已发送到您的${verificationMethod.value === 'email' ? '邮箱' : '手机'}，请查收`)
    } else {
      alert(data.message || '发送验证码失败')
    }
  } catch (error) {
    console.error('发送验证码失败:', error)
    alert('网络错误，请稍后重试')
  } finally {
    sendingCode.value = false
  }
}

// 下一步
const nextStep = async () => {
  if (currentStep.value < steps.length - 1) {
    if (currentStep.value === 0) {
      // 验证身份
      if (forgotFormRef.value) {
        const fieldsToValidate = ['username', 'verificationCode']
        if (verificationMethod.value === 'email') {
          fieldsToValidate.push('email')
        } else {
          fieldsToValidate.push('phone')
        }
        
        forgotFormRef.value.validateField(fieldsToValidate, async (errors) => {
          if (!errors || Object.values(errors).every(error => !error)) {
            loading.value = true
            try {
              const verifyCodeUrl = buildApiUrl(userApi.VERIFY_VERIFICATION_CODE)
              const response = await fetch(verifyCodeUrl, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  username: forgotForm.username,
                  email: verificationMethod.value === 'email' ? forgotForm.email : '',
                  phone: verificationMethod.value === 'phone' ? forgotForm.phone : '',
                  verificationCode: forgotForm.verificationCode
                })
              })
              
              const data = await response.json()
              if (data.success) {
                currentStep.value++
              } else {
                alert('验证码错误或已过期')
              }
            } catch (error) {
              console.error('验证验证码失败:', error)
              alert('网络错误，请稍后重试')
            } finally {
              loading.value = false
            }
          }
        })
      }
    } else if (currentStep.value === 1) {
      // 重置密码
      if (forgotFormRef.value) {
        forgotFormRef.value.validateField(['newPassword', 'confirmPassword'], async (errors) => {
          if (!errors || Object.values(errors).every(error => !error)) {
            loading.value = true
            try {
              const resetPasswordUrl = buildApiUrl(userApi.RESET_PASSWORD)
              const response = await fetch(resetPasswordUrl, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  username: forgotForm.username,
                  email: verificationMethod.value === 'email' ? forgotForm.email : '',
                  phone: verificationMethod.value === 'phone' ? forgotForm.phone : '',
                  verificationCode: forgotForm.verificationCode,
                  newPassword: forgotForm.newPassword
                })
              })
              
              const data = await response.json()
              if (data.success) {
                currentStep.value++
              } else {
                alert(data.message || '重置密码失败')
              }
            } catch (error) {
              console.error('重置密码失败:', error)
              alert('网络错误，请稍后重试')
            } finally {
              loading.value = false
            }
          }
        })
      }
    }
  }
}

// 去登录
const goToLogin = () => {
  router.push('/login')
}
</script>

<style scoped>
.forgot-password {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f8f9fa;
}

.forgot-container {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 450px;
  max-width: 90%;
  transition: all 0.3s ease;
}

.forgot-container:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.forgot-header {
  text-align: center;
  margin-bottom: 30px;
}

.forgot-icon {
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

.forgot-icon .el-icon {
  font-size: 30px;
}

.forgot-header h1 {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 8px;
}

.forgot-header p {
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
  margin-bottom: 30px;
}

.login-btn {
  padding: 12px 30px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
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

/* 输入框带下拉选择 */
.input-with-select {
  display: flex;
  align-items: center;
  gap: 0;
  width: 100%;
}

.select-left {
  width: 90px;
  border-radius: 8px 0 0 8px;
  border-right: none;
}

.input-right {
  flex: 1;
  border-radius: 0 8px 8px 0;
  border-left: none;
}

.select-left .el-select__wrapper {
  border-radius: 8px 0 0 8px;
}

.input-right .el-input__wrapper {
  border-radius: 0 8px 8px 0;
}

.forgot-footer {
  text-align: center;
  margin-top: 30px;
  font-size: 12px;
  color: #909399;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .forgot-container {
    padding: 30px 20px;
  }
  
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
  .forgot-header h1 {
    font-size: 20px;
  }
  
  .forgot-header p {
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
<template>
  <div v-if="visible" class="address-dialog-overlay">
    <div class="address-dialog">
      <div class="dialog-header">
        <h3 class="dialog-title">填写收货地址</h3>
        <button class="close-btn" @click="$emit('close')">&times;</button>
      </div>
      <div class="dialog-body">
        <form @submit.prevent="handleSubmit">
          <div class="form-group">
            <label for="recipient">收件人</label>
            <input 
              type="text" 
              id="recipient" 
              v-model="form.recipient" 
              placeholder="请输入收件人姓名" 
              required
            >
          </div>
          <div class="form-group">
            <label for="phone">手机号</label>
            <input 
              type="tel" 
              id="phone" 
              v-model="form.phone" 
              placeholder="请输入手机号码" 
              required
              pattern="^1[3-9]\d{9}$"
            >
          </div>
          <div class="form-group">
            <label>地区</label>
            <RehionSelect v-model="form.region" />
          </div>
          <div class="form-group">
            <label for="detailAddress">详细地址</label>
            <textarea 
              id="detailAddress" 
              v-model="form.detail_address" 
              placeholder="请输入详细地址" 
              rows="4" 
              required
            ></textarea>
          </div>
          <div class="form-actions">
            <button type="button" class="btn-secondary" @click="$emit('close')">取消</button>
            <button type="submit" class="btn-primary">保存</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import RehionSelect from './RehionSelect.vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  address: {
    type: Object,
    default: () => ({
      recipient: '',
      phone: '',
      province: '',
      city: '',
      district: '',
      detail_address: ''
    })
  }
})

const emit = defineEmits(['close', 'submit'])

const form = ref({
  recipient: '',
  phone: '',
  region: {
    province: '',
    city: '',
    district: ''
  },
  detail_address: ''
})

// 监听address变化，更新表单数据
watch(() => props.address, (newAddress) => {
  form.value = {
    recipient: newAddress.recipient || '',
    phone: newAddress.phone || '',
    region: {
      province: newAddress.province || '',
      city: newAddress.city || '',
      district: newAddress.district || ''
    },
    detail_address: newAddress.detail_address || ''
  }
}, { deep: true, immediate: true })

// 处理表单提交
const handleSubmit = () => {
  // 验证表单
  if (!form.value.recipient) {
    alert('请输入收件人姓名')
    return
  }
  if (!form.value.phone || !/^1[3-9]\d{9}$/.test(form.value.phone)) {
    alert('请输入正确的手机号码')
    return
  }
  if (!form.value.region.province || !form.value.region.city || !form.value.region.district) {
    alert('请选择地区')
    return
  }
  if (!form.value.detail_address) {
    alert('请输入详细地址')
    return
  }

  // 准备提交数据
  const addressData = {
    recipient: form.value.recipient,
    phone: form.value.phone,
    province: form.value.region.province,
    city: form.value.region.city,
    district: form.value.region.district,
    detail_address: form.value.detail_address
  }

  // 触发提交事件
  emit('submit', addressData)
}
</script>

<style scoped>
.address-dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.address-dialog {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 30px;
  border-bottom: 1px solid #eee;
}

.dialog-title {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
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

.dialog-body {
  padding: 30px;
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

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s ease;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #f00;
  box-shadow: 0 0 0 2px rgba(255, 0, 0, 0.1);
}

.form-group textarea {
  resize: vertical;
}

.form-actions {
  display: flex;
  gap: 15px;
  margin-top: 40px;
}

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

.btn-primary:hover {
  background-color: #d00;
  transform: translateY(-2px);
}

.btn-secondary {
  flex: 1;
  padding: 12px;
  background-color: #f0f0f0;
  color: #333;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
  border-color: #ccc;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .address-dialog {
    width: 95%;
    margin: 20px;
  }

  .dialog-header,
  .dialog-body {
    padding: 20px;
  }

  .form-actions {
    flex-direction: column;
  }
}
</style>
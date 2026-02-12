<template>
  <el-dialog v-model="visibleProxy" title="填写收货地址" width="500px" destroy-on-close :close-on-click-modal="false">
    <el-form :model="form" :rules="rules" ref="formRef" label-position="top">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="收件人" prop="recipient">
            <el-input v-model="form.recipient" placeholder="收件人姓名" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="手机号" prop="phone">
            <el-input v-model="form.phone" placeholder="11位手机号" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="所在地区" prop="region">
        <el-cascader v-model="form.region" :options="regionOptions" placeholder="请选择省 / 市 / 区" style="width: 100%"
          clearable />
      </el-form-item>

      <el-form-item label="详细地址" prop="detail_address">
        <el-input v-model="form.detail_address" type="textarea" :rows="3" placeholder="街道、门牌号等" />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="danger" @click="handleSubmit" :loading="submitting">
          确认并保存
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { regionData } from 'element-china-area-data'
import { ElMessage } from 'element-plus'

const props = defineProps({
  visible: { type: Boolean, default: false },
  address: {
    type: Object,
    default: () => ({ recipient: '', phone: '', province: '', city: '', district: '', detail_address: '' })
  },
  submitting: { type: Boolean, default: false }
})

const emit = defineEmits(['close', 'submit'])

// 响应式代理 visible
const visibleProxy = computed({
  get: () => props.visible,
  set: (val) => { if (!val) emit('close') }
})

const formRef = ref(null)
const regionOptions = ref(regionData)

const form = ref({
  recipient: '',
  phone: '',
  region: [], // [provinceCode, cityCode, districtCode]
  detail_address: ''
})

const rules = {
  recipient: [{ required: true, message: '请输入收件人', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  region: [{ required: true, message: '请选择所在地区', trigger: 'change' }],
  detail_address: [{ required: true, message: '请输入详细地址', trigger: 'blur' }]
}

// 同步初始数据
watch(() => props.address, (newVal) => {
  if (newVal) {
    form.value.recipient = newVal.recipient || ''
    form.value.phone = newVal.phone || ''
    form.value.detail_address = newVal.detail_address || ''
    // 逻辑：如果后端传的是 code 数组则直接赋值，如果是中文则需要转换（此处假设为 code 模式）
    form.value.region = newVal.province ? [newVal.province, newVal.city, newVal.district] : []
  }
}, { immediate: true, deep: true })

const handleClose = () => emit('close')

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate((valid) => {
    if (valid) {
      // 这里的 region 返回的是 code 数组
      emit('submit', {
        recipient: form.value.recipient,
        phone: form.value.phone,
        province: form.value.region[0],
        city: form.value.region[1],
        district: form.value.region[2],
        detail_address: form.value.detail_address
      })
    } else {
      ElMessage.warning('请完善地址信息')
    }
  })
}
</script>

<style scoped>
.dialog-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

/* 覆盖 Element Plus 的红色主题以匹配项目 */
:deep(.el-button--danger) {
  background-color: #f56c6c;
  border-color: #f56c6c;
}
</style>

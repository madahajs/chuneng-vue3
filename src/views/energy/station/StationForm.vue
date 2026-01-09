<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="700">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="站点名称" prop="name">
            <el-input v-model="formData.name" placeholder="请输入站点名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="站点编码" prop="code">
            <el-input
              v-model="formData.code"
              placeholder="请输入站点编码"
              :disabled="formType === 'update'"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="站点类型" prop="type">
            <el-select v-model="formData.type" placeholder="请选择类型" class="w-full">
              <el-option label="储能电站型" value="station" />
              <el-option label="单独选址型" value="standalone" />
              <el-option label="集装箱改造型" value="container" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态" prop="status">
            <el-select v-model="formData.status" placeholder="请选择状态" class="w-full">
              <el-option label="运行中" value="running" />
              <el-option label="已停止" value="stopped" />
              <el-option label="维护中" value="maintenance" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="省份" prop="province">
            <el-input v-model="formData.province" placeholder="请输入省份" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="城市" prop="city">
            <el-input v-model="formData.city" placeholder="请输入城市" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="区县" prop="district">
            <el-input v-model="formData.district" placeholder="请输入区县" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="详细地址" prop="address">
        <el-input v-model="formData.address" placeholder="请输入详细地址" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="经度" prop="lng">
            <el-input-number v-model="formData.lng" :precision="6" :step="0.1" class="w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="纬度" prop="lat">
            <el-input-number v-model="formData.lat" :precision="6" :step="0.1" class="w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="容量(MWh)" prop="capacityMwh">
            <el-input-number
              v-model="formData.capacityMwh"
              :precision="2"
              :min="0"
              class="w-full"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="功率(MW)" prop="capacityMw">
            <el-input-number v-model="formData.capacityMw" :precision="2" :min="0" class="w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="独立储能" prop="isIndependent">
            <el-switch v-model="formData.isIndependent" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="投运日期" prop="commissioningDate">
            <el-date-picker
              v-model="formData.commissioningDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="请选择投运日期"
              class="w-full"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入描述"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import * as StationApi from '@/api/energy/station'
import type { FormRules } from 'element-plus'

defineOptions({ name: 'StationForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()

const formData = ref({
  id: undefined as number | undefined,
  name: '',
  code: '',
  type: 'station',
  status: 'running',
  province: '',
  city: '',
  district: '',
  address: '',
  lng: undefined as number | undefined,
  lat: undefined as number | undefined,
  capacityMwh: undefined as number | undefined,
  capacityMw: undefined as number | undefined,
  isIndependent: false,
  commissioningDate: '',
  description: ''
})

const formRules = reactive<FormRules>({
  name: [{ required: true, message: '站点名称不能为空', trigger: 'blur' }],
  code: [{ required: true, message: '站点编码不能为空', trigger: 'blur' }],
  type: [{ required: true, message: '请选择站点类型', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
})

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      const data = await StationApi.getStation(id)
      formData.value = data as any
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

/** 提交表单 */
const emit = defineEmits(['success'])
const submitForm = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await StationApi.createStation(formData.value as StationApi.EnergyStationVO)
      message.success(t('common.createSuccess'))
    } else {
      await StationApi.updateStation(formData.value as StationApi.EnergyStationVO)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    name: '',
    code: '',
    type: 'station',
    status: 'running',
    province: '',
    city: '',
    district: '',
    address: '',
    lng: undefined,
    lat: undefined,
    capacityMwh: undefined,
    capacityMw: undefined,
    isIndependent: false,
    commissioningDate: '',
    description: ''
  }
  formRef.value?.resetFields()
}
</script>

<style scoped>
.w-full {
  width: 100%;
}
</style>

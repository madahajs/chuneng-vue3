<template>
  <div class="station-management">
    <!-- 搜索区域 -->
    <ContentWrap>
      <el-form
        class="-mb-15px"
        :model="queryParams"
        ref="queryFormRef"
        :inline="true"
        label-width="80px"
      >
        <el-form-item label="站点名称" prop="name">
          <el-input
            v-model="queryParams.name"
            placeholder="请输入站点名称"
            clearable
            @keyup.enter="handleQuery"
            class="!w-200px"
          />
        </el-form-item>
        <el-form-item label="站点编码" prop="code">
          <el-input
            v-model="queryParams.code"
            placeholder="请输入站点编码"
            clearable
            @keyup.enter="handleQuery"
            class="!w-200px"
          />
        </el-form-item>
        <el-form-item label="站点类型" prop="type">
          <el-select v-model="queryParams.type" placeholder="请选择类型" clearable class="!w-200px">
            <el-option label="储能电站型" value="station" />
            <el-option label="单独选址型" value="standalone" />
            <el-option label="集装箱改造型" value="container" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select
            v-model="queryParams.status"
            placeholder="请选择状态"
            clearable
            class="!w-200px"
          >
            <el-option label="运行中" value="running" />
            <el-option label="已停止" value="stopped" />
            <el-option label="维护中" value="maintenance" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间" prop="createTime">
          <el-date-picker
            v-model="queryParams.createTime"
            value-format="YYYY-MM-DD HH:mm:ss"
            type="datetimerange"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            class="!w-240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button @click="handleQuery"><Icon icon="ep:search" />搜索</el-button>
          <el-button @click="resetQuery"><Icon icon="ep:refresh" />重置</el-button>
          <el-button type="primary" plain @click="openForm('create')">
            <Icon icon="ep:plus" /> 新增
          </el-button>
          <el-button type="warning" plain @click="handleImport">
            <Icon icon="ep:upload" /> 导入
          </el-button>
          <el-button type="success" plain @click="handleExport" :loading="exportLoading">
            <Icon icon="ep:download" /> 导出
          </el-button>
        </el-form-item>
      </el-form>
    </ContentWrap>

    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card">
        <div class="stat-icon total"><Icon icon="ep:office-building" /></div>
        <div class="stat-info">
          <span class="stat-value">{{ statistics.totalCount }}</span>
          <span class="stat-label">电站总数</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon capacity"><Icon icon="ep:lightning" /></div>
        <div class="stat-info">
          <span class="stat-value">{{ statistics.totalCapacity }}</span>
          <span class="stat-label">总容量 (MWh)</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon running"><Icon icon="ep:video-play" /></div>
        <div class="stat-info">
          <span class="stat-value">{{ statistics.statusCounts.running }}</span>
          <span class="stat-label">运行中</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon stopped"><Icon icon="ep:video-pause" /></div>
        <div class="stat-info">
          <span class="stat-value">{{ statistics.statusCounts.stopped }}</span>
          <span class="stat-label">已停止</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon maintenance"><Icon icon="ep:setting" /></div>
        <div class="stat-info">
          <span class="stat-value">{{ statistics.statusCounts.maintenance }}</span>
          <span class="stat-label">维护中</span>
        </div>
      </div>
    </div>

    <!-- 表格区域 -->
    <ContentWrap>
      <el-table v-loading="loading" :data="list" stripe>
        <el-table-column label="站点编码" prop="code" width="120" />
        <el-table-column label="站点名称" prop="name" min-width="150" show-overflow-tooltip />
        <el-table-column label="站点类型" prop="type" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)">{{ getTypeLabel(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" prop="status" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">{{ getStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="省份" prop="province" width="100" />
        <el-table-column label="城市" prop="city" width="100" />
        <el-table-column label="容量(MWh)" prop="capacityMwh" width="110" align="right" />
        <el-table-column label="功率(MW)" prop="capacityMw" width="100" align="right" />
        <el-table-column label="独立储能" prop="isIndependent" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="row.isIndependent ? 'success' : 'info'" size="small">
              {{ row.isIndependent ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" prop="createTime" width="170" align="center" />
        <el-table-column label="操作" width="150" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="openForm('update', row.id)">
              <Icon icon="ep:edit" /> 编辑
            </el-button>
            <el-button type="danger" link @click="handleDelete(row.id)">
              <Icon icon="ep:delete" /> 删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <Pagination
        :total="total"
        v-model:page="queryParams.pageNo"
        v-model:limit="queryParams.pageSize"
        @pagination="getList"
      />
    </ContentWrap>

    <!-- 表单弹窗 -->
    <StationForm ref="formRef" @success="getList" />
    <!-- 导入弹窗 -->
    <StationImportForm ref="importFormRef" @success="getList" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import download from '@/utils/download'
import * as StationApi from '@/api/energy/station'
import StationForm from './StationForm.vue'
import StationImportForm from './StationImportForm.vue'

defineOptions({ name: 'EnergyStation' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(false)
const total = ref(0)
const list = ref<StationApi.EnergyStationVO[]>([])
const queryFormRef = ref()

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined,
  code: undefined,
  type: undefined,
  status: undefined,
  createTime: []
})

// 统计数据
const statistics = ref({
  totalCount: 37,
  totalCapacity: 5000,
  statusCounts: {
    running: 28,
    stopped: 5,
    maintenance: 4
  }
})

// 获取列表
const getList = async () => {
  loading.value = true
  try {
    // TODO: 调用API
    // const data = await StationApi.getStationPage(queryParams)
    // list.value = data.list
    // total.value = data.total

    // 模拟数据
    list.value = [
      {
        id: 1,
        name: '杭州储能站',
        code: 'HZ001',
        type: 'station',
        status: 'running',
        province: '浙江省',
        city: '杭州市',
        capacityMwh: 100,
        capacityMw: 50,
        isIndependent: true,
        createTime: '2024-01-15 10:00:00'
      },
      {
        id: 2,
        name: '上海储能站',
        code: 'SH001',
        type: 'station',
        status: 'running',
        province: '上海市',
        city: '浦东新区',
        capacityMwh: 200,
        capacityMw: 100,
        isIndependent: true,
        createTime: '2024-02-20 14:30:00'
      },
      {
        id: 3,
        name: '北京储能站',
        code: 'BJ001',
        type: 'standalone',
        status: 'maintenance',
        province: '北京市',
        city: '朝阳区',
        capacityMwh: 80,
        capacityMw: 40,
        isIndependent: false,
        createTime: '2024-03-10 09:00:00'
      },
      {
        id: 4,
        name: '广州储能站',
        code: 'GZ001',
        type: 'container',
        status: 'stopped',
        province: '广东省',
        city: '广州市',
        capacityMwh: 50,
        capacityMw: 25,
        isIndependent: false,
        createTime: '2024-04-05 16:00:00'
      }
    ] as any[]
    total.value = 4
  } finally {
    loading.value = false
  }
}

// 搜索
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

// 重置
const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

// 打开表单
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

// 删除
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await StationApi.deleteStation(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

// 导入
const importFormRef = ref()
const handleImport = () => {
  importFormRef.value.open()
}

// 导出
const exportLoading = ref(false)
const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await StationApi.exportStationExcel(queryParams)
    download.excel(data, '储能电站.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

// 类型标签
const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    station: '储能电站型',
    standalone: '单独选址型',
    container: '集装箱改造型'
  }
  return map[type] || type
}

const getTypeTagType = (type: string) => {
  const map: Record<string, string> = {
    station: 'primary',
    standalone: 'success',
    container: 'warning'
  }
  return map[type] || 'info'
}

// 状态标签
const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    running: '运行中',
    stopped: '已停止',
    maintenance: '维护中'
  }
  return map[status] || status
}

const getStatusTagType = (status: string) => {
  const map: Record<string, string> = {
    running: 'success',
    stopped: 'danger',
    maintenance: 'warning'
  }
  return map[status] || 'info'
}

onMounted(() => {
  getList()
})
</script>

<style scoped>
.station-management {
  padding: 0;
}

.stat-cards {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #fff;
}

.stat-icon.total {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
.stat-icon.capacity {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}
.stat-icon.running {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}
.stat-icon.stopped {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}
.stat-icon.maintenance {
  background: linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%);
}

.stat-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
}

.stat-label {
  font-size: 13px;
  color: #909399;
}

@media (max-width: 1200px) {
  .stat-cards {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .stat-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

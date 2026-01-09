<template>
  <div class="revenue-overview">
    <!-- 顶部筛选栏 -->
    <div class="filter-bar">
      <div class="filter-item">
        <span class="filter-label">电站选择</span>
        <el-select
          v-model="filterParams.stationId"
          placeholder="全部电站"
          clearable
          class="filter-select"
        >
          <el-option label="全部电站" :value="undefined" />
          <el-option
            v-for="item in stationOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </div>
      <div class="filter-item">
        <span class="filter-label">时间维度</span>
        <el-radio-group v-model="filterParams.timeType" class="time-type-group">
          <el-radio-button label="day">日</el-radio-button>
          <el-radio-button label="month">月</el-radio-button>
          <el-radio-button label="year">年</el-radio-button>
        </el-radio-group>
      </div>
      <div class="filter-item">
        <span class="filter-label">日期</span>
        <el-date-picker
          v-model="filterParams.date"
          :type="datePickerType"
          placeholder="选择日期"
          :format="dateFormat"
          :value-format="valueFormat"
          class="filter-date"
        />
      </div>
      <el-button type="primary" @click="handleQuery"> <Icon icon="ep:search" /> 查询 </el-button>
    </div>

    <!-- 核心指标卡片 -->
    <div class="kpi-cards">
      <!-- 总收益 -->
      <div class="kpi-card total-revenue">
        <div class="kpi-header">
          <span class="kpi-title">总收益</span>
          <span :class="['kpi-growth', overview.totalRevenueGrowth >= 0 ? 'up' : 'down']">
            <Icon :icon="overview.totalRevenueGrowth >= 0 ? 'ep:top' : 'ep:bottom'" />
            {{ Math.abs(overview.totalRevenueGrowth) }}%
          </span>
        </div>
        <div class="kpi-value">
          <span class="value">{{ formatNumber(overview.totalRevenue) }}</span>
          <span class="unit">元</span>
        </div>
        <div class="kpi-chart" ref="totalChartRef"></div>
      </div>

      <!-- 现货综收 -->
      <div class="kpi-card">
        <div class="kpi-header">
          <span class="kpi-title">现货综收</span>
          <span :class="['kpi-growth', overview.spotRevenueGrowth >= 0 ? 'up' : 'down']">
            <Icon :icon="overview.spotRevenueGrowth >= 0 ? 'ep:top' : 'ep:bottom'" />
            {{ Math.abs(overview.spotRevenueGrowth) }}%
          </span>
        </div>
        <div class="kpi-value">
          <span class="value">{{ formatNumber(overview.spotRevenue) }}</span>
          <span class="unit">元</span>
        </div>
        <div class="kpi-mini-chart" ref="spotChartRef"></div>
      </div>

      <!-- 容量租赁 -->
      <div class="kpi-card">
        <div class="kpi-header">
          <span class="kpi-title">容量租赁</span>
          <span :class="['kpi-growth', overview.capacityRevenueGrowth >= 0 ? 'up' : 'down']">
            <Icon :icon="overview.capacityRevenueGrowth >= 0 ? 'ep:top' : 'ep:bottom'" />
            {{ Math.abs(overview.capacityRevenueGrowth) }}%
          </span>
        </div>
        <div class="kpi-value">
          <span class="value">{{ formatNumber(overview.capacityRevenue) }}</span>
          <span class="unit">元</span>
        </div>
        <div class="kpi-mini-chart" ref="capacityChartRef"></div>
      </div>

      <!-- 辅助服务 -->
      <div class="kpi-card">
        <div class="kpi-header">
          <span class="kpi-title">辅助服务</span>
          <span :class="['kpi-growth', overview.auxiliaryRevenueGrowth >= 0 ? 'up' : 'down']">
            <Icon :icon="overview.auxiliaryRevenueGrowth >= 0 ? 'ep:top' : 'ep:bottom'" />
            {{ Math.abs(overview.auxiliaryRevenueGrowth) }}%
          </span>
        </div>
        <div class="kpi-value">
          <span class="value">{{ formatNumber(overview.auxiliaryRevenue) }}</span>
          <span class="unit">元</span>
        </div>
        <div class="kpi-mini-chart" ref="auxiliaryChartRef"></div>
      </div>

      <!-- 累计充放电量 -->
      <div class="kpi-card energy-card">
        <div class="energy-item">
          <span class="energy-label">累计充电量</span>
          <div class="energy-value">
            <span class="value charge">{{ formatNumber(overview.totalCharge) }}</span>
            <span class="unit">MWh</span>
          </div>
        </div>
        <div class="energy-divider"></div>
        <div class="energy-item">
          <span class="energy-label">累计放电量</span>
          <div class="energy-value">
            <span class="value discharge">{{ formatNumber(overview.totalDischarge) }}</span>
            <span class="unit">MWh</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 图表和表格区域 -->
    <div class="charts-section">
      <!-- 计划收入达成率 -->
      <div class="chart-card achievement-card">
        <div class="card-header">
          <h3 class="card-title">计划收入达成率</h3>
        </div>
        <div class="achievement-charts">
          <div class="gauge-item">
            <div ref="totalGaugeRef" class="gauge-chart"></div>
            <span class="gauge-label">总收入</span>
          </div>
          <div class="gauge-item">
            <div ref="capacityGaugeRef" class="gauge-chart"></div>
            <span class="gauge-label">容量租赁</span>
          </div>
          <div class="gauge-item">
            <div ref="auxiliaryGaugeRef" class="gauge-chart"></div>
            <span class="gauge-label">辅助服务</span>
          </div>
        </div>
      </div>

      <!-- 收益明细表 -->
      <div class="chart-card table-card">
        <div class="card-header">
          <h3 class="card-title">收益明细</h3>
        </div>
        <el-table :data="revenueDetails" class="revenue-table" stripe>
          <el-table-column prop="project" label="收入项目" min-width="120" />
          <el-table-column prop="compareDimension" label="对比维度" min-width="100" />
          <el-table-column prop="planAmount" label="计划额(元)" min-width="120" align="right">
            <template #default="{ row }">
              {{ formatNumber(row.planAmount) }}
            </template>
          </el-table-column>
          <el-table-column prop="actualAmount" label="实际额(元)" min-width="120" align="right">
            <template #default="{ row }">
              {{ formatNumber(row.actualAmount) }}
            </template>
          </el-table-column>
          <el-table-column prop="completionRate" label="完成率" min-width="100" align="center">
            <template #default="{ row }">
              <span :class="['rate-badge', getRateClass(row.completionRate)]">
                {{ row.completionRate }}%
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" min-width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import * as echarts from 'echarts'
import { formatDate } from '@/utils/formatTime'

defineOptions({ name: 'RevenueOverview' })

// 图表实例
let totalChart: echarts.ECharts | null = null
let spotChart: echarts.ECharts | null = null
let capacityChart: echarts.ECharts | null = null
let auxiliaryChart: echarts.ECharts | null = null
let totalGauge: echarts.ECharts | null = null
let capacityGauge: echarts.ECharts | null = null
let auxiliaryGauge: echarts.ECharts | null = null

// 图表容器引用
const totalChartRef = ref<HTMLDivElement>()
const spotChartRef = ref<HTMLDivElement>()
const capacityChartRef = ref<HTMLDivElement>()
const auxiliaryChartRef = ref<HTMLDivElement>()
const totalGaugeRef = ref<HTMLDivElement>()
const capacityGaugeRef = ref<HTMLDivElement>()
const auxiliaryGaugeRef = ref<HTMLDivElement>()

// 电站选项
const stationOptions = ref<{ id: number; name: string }[]>([
  { id: 1, name: '杭州储能站' },
  { id: 2, name: '上海储能站' },
  { id: 3, name: '北京储能站' }
])

// 筛选参数
const filterParams = reactive({
  stationId: undefined as number | undefined,
  timeType: 'day' as 'day' | 'month' | 'year',
  date: formatDate(new Date(), 'YYYY-MM-DD')
})

// 日期选择器类型
const datePickerType = computed(() => {
  return filterParams.timeType === 'day' ? 'date' : filterParams.timeType
})

const dateFormat = computed(() => {
  switch (filterParams.timeType) {
    case 'day':
      return 'YYYY-MM-DD'
    case 'month':
      return 'YYYY-MM'
    case 'year':
      return 'YYYY'
    default:
      return 'YYYY-MM-DD'
  }
})

const valueFormat = computed(() => dateFormat.value)

// 收益概览数据
const overview = ref({
  totalRevenue: 9444.52,
  totalRevenueGrowth: 8.5,
  spotRevenue: 5621.35,
  spotRevenueGrowth: 12.3,
  capacityRevenue: 2456.78,
  capacityRevenueGrowth: -3.2,
  auxiliaryRevenue: 1366.39,
  auxiliaryRevenueGrowth: 5.8,
  totalCharge: 156.8,
  totalDischarge: 142.3
})

// 收益明细
const revenueDetails = ref([
  {
    id: 1,
    project: '能量套利',
    compareDimension: '日对比',
    planAmount: 3500,
    actualAmount: 3850,
    completionRate: 110,
    status: 'exceeded'
  },
  {
    id: 2,
    project: '现货交易',
    compareDimension: '日对比',
    planAmount: 2000,
    actualAmount: 1771.35,
    completionRate: 88.6,
    status: 'incomplete'
  },
  {
    id: 3,
    project: '容量租赁',
    compareDimension: '月对比',
    planAmount: 2500,
    actualAmount: 2456.78,
    completionRate: 98.3,
    status: 'normal'
  },
  {
    id: 4,
    project: '辅助服务-调频',
    compareDimension: '日对比',
    planAmount: 800,
    actualAmount: 866.39,
    completionRate: 108.3,
    status: 'exceeded'
  },
  {
    id: 5,
    project: '辅助服务-调峰',
    compareDimension: '日对比',
    planAmount: 500,
    actualAmount: 500,
    completionRate: 100,
    status: 'normal'
  }
])

// 计划达成率
const achievement = ref({
  totalPlan: 10000,
  totalActual: 9444.52,
  totalRate: 94.4,
  capacityPlan: 2500,
  capacityActual: 2456.78,
  capacityRate: 98.3,
  auxiliaryPlan: 1300,
  auxiliaryActual: 1366.39,
  auxiliaryRate: 105.1
})

// 格式化数字
const formatNumber = (num: number) => {
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// 获取完成率样式
const getRateClass = (rate: number) => {
  if (rate >= 100) return 'exceeded'
  if (rate >= 90) return 'normal'
  return 'low'
}

// 获取状态类型
const getStatusType = (status: string) => {
  switch (status) {
    case 'exceeded':
      return 'success'
    case 'incomplete':
      return 'danger'
    default:
      return 'info'
  }
}

// 获取状态文本
const getStatusText = (status: string) => {
  switch (status) {
    case 'exceeded':
      return '超额完成'
    case 'incomplete':
      return '未完成'
    default:
      return '正常'
  }
}

// 查询数据
const handleQuery = () => {
  // TODO: 调用API获取数据
  console.log('查询参数:', filterParams)
}

// 初始化迷你趋势图
const initMiniChart = (container: HTMLDivElement, color: string) => {
  const chart = echarts.init(container)
  const data = Array.from({ length: 7 }, () => Math.random() * 100 + 50)

  chart.setOption({
    grid: { left: 0, right: 0, top: 5, bottom: 0 },
    xAxis: { type: 'category', show: false, data: ['1', '2', '3', '4', '5', '6', '7'] },
    yAxis: { type: 'value', show: false },
    series: [
      {
        type: 'line',
        data,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 2, color },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: color + '40' },
            { offset: 1, color: color + '05' }
          ])
        }
      }
    ]
  })

  return chart
}

// 初始化仪表盘
const initGaugeChart = (container: HTMLDivElement, value: number, color: string) => {
  const chart = echarts.init(container)

  chart.setOption({
    series: [
      {
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        radius: '100%',
        center: ['50%', '70%'],
        progress: {
          show: true,
          width: 12,
          itemStyle: { color }
        },
        axisLine: {
          lineStyle: {
            width: 12,
            color: [[1, '#e8e8e8']]
          }
        },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        pointer: { show: false },
        title: { show: false },
        detail: {
          valueAnimation: true,
          offsetCenter: [0, '-10%'],
          fontSize: 20,
          fontWeight: 'bold',
          formatter: '{value}%',
          color: color
        },
        data: [{ value: Math.min(value, 100) }]
      }
    ]
  })

  return chart
}

// 初始化所有图表
const initCharts = async () => {
  await nextTick()

  // 迷你趋势图
  if (spotChartRef.value) spotChart = initMiniChart(spotChartRef.value, '#52c41a')
  if (capacityChartRef.value) capacityChart = initMiniChart(capacityChartRef.value, '#1890ff')
  if (auxiliaryChartRef.value) auxiliaryChart = initMiniChart(auxiliaryChartRef.value, '#722ed1')

  // 仪表盘
  if (totalGaugeRef.value)
    totalGauge = initGaugeChart(totalGaugeRef.value, achievement.value.totalRate, '#52c41a')
  if (capacityGaugeRef.value)
    capacityGauge = initGaugeChart(
      capacityGaugeRef.value,
      achievement.value.capacityRate,
      '#1890ff'
    )
  if (auxiliaryGaugeRef.value)
    auxiliaryGauge = initGaugeChart(
      auxiliaryGaugeRef.value,
      Math.min(achievement.value.auxiliaryRate, 100),
      '#722ed1'
    )
}

// 窗口大小变化时重绘图表
const handleResize = () => {
  spotChart?.resize()
  capacityChart?.resize()
  auxiliaryChart?.resize()
  totalGauge?.resize()
  capacityGauge?.resize()
  auxiliaryGauge?.resize()
}

onMounted(() => {
  initCharts()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  spotChart?.dispose()
  capacityChart?.dispose()
  auxiliaryChart?.dispose()
  totalGauge?.dispose()
  capacityGauge?.dispose()
  auxiliaryGauge?.dispose()
})
</script>

<style scoped>
.revenue-overview {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

/* 顶部筛选栏 */
.filter-bar {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 16px 20px;
  background: #fff;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-label {
  color: #606266;
  font-size: 14px;
  white-space: nowrap;
}

.filter-select {
  width: 180px;
}

.filter-date {
  width: 180px;
}

.time-type-group :deep(.el-radio-button__inner) {
  padding: 8px 16px;
}

/* KPI 卡片区域 */
.kpi-cards {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 1fr 1.2fr;
  gap: 16px;
  margin-bottom: 20px;
}

.kpi-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.kpi-card.total-revenue {
  background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%);
  color: #fff;
}

.kpi-card.total-revenue .kpi-title,
.kpi-card.total-revenue .kpi-growth,
.kpi-card.total-revenue .value,
.kpi-card.total-revenue .unit {
  color: #fff;
}

.kpi-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.kpi-title {
  font-size: 14px;
  color: #909399;
}

.kpi-growth {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 13px;
  font-weight: 500;
}

.kpi-growth.up {
  color: #52c41a;
}

.kpi-growth.down {
  color: #ff4d4f;
}

.kpi-value {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-bottom: 12px;
}

.kpi-value .value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
}

.kpi-value .unit {
  font-size: 14px;
  color: #909399;
}

.kpi-chart {
  height: 60px;
}

.kpi-mini-chart {
  height: 40px;
}

/* 充放电量卡片 */
.kpi-card.energy-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.energy-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.energy-label {
  font-size: 13px;
  color: #909399;
}

.energy-value {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.energy-value .value {
  font-size: 24px;
  font-weight: 700;
}

.energy-value .value.charge {
  color: #52c41a;
}

.energy-value .value.discharge {
  color: #ff7d00;
}

.energy-value .unit {
  font-size: 12px;
  color: #909399;
}

.energy-divider {
  height: 1px;
  background: #e8e8e8;
  margin: 12px 0;
}

/* 图表区域 */
.charts-section {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 20px;
}

.chart-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.card-header {
  margin-bottom: 20px;
}

.card-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

/* 达成率仪表盘 */
.achievement-charts {
  display: flex;
  justify-content: space-around;
  align-items: center;
}

.gauge-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.gauge-chart {
  width: 120px;
  height: 80px;
}

.gauge-label {
  font-size: 13px;
  color: #606266;
}

/* 表格样式 */
.revenue-table {
  width: 100%;
}

.rate-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
}

.rate-badge.exceeded {
  background: #f6ffed;
  color: #52c41a;
}

.rate-badge.normal {
  background: #f0f5ff;
  color: #1890ff;
}

.rate-badge.low {
  background: #fff2f0;
  color: #ff4d4f;
}

/* 响应式 */
@media (max-width: 1400px) {
  .kpi-cards {
    grid-template-columns: repeat(3, 1fr);
  }

  .charts-section {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .filter-bar {
    flex-wrap: wrap;
  }

  .kpi-cards {
    grid-template-columns: 1fr 1fr;
  }
}
</style>

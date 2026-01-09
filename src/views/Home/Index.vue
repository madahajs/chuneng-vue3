<template>
  <div class="energy-monitor-container" :class="{ 'is-fullscreen': isFullscreen }">
    <!-- 背景网格装饰 -->
    <div class="grid-bg"></div>

    <!-- 顶部标题区域 -->
    <header class="header">
      <h1 class="title">
        <span class="glow">新型储能智慧调控平台</span>
      </h1>
      <div class="header-right">
        <div class="time-display">
          <span class="time">{{ currentTime }}</span>
          <span class="date">{{ currentDate }}</span>
        </div>
        <div
          class="fullscreen-btn"
          @click="toggleFullscreen"
          :title="isFullscreen ? '退出全屏' : '全屏显示'"
        >
          <svg v-if="!isFullscreen" viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
            <path
              d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"
            />
          </svg>
          <svg v-else viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
            <path
              d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"
            />
          </svg>
        </div>
      </div>
    </header>

    <!-- 主要内容区域 -->
    <main class="main-content">
      <!-- 左侧数据面板 -->
      <section class="left-panel">
        <!-- 储能电站数据 -->
        <div class="panel-card hover-lift">
          <h3 class="panel-title">储能电站</h3>
          <div class="data-grid">
            <div class="data-item">
              <span class="label">储能电站数</span>
              <span class="value">{{ homeData.stationCount }}</span>
            </div>
            <div class="data-item">
              <span class="label">储能总规模</span>
              <span class="value">{{ homeData.totalScale }}</span>
            </div>
            <div class="data-item">
              <span class="label">独立储能</span>
              <span class="value">{{ homeData.independentStorage }}</span>
            </div>
            <div class="data-item">
              <span class="label">注入电量</span>
              <span class="value">{{ homeData.injectedEnergy }}</span>
            </div>
          </div>
        </div>

        <!-- 台区储能数据 -->
        <div class="panel-card hover-lift">
          <h3 class="panel-title">台区储能</h3>
          <div class="data-grid">
            <div class="data-item">
              <span class="label">站点数量</span>
              <span class="value">{{ homeData.areaStationCount }}</span>
            </div>
            <div class="data-item">
              <span class="label">注入电量</span>
              <span class="value">{{ homeData.areaInjectedEnergy }}</span>
            </div>
          </div>
        </div>

        <!-- 储能收益趋势图 -->
        <div class="panel-card chart-card hover-lift">
          <h3 class="panel-title">储能收益入库趋势</h3>
          <div ref="revenueChartRef" class="chart-container"></div>
        </div>
      </section>

      <!-- 中间地图区域 -->
      <section class="center-panel">
        <div class="map-container panel-card hover-lift">
          <div ref="mapRef" class="china-map"></div>
          <!-- 悬浮总览指标 -->
          <div class="map-floating-metrics">
            <div class="metric-item">
              <span class="metric-label">当前总有功功率</span>
              <span class="metric-value"
                >{{ mapMetrics.totalPower }}<span class="unit">MW</span></span
              >
            </div>
            <div class="metric-item">
              <span class="metric-label">总SOC</span>
              <span class="metric-value">{{ mapMetrics.totalSoc }}<span class="unit">%</span></span>
            </div>
            <div class="metric-item">
              <span class="metric-label">今日充电量</span>
              <span class="metric-value charging"
                >{{ mapMetrics.todayCharge }}<span class="unit">MWh</span></span
              >
            </div>
            <div class="metric-item">
              <span class="metric-label">今日放电量</span>
              <span class="metric-value discharging"
                >{{ mapMetrics.todayDischarge }}<span class="unit">MWh</span></span
              >
            </div>
          </div>
          <!-- 状态图例 -->
          <div class="map-legend">
            <div class="legend-item">
              <span class="legend-dot running"></span>
              <span class="legend-label">运行中</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot stopped"></span>
              <span class="legend-label">停机</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot alert"></span>
              <span class="legend-label">告警</span>
            </div>
          </div>
          <!-- 地图装饰边框 -->
          <div class="map-border top"></div>
          <div class="map-border bottom"></div>
          <div class="map-border left"></div>
          <div class="map-border right"></div>
        </div>
        <div class="storage-types">
          <div class="storage-type-item hover-lift">
            <h4>单独选址型</h4>
            <p class="count">{{ homeData.storageTypes.standalone.count }}</p>
            <p>{{ homeData.storageTypes.standalone.capacity }}</p>
            <span class="tag">{{ homeData.storageTypes.standalone.tag }}</span>
          </div>
          <div class="storage-type-item hover-lift">
            <h4>储能电站型</h4>
            <p class="count">{{ homeData.storageTypes.station.count }}</p>
            <p>{{ homeData.storageTypes.station.capacity }}</p>
            <span class="tag">{{ homeData.storageTypes.station.tag }}</span>
          </div>
          <div class="storage-type-item hover-lift">
            <h4>集装箱改造型</h4>
            <p class="count">{{ homeData.storageTypes.container.count }}</p>
            <p>{{ homeData.storageTypes.container.capacity }}</p>
            <span class="tag">{{ homeData.storageTypes.container.tag }}</span>
          </div>
        </div>
      </section>

      <!-- 右侧数据面板 -->
      <section class="right-panel">
        <!-- 电力市场负荷情况 -->
        <div class="panel-card chart-card hover-lift">
          <h3 class="panel-title">电力批发市场 日度市场供需情况</h3>
          <div ref="loadChartRef" class="chart-container"></div>
        </div>

        <!-- 电价趋势图 -->
        <div class="panel-card chart-card hover-lift">
          <h3 class="panel-title">电价趋势</h3>
          <div ref="priceChartRef" class="chart-container"></div>
        </div>

        <!-- 统计数据 -->
        <div class="panel-card hover-lift">
          <div class="stat-grid">
            <div class="stat-item">
              <span class="stat-label">电力市场集中竞价天数</span>
              <span class="stat-value">{{ homeData.statistics.marketBiddingDays }}</span>
              <span class="stat-unit">天</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">独立储能参与交易天数</span>
              <span class="stat-value">{{ homeData.statistics.independentTradingDays }}</span>
              <span class="stat-unit">天</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">平均放电电价</span>
              <span class="stat-value">{{ homeData.statistics.avgDischargePrice }}</span>
              <span class="stat-unit">元/MWh</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">平均充电电价</span>
              <span class="stat-value">{{ homeData.statistics.avgChargePrice }}</span>
              <span class="stat-unit">元/MWh</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { getHomeData, HomeDataVO } from '@/api/home'

// Chart instances
let revenueChart: echarts.ECharts | null = null
let loadChart: echarts.ECharts | null = null
let priceChart: echarts.ECharts | null = null
let mapChart: echarts.ECharts | null = null

// 首页数据
const homeData = ref<HomeDataVO>({
  stationCount: 0,
  totalScale: '0/0 MWh/MW',
  independentStorage: 0,
  injectedEnergy: '0/0 MWh/MW',
  areaStationCount: 0,
  areaInjectedEnergy: '0/0 MWh/MW',
  revenueTrend: { dates: [], values: [] },
  mapScatterData: [],
  storageTypes: {
    standalone: { count: 0, capacity: '0 MW / 0 MWh', tag: '未达20%分区' },
    station: { count: 0, capacity: '0 MW / 0 MWh', tag: '储能中心小区' },
    container: { count: 0, capacity: '0 MW / 0 MWh', tag: '需改造分区' }
  },
  loadCurve: { times: [], dayAhead: [], realTime: [], forecast: [] },
  priceTrend: { times: [], dayAhead: [], realTime: [], spot: [] },
  statistics: {
    marketBiddingDays: 0,
    independentTradingDays: 0,
    avgDischargePrice: 0,
    avgChargePrice: 0
  }
})

// 地图悬浮指标数据
const mapMetrics = ref({
  totalPower: 85.6, // 当前总有功功率 MW
  totalSoc: 72.5, // 总SOC %
  todayCharge: 156.8, // 今日充电量 MWh
  todayDischarge: 142.3 // 今日放电量 MWh
})

// 全屏状态 - 默认为全屏模式
const isFullscreen = ref(true)

// 切换全屏
const toggleFullscreen = async () => {
  isFullscreen.value = !isFullscreen.value

  if (isFullscreen.value) {
    // 进入全屏模式 - 添加全局class
    document.body.classList.add('home-fullscreen-mode')
    document.documentElement.classList.add('home-fullscreen-mode')
  } else {
    // 退出全屏模式 - 移除全局class
    document.body.classList.remove('home-fullscreen-mode')
    document.documentElement.classList.remove('home-fullscreen-mode')
  }

  // 重新调整图表大小
  await nextTick()
  setTimeout(() => {
    window.dispatchEvent(new Event('resize'))
  }, 100)
}

// ESC键退出全屏
const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && isFullscreen.value) {
    toggleFullscreen()
  }
}

// 图表容器引用
const mapRef = ref<HTMLDivElement | null>(null)
const revenueChartRef = ref<HTMLDivElement | null>(null)
const loadChartRef = ref<HTMLDivElement | null>(null)
const priceChartRef = ref<HTMLDivElement | null>(null)

// 时间日期数据
const currentTime = ref('')
const currentDate = ref('')
let timeInterval: number | null = null

// 初始化时间
const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toTimeString().slice(0, 8)
  currentDate.value = now
    .toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    })
    .replace(/\//g, '-')
}

// 初始化图表（优化版）
const initCharts = () => {
  // 1. 收益趋势图（添加渐变填充和动画）
  revenueChart = echarts.init(revenueChartRef.value!)
  revenueChart.setOption({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(10, 76, 142, 0.8)',
      borderColor: '#00f0ff',
      borderWidth: 1
    },
    grid: {
      left: '5%',
      right: '5%',
      bottom: '10%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['10-01', '10-05', '10-09', '10-13', '10-17', '10-21', '10-25'],
      axisLine: { lineStyle: { color: 'rgba(0, 240, 255, 0.3)' } },
      axisLabel: { color: 'rgba(255, 255, 255, 0.7)' }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value} 万元',
        color: 'rgba(255, 255, 255, 0.7)'
      },
      axisLine: { lineStyle: { color: 'rgba(0, 240, 255, 0.3)' } },
      splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.05)' } }
    },
    series: [
      {
        name: '独立储能',
        type: 'bar',
        data: [5, 3, 6, 2, 7, 4, -8],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#00f0ff' },
            { offset: 1, color: '#0a4c8e' }
          ]),
          borderRadius: [4, 4, 0, 0]
        },
        emphasis: {
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#39ff14' },
              { offset: 1, color: '#0a4c8e' }
            ])
          }
        },
        // 动画效果
        animationDuration: 1500,
        animationEasing: 'elasticOut'
      }
    ]
  })

  // 2. 负荷曲线图（平滑曲线+面积填充）
  loadChart = echarts.init(loadChartRef.value!)
  loadChart.setOption({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(10, 76, 142, 0.8)',
      borderColor: '#00f0ff',
      borderWidth: 1
    },
    legend: {
      data: ['日前负荷', '实时负荷', '预测负荷'],
      textStyle: { color: 'rgba(255, 255, 255, 0.8)' },
      top: 0
    },
    grid: {
      left: '5%',
      right: '5%',
      bottom: '10%',
      top: '20%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'],
      axisLine: { lineStyle: { color: 'rgba(0, 240, 255, 0.3)' } },
      axisLabel: { color: 'rgba(255, 255, 255, 0.7)' }
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: 'rgba(0, 240, 255, 0.3)' } },
      axisLabel: {
        color: 'rgba(255, 255, 255, 0.7)',
        formatter: '{value} MW'
      },
      splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.05)' } }
    },
    series: [
      {
        name: '日前负荷',
        type: 'line',
        data: [30000, 25000, 35000, 42000, 38000, 45000, 32000],
        smooth: true, // 平滑曲线
        lineStyle: { color: '#40a9ff', width: 2 },
        areaStyle: {
          // 面积填充
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 169, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 169, 255, 0)' }
          ])
        },
        // 动态点效果
        symbol: 'circle',
        symbolSize: 6,
        emphasis: { symbolSize: 8 }
      },
      {
        name: '实时负荷',
        type: 'line',
        data: [28000, 26000, 36000, 41000, 39000, 43000, 31000],
        smooth: true,
        lineStyle: { color: '#00ff9d', width: 2 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(0, 255, 157, 0.3)' },
            { offset: 1, color: 'rgba(0, 255, 157, 0)' }
          ])
        },
        symbol: 'circle',
        symbolSize: 6,
        emphasis: { symbolSize: 8 }
      },
      {
        name: '预测负荷',
        type: 'line',
        data: [31000, 24000, 34000, 43000, 37000, 44000, 33000],
        smooth: true,
        lineStyle: { color: '#ff7d00', width: 2 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(255, 125, 0, 0.3)' },
            { offset: 1, color: 'rgba(255, 125, 0, 0)' }
          ])
        },
        symbol: 'circle',
        symbolSize: 6,
        emphasis: { symbolSize: 8 }
      }
    ],
    animationDuration: 2000
  })

  // 3. 电价趋势图（优化版）
  priceChart = echarts.init(priceChartRef.value!)
  priceChart.setOption({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(10, 76, 142, 0.8)',
      borderColor: '#00f0ff',
      borderWidth: 1
    },
    legend: {
      data: ['日前市场电价', '实时市场电价', '现货市场电价'],
      textStyle: { color: 'rgba(255, 255, 255, 0.8)' },
      top: 0
    },
    grid: {
      left: '5%',
      right: '5%',
      bottom: '10%',
      top: '20%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: [
        '10-20 00:00',
        '10-20 08:00',
        '10-20 16:00',
        '10-21 00:00',
        '10-21 08:00',
        '10-21 16:00'
      ],
      axisLine: { lineStyle: { color: 'rgba(0, 240, 255, 0.3)' } },
      axisLabel: {
        color: 'rgba(255, 255, 255, 0.7)',
        rotate: 30 // 文字旋转避免重叠
      }
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: 'rgba(0, 240, 255, 0.3)' } },
      axisLabel: {
        color: 'rgba(255, 255, 255, 0.7)',
        formatter: '{value} 元/MWh'
      },
      splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.05)' } }
    },
    series: [
      {
        name: '日前市场电价',
        type: 'line',
        data: [300, 450, 580, 320, 480, 520],
        smooth: true,
        lineStyle: { color: '#ffff00', width: 2 },
        symbol: 'diamond',
        symbolSize: 6,
        emphasis: {
          symbolSize: 8,
          lineStyle: { width: 3 }
        }
      },
      {
        name: '实时市场电价',
        type: 'line',
        data: [320, 430, 600, 300, 500, 540],
        smooth: true,
        lineStyle: { color: '#9d4edd', width: 2 },
        symbol: 'diamond',
        symbolSize: 6,
        emphasis: {
          symbolSize: 8,
          lineStyle: { width: 3 }
        }
      },
      {
        name: '现货市场电价',
        type: 'line',
        data: [280, 470, 560, 340, 460, 500],
        smooth: true,
        lineStyle: { color: '#ff7d00', width: 2 },
        symbol: 'diamond',
        symbolSize: 6,
        emphasis: {
          symbolSize: 8,
          lineStyle: { width: 3 }
        }
      }
    ],
    animationDuration: 2000
  })

  // 4. 中国地图（添加动态效果）
  mapChart = echarts.init(mapRef.value!)

  import('./china.json').then((chinaJson) => {
    echarts.registerMap('china', chinaJson.default as any)

    // 储能站点数据（包含状态、功率、SOC）
    const stationData = [
      {
        name: '北京储能站',
        value: [116.4074, 39.9042],
        status: 'running',
        power: 12.5,
        soc: 78,
        capacity: 30
      },
      {
        name: '上海储能站',
        value: [121.4737, 31.2304],
        status: 'running',
        power: 18.2,
        soc: 65,
        capacity: 45
      },
      {
        name: '广州储能站',
        value: [113.2644, 23.1291],
        status: 'alert',
        power: 8.5,
        soc: 45,
        capacity: 35
      },
      {
        name: '深圳储能站',
        value: [114.0579, 22.5431],
        status: 'running',
        power: 15.8,
        soc: 82,
        capacity: 40
      },
      {
        name: '杭州储能站',
        value: [120.1551, 30.2741],
        status: 'running',
        power: 10.2,
        soc: 71,
        capacity: 25
      },
      {
        name: '南京储能站',
        value: [118.7969, 32.0603],
        status: 'stopped',
        power: 0,
        soc: 35,
        capacity: 20
      },
      {
        name: '成都储能站',
        value: [104.0665, 30.5723],
        status: 'running',
        power: 6.8,
        soc: 88,
        capacity: 15
      },
      {
        name: '西安储能站',
        value: [108.954, 34.2652],
        status: 'running',
        power: 4.5,
        soc: 62,
        capacity: 10
      }
    ]

    // 状态颜色映射
    const statusColors: Record<string, string> = {
      running: '#00f0ff', // 运行中 - 亮蓝
      stopped: '#666666', // 停机 - 灰色
      alert: '#ff4d4f' // 告警 - 红色
    }

    mapChart?.setOption({
      backgroundColor: 'transparent',
      geo: {
        map: 'china',
        roam: false,
        zoom: 1.2,
        center: [105, 36],
        itemStyle: {
          areaColor: 'rgba(10, 76, 142, 0.5)',
          borderColor: 'rgba(0, 240, 255, 0.5)',
          borderWidth: 1
        },
        emphasis: {
          itemStyle: {
            areaColor: 'rgba(42, 127, 255, 0.7)'
          },
          label: {
            show: false
          }
        },
        label: {
          show: false
        }
      },
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          if (params.seriesType === 'scatter' && params.data) {
            const data = params.data
            const statusText =
              {
                running: '<span style="color:#00f0ff">●</span> 运行中',
                stopped: '<span style="color:#666">●</span> 停机',
                alert: '<span style="color:#ff4d4f">●</span> 告警'
              }[data.status] || '未知'
            return `
              <div style="padding:8px;">
                <div style="font-weight:bold;margin-bottom:8px;color:#00f0ff;">${data.name}</div>
                <div style="margin:4px 0;">状态: ${statusText}</div>
                <div style="margin:4px 0;">实时功率: <span style="color:#39ff14;font-weight:bold;">${data.power}</span> MW</div>
                <div style="margin:4px 0;">SOC: <span style="color:#ffff00;font-weight:bold;">${data.soc}</span>%</div>
                <div style="margin:4px 0;">容量: ${data.capacity} MWh</div>
              </div>
            `
          }
          const value = params.value
          const displayValue = value === undefined || value === null || isNaN(value) ? 0 : value
          return `${params.name}: ${displayValue}`
        },
        backgroundColor: 'rgba(10, 76, 142, 0.95)',
        borderColor: '#00f0ff',
        borderWidth: 1,
        textStyle: { color: '#fff' }
      },
      series: [
        // 站点散点图层
        {
          type: 'scatter',
          coordinateSystem: 'geo',
          data: stationData.map((item) => ({
            name: item.name,
            value: item.value,
            status: item.status,
            power: item.power,
            soc: item.soc,
            capacity: item.capacity,
            symbolSize: Math.max(item.capacity / 3, 8),
            itemStyle: {
              color: statusColors[item.status],
              shadowBlur: 10,
              shadowColor: statusColors[item.status]
            }
          })),
          symbol: 'circle',
          animation: true,
          animationDuration: 2000,
          animationEasingUpdate: 'cubicOut',
          zlevel: 2
        },
        // 运行中站点的呼吸动画效果
        {
          type: 'effectScatter',
          coordinateSystem: 'geo',
          data: stationData
            .filter((item) => item.status === 'running')
            .map((item) => ({
              name: item.name,
              value: item.value,
              symbolSize: 6
            })),
          rippleEffect: {
            brushType: 'stroke',
            scale: 3,
            period: 3
          },
          itemStyle: {
            color: '#00f0ff',
            shadowBlur: 10,
            shadowColor: '#00f0ff'
          },
          zlevel: 1
        }
      ]
    })

    // 点击站点跳转详情
    mapChart?.on('click', (params: any) => {
      if (params.seriesType === 'scatter' && params.data) {
        console.log('点击站点:', params.data.name)
        // TODO: 跳转到站点详情页
        // router.push(`/energy/station/${params.data.id}`)
      }
    })
  })

  // 窗口大小变化时重绘图表
  const handleResize = () => {
    revenueChart?.resize()
    loadChart?.resize()
    priceChart?.resize()
    mapChart?.resize()
  }

  window.addEventListener('resize', handleResize)
}

// 更新图表数据
const updateCharts = () => {
  if (revenueChart && homeData.value.revenueTrend) {
    revenueChart.setOption({
      xAxis: { data: homeData.value.revenueTrend.dates },
      series: [{ data: homeData.value.revenueTrend.values }]
    })
  }
  if (loadChart && homeData.value.loadCurve) {
    loadChart.setOption({
      xAxis: { data: homeData.value.loadCurve.times },
      series: [
        { data: homeData.value.loadCurve.dayAhead },
        { data: homeData.value.loadCurve.realTime },
        { data: homeData.value.loadCurve.forecast }
      ]
    })
  }
  if (priceChart && homeData.value.priceTrend) {
    priceChart.setOption({
      xAxis: { data: homeData.value.priceTrend.times },
      series: [
        { data: homeData.value.priceTrend.dayAhead },
        { data: homeData.value.priceTrend.realTime },
        { data: homeData.value.priceTrend.spot }
      ]
    })
  }
  if (mapChart && homeData.value.mapScatterData) {
    mapChart.setOption({
      series: [
        {},
        {
          data: homeData.value.mapScatterData.map((item) => ({
            name: item.name,
            value: item.value.slice(0, 2),
            symbolSize: item.value[2] ? item.value[2] / 5 : 10
          }))
        }
      ]
    })
  }
}

// 从后端获取数据
const fetchData = async () => {
  try {
    const res = await getHomeData()
    if (res) {
      homeData.value = res
      updateCharts()
    }
  } catch (error) {
    console.error('获取数据失败:', error)
  }
}

// 页面挂载时初始化
onMounted(() => {
  // 默认进入全屏模式
  document.body.classList.add('home-fullscreen-mode')
  document.documentElement.classList.add('home-fullscreen-mode')

  // 初始化时间
  updateTime()
  timeInterval = window.setInterval(updateTime, 1000)

  // 初始化图表
  initCharts()

  // 模拟数据刷新
  fetchData()
  setInterval(fetchData, 60000) // 每分钟刷新一次

  // 添加键盘事件监听
  document.addEventListener('keydown', handleKeydown)

  // 延迟触发resize以确保图表正确渲染
  setTimeout(() => {
    window.dispatchEvent(new Event('resize'))
  }, 200)
})

// 组件卸载时清理定时器
onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
  // 移除键盘事件监听
  document.removeEventListener('keydown', handleKeydown)

  // 销毁图表
  revenueChart?.dispose()
  loadChart?.dispose()
  priceChart?.dispose()
  mapChart?.dispose()

  // 退出全屏模式
  if (isFullscreen.value) {
    toggleFullscreen()
  }
})
</script>

<style scoped>
/* 引入Inter字体（需在public/index.html中添加链接） */
/* <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"> */

.energy-monitor-container {
  width: 100vw;
  height: 100vh;
  background-color: #020e28;
  color: #fff;
  padding: 15px;
  box-sizing: border-box;
  overflow: hidden;
  font-family: 'Inter', sans-serif;
  position: relative;
  display: flex;
  flex-direction: column;
}

/* 背景网格装饰 */
.grid-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image:
    linear-gradient(rgba(0, 240, 255, 0.1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 240, 255, 0.1) 1px, transparent 1px);
  background-size: 50px 50px;
  pointer-events: none;
  z-index: 0;
}

.header {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 60px;
  min-height: 60px;
  margin-bottom: 10px;
  position: relative;
  z-index: 1;
  flex-shrink: 0;
}

.title {
  font-size: 2.5vw;
  margin: 0;
  position: relative;
}

/* 标题发光效果 */
.glow {
  color: #00f0ff;
  text-shadow:
    0 0 10px rgba(0, 240, 255, 0.7),
    0 0 20px rgba(0, 240, 255, 0.5),
    0 0 30px rgba(0, 240, 255, 0.3);
}

.header-right {
  position: absolute;
  right: 0;
  display: flex;
  align-items: center;
  gap: 20px;
}

.time-display {
  text-align: right;
}

.fullscreen-btn {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
  border-radius: 8px;
  cursor: pointer;
  color: #00f0ff;
  transition: all 0.3s ease;
}

.fullscreen-btn:hover {
  background: rgba(0, 240, 255, 0.2);
  border-color: rgba(0, 240, 255, 0.5);
  transform: scale(1.05);
}

.fullscreen-btn svg {
  transition: transform 0.3s ease;
}

.fullscreen-btn:hover svg {
  transform: scale(1.1);
}

.time {
  font-size: 1.8vw;
  font-weight: 600;
  color: #00f0ff;
  display: block;
}

.date {
  font-size: 1vw;
  color: rgba(255, 255, 255, 0.7);
}

.main-content {
  display: flex;
  gap: 15px;
  flex: 1;
  min-height: 0;
  position: relative;
  z-index: 1;
  overflow: hidden;
}

.left-panel,
.right-panel {
  width: 28%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  overflow: hidden;
}

/* 面板卡片布局调整，让图表区域自动填充剩余空间 */
.left-panel > .panel-card:not(.chart-card),
.right-panel > .panel-card:not(.chart-card) {
  flex-shrink: 0;
}

.left-panel > .chart-card,
.right-panel > .chart-card {
  flex: 1;
  min-height: 120px;
}

.center-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  overflow: hidden;
}

/* 面板样式优化 */
.panel-card {
  background-color: rgba(10, 76, 142, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.3);
  border-radius: 8px;
  padding: 10px;
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

/* 面板标题 */
.panel-title {
  margin: 0 0 15px 0;
  font-size: 1.2vw;
  color: #00f0ff;
  display: flex;
  align-items: center;
  padding-left: 10px;
  position: relative;
}

.panel-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 4px;
  background-color: #00f0ff;
  border-radius: 2px;
}

/* 数据网格 */
.data-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.data-item {
  background-color: rgba(15, 55, 95, 0.5);
  padding: 8px 10px;
  border-radius: 6px;
  border: 1px solid rgba(0, 240, 255, 0.1);
}

.data-item .label {
  display: block;
  font-size: 0.8vw;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 4px;
}

.data-item .value {
  font-size: 1.5vw;
  font-weight: 700;
  color: #fff;
}

.data-item .unit {
  font-size: 0.8vw;
  color: rgba(255, 255, 255, 0.5);
  margin-left: 5px;
}

/* 图表容器 */
.chart-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.chart-container {
  flex: 1;
  width: 100%;
  min-height: 100px;
}

/* 地图容器 */
.map-container {
  flex: 1;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.china-map {
  width: 95%;
  height: 95%;
}

/* 地图边框装饰 */
.map-border {
  position: absolute;
  background-color: rgba(0, 240, 255, 0.3);
}

.map-border.top,
.map-border.bottom {
  width: 90%;
  height: 1px;
}

.map-border.left,
.map-border.right {
  width: 1px;
  height: 90%;
}

.map-border.top {
  top: 20px;
  left: 5%;
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.5);
}

.map-border.bottom {
  bottom: 20px;
  left: 5%;
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.5);
}

.map-border.left {
  left: 20px;
  top: 5%;
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.5);
}

.map-border.right {
  right: 20px;
  top: 5%;
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.5);
}

/* 地图悬浮指标 */
.map-floating-metrics {
  position: absolute;
  top: 15px;
  left: 15px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: rgba(5, 30, 60, 0.85);
  border: 1px solid rgba(0, 240, 255, 0.4);
  border-radius: 8px;
  padding: 12px;
  backdrop-filter: blur(8px);
  z-index: 10;
}

.map-floating-metrics .metric-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.map-floating-metrics .metric-label {
  font-size: 0.7vw;
  color: rgba(255, 255, 255, 0.7);
}

.map-floating-metrics .metric-value {
  font-size: 1.2vw;
  font-weight: 700;
  color: #00f0ff;
}

.map-floating-metrics .metric-value.charging {
  color: #39ff14;
}

.map-floating-metrics .metric-value.discharging {
  color: #ff7d00;
}

.map-floating-metrics .metric-value .unit {
  font-size: 0.7vw;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.6);
  margin-left: 4px;
}

/* 地图状态图例 */
.map-legend {
  position: absolute;
  bottom: 15px;
  right: 15px;
  display: flex;
  gap: 15px;
  background: rgba(5, 30, 60, 0.85);
  border: 1px solid rgba(0, 240, 255, 0.4);
  border-radius: 6px;
  padding: 8px 12px;
  backdrop-filter: blur(8px);
  z-index: 10;
}

.map-legend .legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.map-legend .legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  box-shadow: 0 0 6px currentColor;
}

.map-legend .legend-dot.running {
  background-color: #00f0ff;
  box-shadow: 0 0 8px #00f0ff;
}

.map-legend .legend-dot.stopped {
  background-color: #666;
  box-shadow: 0 0 4px #666;
}

.map-legend .legend-dot.alert {
  background-color: #ff4d4f;
  box-shadow: 0 0 8px #ff4d4f;
  animation: alertPulse 1.5s ease-in-out infinite;
}

@keyframes alertPulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.2);
  }
}

.map-legend .legend-label {
  font-size: 0.75vw;
  color: rgba(255, 255, 255, 0.8);
}

/* 储能类型卡片 */
.storage-types {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
  min-height: 120px;
}

.storage-type-item {
  flex: 1;
  background-color: rgba(10, 76, 142, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.3);
  border-radius: 8px;
  padding: 15px;
  text-align: center;
  transition: all 0.3s ease;
}

.storage-type-item h4 {
  margin: 0 0 15px 0;
  color: #00f0ff;
  font-size: 1vw;
}

.storage-type-item .count {
  font-size: 2.5vw;
  font-weight: 700;
  color: #39ff14;
  margin: 10px 0;
}

.storage-type-item p {
  margin: 5px 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.9vw;
}

.tag {
  display: inline-block;
  margin-top: 10px;
  padding: 3px 10px;
  border-radius: 4px;
  font-size: 0.8vw;
}

.tag:nth-of-type(1) {
  background-color: rgba(0, 102, 204, 0.5);
  color: #fff;
}

.tag:nth-of-type(2) {
  background-color: rgba(0, 204, 102, 0.5);
  color: #fff;
}

.tag:nth-of-type(3) {
  background-color: rgba(204, 102, 0, 0.5);
  color: #fff;
}

/* 统计数据网格 */
.stat-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.stat-item {
  text-align: center;
  padding: 6px;
}

.stat-label {
  display: block;
  font-size: 0.8vw;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 4px;
}

.stat-value {
  font-size: 1.5vw;
  font-weight: 700;
  color: #00f0ff;
}

.stat-unit {
  font-size: 0.9vw;
  color: rgba(255, 255, 255, 0.5);
  margin-left: 5px;
}

/* 悬停动画效果 */
.hover-lift {
  transition: all 0.3s ease;
}

.hover-lift:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 240, 255, 0.15);
  border-color: rgba(0, 240, 255, 0.5);
}

/* 确保大屏幕适配 */
@media screen and (min-width: 1920px) {
  .panel-title {
    font-size: 18px;
  }

  .data-item .label,
  .stat-label,
  .storage-type-item p,
  .tag,
  .stat-unit,
  .data-item .unit {
    font-size: 14px;
  }

  .data-item .value,
  .stat-value {
    font-size: 28px;
  }

  .storage-type-item h4 {
    font-size: 16px;
  }

  .storage-type-item .count {
    font-size: 36px;
  }

  .time {
    font-size: 30px;
  }

  .date {
    font-size: 16px;
  }

  .title {
    font-size: 36px;
  }
}
</style>

<!-- 全屏模式全局样式 (非scoped，用于隐藏布局元素) -->
<style>
/* 全屏模式下隐藏布局元素 */
.home-fullscreen-mode .v-layout > div:first-child {
  display: none !important;
}

/* 隐藏顶部工具栏/标签页 */
.home-fullscreen-mode .v-layout .fixed.top-0,
.home-fullscreen-mode .v-layout [class*='top-header-bg-color'],
.home-fullscreen-mode .v-layout .layout-border__bottom:has(.v-tags-view) {
  display: none !important;
}

/* 内容区域占满全屏 */
.home-fullscreen-mode .v-layout > div:nth-child(2),
.home-fullscreen-mode .v-layout-content {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  margin: 0 !important;
  padding: 0 !important;
  z-index: 9999 !important;
}

/* 调整滚动区域 */
.home-fullscreen-mode .v-layout-content-scrollbar {
  height: 100% !important;
  margin-top: 0 !important;
}

/* body样式 */
body.home-fullscreen-mode {
  overflow: hidden !important;
}
</style>

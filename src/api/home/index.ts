import request from '@/config/axios'

// ==================== 数据类型定义 ====================

// 储能电站数据
export interface EnergyStationVO {
  stationCount: number
  totalCapacityMWh: number
  totalCapacityMW: number
  independentStorageCount: number
  injectedEnergyMWh: number
  injectedEnergyMW: number
}

// 台区储能数据
export interface DistrictStorageVO {
  siteCount: number
  injectedEnergyMWh: number
  injectedEnergyMW: number
}

// 储能类型
export interface StorageTypeVO {
  type: string
  name: string
  count: number
  capacityMW: number
  capacityMWh: number
  tag: string
}

// 市场统计数据
export interface MarketStatsVO {
  auctionDays: number
  tradingDays: number
  avgDischargePriceYuan: number
  avgChargePriceYuan: number
}

// 首页综合数据响应
export interface DashboardOverviewVO {
  energyStation: EnergyStationVO
  districtStorage: DistrictStorageVO
  storageTypes: StorageTypeVO[]
  marketStats: MarketStatsVO
}

// 收益趋势数据
export interface RevenueTrendVO {
  dates: string[]
  values: number[]
}

// 市场供需数据
export interface MarketSupplyDemandVO {
  timePoints: string[]
  dailyLoad: number[]
  realTimeLoad: number[]
  predictedLoad: number[]
}

// 电价趋势数据
export interface PriceTrendVO {
  dates: string[]
  dayAheadPrice: number[]
  realTimePrice: number[]
  spotPrice: number[]
}

// 省份容量数据
export interface ProvinceVO {
  name: string
  value: number
  capacityMWh: number
}

// 储能站点数据
export interface StationVO {
  name: string
  lng: number
  lat: number
  capacityMWh: number
  status: string
}

// 图例数据
export interface LegendVO {
  min: number
  max: number | null
  label: string
}

// 地图站点分布数据
export interface StationDistributionVO {
  provinces: ProvinceVO[]
  stations: StationVO[]
  legend: LegendVO[]
}

// ==================== 兼容旧版数据类型 ====================
export interface HomeDataVO {
  // 储能电站
  stationCount: number
  totalScale: string
  independentStorage: number
  injectedEnergy: string

  // 台区储能
  areaStationCount: number
  areaInjectedEnergy: string

  // 储能收益趋势
  revenueTrend: {
    dates: string[]
    values: number[]
  }

  // 地图数据
  mapScatterData: {
    name: string
    value: number[]
  }[]

  // 储能类型统计
  storageTypes: {
    standalone: { count: number; capacity: string; tag: string }
    station: { count: number; capacity: string; tag: string }
    container: { count: number; capacity: string; tag: string }
  }

  // 电力市场负荷
  loadCurve: {
    times: string[]
    dayAhead: number[]
    realTime: number[]
    forecast: number[]
  }

  // 电价趋势
  priceTrend: {
    times: string[]
    dayAhead: number[]
    realTime: number[]
    spot: number[]
  }

  // 统计数据
  statistics: {
    marketBiddingDays: number
    independentTradingDays: number
    avgDischargePrice: number
    avgChargePrice: number
  }
}

// ==================== API 接口定义 ====================

// 获取首页综合数据
export const getDashboardOverview = () => {
  return request.get<DashboardOverviewVO>({ url: '/energy/dashboard/overview' })
}

// 获取储能收益趋势
export const getRevenueTrend = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<RevenueTrendVO>({ url: '/energy/dashboard/revenue-trend', params })
}

// 获取电力市场供需情况
export const getMarketSupplyDemand = (params?: { date?: string }) => {
  return request.get<MarketSupplyDemandVO>({
    url: '/energy/dashboard/market-supply-demand',
    params
  })
}

// 获取电价趋势
export const getPriceTrend = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<PriceTrendVO>({ url: '/energy/dashboard/price-trend', params })
}

// 获取站点分布
export const getStationDistribution = () => {
  return request.get<StationDistributionVO>({ url: '/energy/dashboard/station-distribution' })
}

// 兼容旧版接口 - 将新接口数据转换为旧格式
export const getHomeData = async (): Promise<HomeDataVO | null> => {
  try {
    // 并行请求所有接口
    const [overview, revenueTrend, marketSupply, priceTrend, stationDist] = await Promise.all([
      getDashboardOverview(),
      getRevenueTrend(),
      getMarketSupplyDemand(),
      getPriceTrend(),
      getStationDistribution()
    ])

    // 将新格式数据转换为旧格式
    const homeData: HomeDataVO = {
      // 储能电站
      stationCount: overview.energyStation.stationCount,
      totalScale: `${overview.energyStation.totalCapacityMWh}/${overview.energyStation.totalCapacityMW} MWh/MW`,
      independentStorage: overview.energyStation.independentStorageCount,
      injectedEnergy: `${overview.energyStation.injectedEnergyMWh}/${overview.energyStation.injectedEnergyMW} MWh/MW`,

      // 台区储能
      areaStationCount: overview.districtStorage.siteCount,
      areaInjectedEnergy: `${overview.districtStorage.injectedEnergyMWh}/${overview.districtStorage.injectedEnergyMW} MWh/MW`,

      // 储能收益趋势
      revenueTrend: {
        dates: revenueTrend.dates,
        values: revenueTrend.values
      },

      // 地图数据 - 转换站点为散点数据
      mapScatterData: stationDist.stations.map((station) => ({
        name: station.name,
        value: [station.lng, station.lat, station.capacityMWh]
      })),

      // 储能类型统计
      storageTypes: {
        standalone: formatStorageType(overview.storageTypes, 'standalone'),
        station: formatStorageType(overview.storageTypes, 'station'),
        container: formatStorageType(overview.storageTypes, 'container')
      },

      // 电力市场负荷
      loadCurve: {
        times: marketSupply.timePoints,
        dayAhead: marketSupply.dailyLoad,
        realTime: marketSupply.realTimeLoad,
        forecast: marketSupply.predictedLoad
      },

      // 电价趋势
      priceTrend: {
        times: priceTrend.dates,
        dayAhead: priceTrend.dayAheadPrice,
        realTime: priceTrend.realTimePrice,
        spot: priceTrend.spotPrice
      },

      // 统计数据
      statistics: {
        marketBiddingDays: overview.marketStats.auctionDays,
        independentTradingDays: overview.marketStats.tradingDays,
        avgDischargePrice: overview.marketStats.avgDischargePriceYuan,
        avgChargePrice: overview.marketStats.avgChargePriceYuan
      }
    }

    return homeData
  } catch (error) {
    console.error('获取首页数据失败:', error)
    return null
  }
}

// 辅助函数：格式化储能类型
function formatStorageType(
  types: StorageTypeVO[],
  typeKey: string
): { count: number; capacity: string; tag: string } {
  const type = types.find((t) => t.type === typeKey)
  if (type) {
    return {
      count: type.count,
      capacity: `${type.capacityMW} MW / ${type.capacityMWh} MWh`,
      tag: type.tag
    }
  }
  return { count: 0, capacity: '0 MW / 0 MWh', tag: '' }
}

import request from '@/config/axios'

// ==================== 数据类型定义 ====================

// 收益概览数据
export interface RevenueOverviewVO {
  totalRevenue: number // 总收益
  totalRevenueGrowth: number // 环比增长率
  spotRevenue: number // 现货综收
  spotRevenueGrowth: number
  capacityRevenue: number // 容量租赁
  capacityRevenueGrowth: number
  auxiliaryRevenue: number // 辅助服务
  auxiliaryRevenueGrowth: number
  totalCharge: number // 累计充电量 MWh
  totalDischarge: number // 累计放电量 MWh
}

// 收益趋势数据
export interface RevenueTrendVO {
  dates: string[]
  spotRevenue: number[]
  capacityRevenue: number[]
  auxiliaryRevenue: number[]
}

// 计划达成率
export interface PlanAchievementVO {
  totalPlan: number
  totalActual: number
  totalRate: number
  capacityPlan: number
  capacityActual: number
  capacityRate: number
  auxiliaryPlan: number
  auxiliaryActual: number
  auxiliaryRate: number
}

// 收益明细项
export interface RevenueDetailVO {
  id: number
  project: string // 收入项目
  compareDimension: string // 对比维度
  planAmount: number // 计划额
  actualAmount: number // 实际额
  completionRate: number // 完成率
  status: string // 状态: incomplete/exceeded/normal
}

// ==================== API 接口定义 ====================

// 获取收益概览
export const getRevenueOverview = (params: {
  stationId?: number
  timeType: 'day' | 'month' | 'year'
  date: string
}) => {
  return request.get<RevenueOverviewVO>({ url: '/energy/revenue/overview', params })
}

// 获取收益趋势
export const getRevenueTrend = (params: {
  stationId?: number
  timeType: 'day' | 'month' | 'year'
  startDate: string
  endDate: string
}) => {
  return request.get<RevenueTrendVO>({ url: '/energy/revenue/trend', params })
}

// 获取计划达成率
export const getPlanAchievement = (params: {
  stationId?: number
  timeType: 'day' | 'month' | 'year'
  date: string
}) => {
  return request.get<PlanAchievementVO>({ url: '/energy/revenue/achievement', params })
}

// 获取收益明细列表
export const getRevenueDetails = (params: {
  stationId?: number
  timeType: 'day' | 'month' | 'year'
  date: string
}) => {
  return request.get<RevenueDetailVO[]>({ url: '/energy/revenue/details', params })
}

// 获取电站列表
export const getStationOptions = () => {
  return request.get<{ id: number; name: string }[]>({ url: '/energy/station/simple-list' })
}

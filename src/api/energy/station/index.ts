import request from '@/config/axios'

// ==================== 数据类型定义 ====================

export interface EnergyStationVO {
  id?: number
  name: string
  code: string
  type: string // station | standalone | container
  status: string // running | stopped | maintenance
  province?: string
  city?: string
  district?: string
  address?: string
  lng?: number
  lat?: number
  capacityMwh?: number
  capacityMw?: number
  isIndependent?: boolean
  commissioningDate?: string
  description?: string
  createTime?: string
}

export interface StationStatisticsVO {
  totalCount: number
  totalCapacity: number
  statusCounts: {
    running: number
    stopped: number
    maintenance: number
  }
}

// ==================== API 接口定义 ====================

// 创建储能电站
export const createStation = (data: EnergyStationVO) => {
  return request.post({ url: '/energy/station/create', data })
}

// 更新储能电站
export const updateStation = (data: EnergyStationVO) => {
  return request.put({ url: '/energy/station/update', data })
}

// 删除储能电站
export const deleteStation = (id: number) => {
  return request.delete({ url: '/energy/station/delete?id=' + id })
}

// 获取单个站点详情
export const getStation = (id: number) => {
  return request.get<EnergyStationVO>({ url: '/energy/station/get?id=' + id })
}

// 分页查询电站列表
export const getStationPage = (params: {
  pageNo: number
  pageSize: number
  name?: string
  code?: string
  type?: string
  status?: string
  createTime?: string[]
}) => {
  return request.get({ url: '/energy/station/page', params })
}

// 导出 Excel
export const exportStationExcel = (params: any) => {
  return request.download({ url: '/energy/station/export-excel', params })
}

// 获取导入模板
export const getImportTemplate = () => {
  return request.download({ url: '/energy/station/get-import-template' })
}

// 获取电站统计
export const getStationStatistics = () => {
  return request.get<StationStatisticsVO>({ url: '/energy/station/statistics' })
}

// 获取电站简单列表
export const getSimpleStationList = () => {
  return request.get<{ id: number; name: string }[]>({ url: '/energy/station/simple-list' })
}

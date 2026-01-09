# 新型储能智慧调控平台 - 后端API接口文档

## 概述

本文档定义了新型储能智慧调控平台首页大屏所需的后端API接口。

---

## 1. 首页综合数据接口

### GET `/api/dashboard/overview`

获取首页所有模块的综合数据。

#### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "energyStation": {
      "stationCount": 37,
      "totalCapacityMWh": 112.0,
      "totalCapacityMW": 224.8,
      "independentStorageCount": 1,
      "injectedEnergyMWh": 100.0,
      "injectedEnergyMW": 200.0
    },
    "districtStorage": {
      "siteCount": 21,
      "injectedEnergyMWh": 2.10,
      "injectedEnergyMW": 4.53
    },
    "storageTypes": [
      {
        "type": "standalone",
        "name": "单独选址型",
        "count": 0,
        "capacityMW": 0,
        "capacityMWh": 0,
        "tag": "未达20%分区"
      },
      {
        "type": "station",
        "name": "储能电站型",
        "count": 10,
        "capacityMW": 108,
        "capacityMWh": 215,
        "tag": "储能中心小区"
      },
      {
        "type": "container",
        "name": "集装箱改造型",
        "count": 27,
        "capacityMW": 4,
        "capacityMWh": 10,
        "tag": "需改造分区"
      }
    ],
    "marketStats": {
      "auctionDays": 58,
      "tradingDays": 58,
      "avgDischargePriceYuan": 373,
      "avgChargePriceYuan": 319
    }
  }
}
```

#### 字段说明

| 字段路径 | 类型 | 说明 |
|---------|------|------|
| `energyStation.stationCount` | Integer | 储能电站数量 |
| `energyStation.totalCapacityMWh` | Double | 储能总规模 (MWh) |
| `energyStation.totalCapacityMW` | Double | 储能总规模 (MW) |
| `energyStation.independentStorageCount` | Integer | 独立储能数量 |
| `energyStation.injectedEnergyMWh` | Double | 注入电量 (MWh) |
| `energyStation.injectedEnergyMW` | Double | 注入电量 (MW) |
| `districtStorage.siteCount` | Integer | 台区储能站点数量 |
| `districtStorage.injectedEnergyMWh` | Double | 台区注入电量 (MWh) |
| `districtStorage.injectedEnergyMW` | Double | 台区注入电量 (MW) |
| `storageTypes[].type` | String | 储能类型标识 |
| `storageTypes[].name` | String | 储能类型名称 |
| `storageTypes[].count` | Integer | 该类型数量 |
| `storageTypes[].capacityMW` | Double | 容量 (MW) |
| `storageTypes[].capacityMWh` | Double | 容量 (MWh) |
| `storageTypes[].tag` | String | 标签描述 |
| `marketStats.auctionDays` | Integer | 电力市场集中竞价天数 |
| `marketStats.tradingDays` | Integer | 独立储能参与交易天数 |
| `marketStats.avgDischargePriceYuan` | Double | 平均放电电价 (元/MWh) |
| `marketStats.avgChargePriceYuan` | Double | 平均充电电价 (元/MWh) |

---

## 2. 储能收益入库趋势接口

### GET `/api/dashboard/revenue-trend`

获取储能收益入库趋势数据（柱状图）。

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|-------|------|------|------|
| `startDate` | String | 否 | 开始日期 (YYYY-MM-DD)，默认30天前 |
| `endDate` | String | 否 | 结束日期 (YYYY-MM-DD)，默认今天 |

#### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "dates": ["10-01", "10-05", "10-09", "10-13", "10-17", "10-21", "10-25"],
    "values": [3.2, 5.8, 4.5, 7.2, 6.8, 4.1, -2.5]
  }
}
```

#### 字段说明

| 字段 | 类型 | 说明 |
|-----|------|------|
| `dates` | String[] | 日期列表 (MM-DD格式) |
| `values` | Double[] | 收益值列表 (万元)，负数表示亏损 |

---

## 3. 电力批发市场供需情况接口

### GET `/api/dashboard/market-supply-demand`

获取电力批发市场日度供需情况（折线图）。

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|-------|------|------|------|
| `date` | String | 否 | 查询日期 (YYYY-MM-DD)，默认今天 |

#### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "timePoints": ["00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00", "24:00"],
    "dailyLoad": [25000, 22000, 20000, 18000, 22000, 35000, 42000, 45000, 40000, 38000, 35000, 30000, 26000],
    "realTimeLoad": [24500, 21800, 19500, 17800, 21500, 34000, 41000, 44000, 39000, 37000, 34000, 29000, 25500],
    "predictedLoad": [25500, 22500, 20500, 18500, 23000, 36000, 43000, 46000, 41000, 39000, 36000, 31000, 27000]
  }
}
```

#### 字段说明

| 字段 | 类型 | 说明 |
|-----|------|------|
| `timePoints` | String[] | 时间点列表 |
| `dailyLoad` | Double[] | 日前负荷 (MW) |
| `realTimeLoad` | Double[] | 实时负荷 (MW) |
| `predictedLoad` | Double[] | 预测负荷 (MW) |

---

## 4. 电价趋势接口

### GET `/api/dashboard/price-trend`

获取电价趋势数据（折线图）。

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|-------|------|------|------|
| `startDate` | String | 否 | 开始日期，默认7天前 |
| `endDate` | String | 否 | 结束日期，默认今天 |

#### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "dates": ["10-20 00:00", "10-20 06:00", "10-20 12:00", "10-20 18:00", "10-21 00:00", "10-21 06:00", "10-21 12:00", "10-21 18:00"],
    "dayAheadPrice": [280, 320, 450, 380, 290, 330, 460, 390],
    "realTimePrice": [275, 315, 445, 375, 285, 325, 455, 385],
    "spotPrice": [270, 310, 440, 370, 280, 320, 450, 380]
  }
}
```

#### 字段说明

| 字段 | 类型 | 说明 |
|-----|------|------|
| `dates` | String[] | 日期时间点列表 |
| `dayAheadPrice` | Double[] | 日前市场电价 (元/MWh) |
| `realTimePrice` | Double[] | 实时市场电价 (元/MWh) |
| `spotPrice` | Double[] | 现货市场电价 (元/MWh) |

---

## 5. 地图储能站点分布接口

### GET `/api/dashboard/station-distribution`

获取全国储能站点地理分布数据（用于地图展示）。

#### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "provinces": [
      {
        "name": "山东",
        "value": 15,
        "capacityMWh": 500
      },
      {
        "name": "江苏",
        "value": 8,
        "capacityMWh": 320
      }
    ],
    "stations": [
      {
        "name": "济南储能电站",
        "lng": 117.0,
        "lat": 36.67,
        "capacityMWh": 100,
        "status": "running"
      },
      {
        "name": "青岛储能电站",
        "lng": 120.33,
        "lat": 36.07,
        "capacityMWh": 80,
        "status": "running"
      }
    ],
    "legend": [
      { "min": 1000, "max": null, "label": ">1000" },
      { "min": 500, "max": 999, "label": "500-999" },
      { "min": 100, "max": 499, "label": "100-499" },
      { "min": 10, "max": 99, "label": "10-99" },
      { "min": 0, "max": 9, "label": "0-9" }
    ]
  }
}
```

#### 字段说明

| 字段 | 类型 | 说明 |
|-----|------|------|
| `provinces[].name` | String | 省份名称 |
| `provinces[].value` | Integer | 该省站点数量 |
| `provinces[].capacityMWh` | Double | 该省总容量 (MWh) |
| `stations[].name` | String | 站点名称 |
| `stations[].lng` | Double | 经度 |
| `stations[].lat` | Double | 纬度 |
| `stations[].capacityMWh` | Double | 站点容量 (MWh) |
| `stations[].status` | String | 状态: running/stopped/maintenance |

---

## 通用响应格式

所有接口采用统一响应格式：

```json
{
  "code": 0,
  "message": "success",
  "data": { ... }
}
```

### 错误码说明

| 错误码 | 说明 |
|-------|------|
| 0 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 403 | 无权限 |
| 500 | 服务器内部错误 |

---

## 数据库表设计建议

### 储能电站表 `energy_station`

| 字段 | 类型 | 说明 |
|-----|------|------|
| id | BIGINT | 主键 |
| name | VARCHAR(100) | 站点名称 |
| type | VARCHAR(20) | 类型: standalone/station/container |
| province | VARCHAR(20) | 所属省份 |
| city | VARCHAR(50) | 所属城市 |
| lng | DECIMAL(10,6) | 经度 |
| lat | DECIMAL(10,6) | 纬度 |
| capacity_mwh | DECIMAL(10,2) | 容量 (MWh) |
| capacity_mw | DECIMAL(10,2) | 功率 (MW) |
| status | VARCHAR(20) | 状态 |
| create_time | DATETIME | 创建时间 |
| update_time | DATETIME | 更新时间 |

### 储能收益记录表 `energy_revenue`

| 字段 | 类型 | 说明 |
|-----|------|------|
| id | BIGINT | 主键 |
| station_id | BIGINT | 站点ID |
| record_date | DATE | 记录日期 |
| revenue_amount | DECIMAL(12,2) | 收益金额 (元) |
| create_time | DATETIME | 创建时间 |

### 电力市场数据表 `market_data`

| 字段 | 类型 | 说明 |
|-----|------|------|
| id | BIGINT | 主键 |
| record_time | DATETIME | 记录时间 |
| daily_load | DECIMAL(12,2) | 日前负荷 (MW) |
| realtime_load | DECIMAL(12,2) | 实时负荷 (MW) |
| predicted_load | DECIMAL(12,2) | 预测负荷 (MW) |
| day_ahead_price | DECIMAL(10,2) | 日前电价 (元/MWh) |
| realtime_price | DECIMAL(10,2) | 实时电价 (元/MWh) |
| spot_price | DECIMAL(10,2) | 现货电价 (元/MWh) |
| create_time | DATETIME | 创建时间 |

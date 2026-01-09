# 储能电站管理 API 文档

> 基础路径: `/admin-api/energy/station`

---

## 1. 创建储能电站

**POST** `/create`

### 请求参数 (JSON Body)

| 字段名 | 类型 | 必填 | 说明 | 示例 |
|--------|------|------|------|------|
| name | String | ✅ | 站点名称 | `"测试储能站"` |
| code | String | ✅ | 站点编码 (唯一) | `"ST001"` |
| type | String | ✅ | 类型 | `"station"` / `"standalone"` / `"container"` |
| status | String | ✅ | 状态 | `"running"` / `"stopped"` / `"maintenance"` |
| province | String | ❌ | 所属省份 | `"浙江省"` |
| city | String | ❌ | 所属城市 | `"杭州市"` |
| district | String | ❌ | 所属区县 | `"西湖区"` |
| address | String | ❌ | 详细地址 | `"文一西路 1 号"` |
| lng | BigDecimal | ❌ | 经度 | `120.123456` |
| lat | BigDecimal | ❌ | 纬度 | `30.123456` |
| capacityMwh | BigDecimal | ❌ | 容量 (MWh) | `100.5` |
| capacityMw | BigDecimal | ❌ | 功率 (MW) | `50.0` |
| isIndependent | Boolean | ❌ | 是否独立储能 | `true` |
| commissioningDate | String | ❌ | 投运日期 (YYYY-MM-DD) | `"2023-01-01"` |
| description | String | ❌ | 站点描述 | `"测试站点描述"` |

### 请求示例
```json
{
  "name": "杭州储能站",
  "code": "HZ001",
  "type": "station",
  "status": "running",
  "province": "浙江省",
  "city": "杭州市",
  "capacityMwh": 100.0,
  "capacityMw": 50.0,
  "isIndependent": true
}
```

### 响应示例
```json
{
  "code": 0,
  "msg": "",
  "data": 1  // 返回创建的站点 ID
}
```

---

## 2. 更新储能电站

**PUT** `/update`

### 请求参数 (JSON Body)

同创建接口，额外增加：

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | ✅ | 站点 ID |

### 响应示例
```json
{
  "code": 0,
  "msg": "",
  "data": true
}
```

---

## 3. 删除储能电站

**DELETE** `/delete`

### 请求参数 (Query)

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | ✅ | 站点 ID |

### 请求示例
```
DELETE /admin-api/energy/station/delete?id=1
```

### 响应示例
```json
{
  "code": 0,
  "msg": "",
  "data": true
}
```

---

## 4. 获取单个站点详情

**GET** `/get`

### 请求参数 (Query)

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | ✅ | 站点 ID |

### 响应示例
```json
{
  "code": 0,
  "msg": "",
  "data": {
    "id": 1,
    "name": "杭州储能站",
    "code": "HZ001",
    "type": "station",
    "status": "running",
    "province": "浙江省",
    "city": "杭州市",
    "district": null,
    "address": null,
    "lng": 120.123456,
    "lat": 30.123456,
    "capacityMwh": 100.0,
    "capacityMw": 50.0,
    "isIndependent": true,
    "commissioningDate": "2023-01-01",
    "description": null,
    "createTime": "2026-01-04T10:00:00"
  }
}
```

---

## 5. 分页查询电站列表

**GET** `/page`

### 请求参数 (Query)

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| pageNo | Integer | ✅ | 页码，从 1 开始 |
| pageSize | Integer | ✅ | 每页条数，最大 200 |
| name | String | ❌ | 站点名称 (模糊查询) |
| code | String | ❌ | 站点编码 (精确查询) |
| type | String | ❌ | 类型 |
| status | String | ❌ | 状态 |
| createTime | String[] | ❌ | 创建时间范围 |

### 请求示例
```
GET /admin-api/energy/station/page?pageNo=1&pageSize=10&status=running
```

### 响应示例
```json
{
  "code": 0,
  "msg": "",
  "data": {
    "total": 50,
    "list": [
      {
        "id": 1,
        "name": "杭州储能站",
        "code": "HZ001",
        "type": "station",
        "status": "running",
        ...
      }
    ]
  }
}
```

---

## 6. 导出 Excel

**GET** `/export-excel`

### 请求参数 (Query)
同分页查询参数（不需要 pageNo/pageSize）

### 响应
直接下载 Excel 文件

---

## 7. 获取导入模板

**GET** `/get-import-template`

### 响应
直接下载 Excel 模板文件

---

## 8. 导入 Excel

**POST** `/import-excel`

### 请求参数 (Form-Data)

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| file | File | ✅ | Excel 文件 |
| updateSupport | Boolean | ❌ | 是否支持更新已存在数据，默认 false |

### 响应示例
```json
{
  "code": 0,
  "msg": "",
  "data": []  // 返回导入失败的记录列表
}
```

---

## 9. 获取站点统计

**GET** `/statistics`

### 响应示例
```json
{
  "code": 0,
  "msg": "",
  "data": {
    "totalCount": 50,
    "totalCapacity": 5000.0,
    "statusCounts": {
      "running": 35,
      "stopped": 10,
      "maintenance": 5
    }
  }
}
```

---

## 权限说明

| 接口 | 权限标识 |
|------|----------|
| 创建 | `energy:station:create` |
| 更新 | `energy:station:update` |
| 删除 | `energy:station:delete` |
| 查询/分页/统计 | `energy:station:query` |
| 导出 | `energy:station:export` |
| 导入 | `energy:station:import` |

---

## 枚举值说明

### type (站点类型)
| 值 | 说明 |
|----|------|
| `standalone` | 单独选址型 |
| `station` | 储能电站型 |
| `container` | 集装箱改造型 |

### status (站点状态)
| 值 | 说明 |
|----|------|
| `running` | 运行中 |
| `stopped` | 已停止 |
| `maintenance` | 维护中 |

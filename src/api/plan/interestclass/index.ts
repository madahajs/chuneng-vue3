import request from '@/config/axios'



export const getInterestClassPage = async (params: PageParam) => {
  return await request.get({ url: '/plan/interest-class/page', params })
}


export const getInterestClassList = async () => {
  return await request.get({ url: '/plan/interest-class/list' })
}

// 新增兴趣班
export const createInterestClass = (data: any) => {
  return request.post({ url: '/plan/interest-class/create', data })
}

// 编辑兴趣班
export const updateInterestClass = (data: any) => {
  return request.post({ url: '/plan/interest-class/update', data })
}

// 删除用户
export const deleteInterestClass = (id: number) => {
  return request.delete({ url: '/system/user/delete?id=' + id })
}

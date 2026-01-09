import request from '@/config/axios'



export const getSubjectCategoryPage = async (params: PageParam) => {
  return await request.get({ url: '/plan/subject-category/page', params })
}


export const getSubjectCategoryList = async () => {
  return await request.get({ url: '/plan/subject-category/list' })
}

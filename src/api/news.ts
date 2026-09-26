import apiClient from './client'
import { NewsResponse, NewsRequest } from '../types'

export const newsApi = {
  getAll: async (): Promise<NewsResponse[]> => {
    const response = await apiClient.get<NewsResponse[]>('/api/news')
    return response.data
  },

  getById: async (id: string): Promise<NewsResponse> => {
    const response = await apiClient.get<NewsResponse>(`/api/news/${id}`)
    return response.data
  },

  create: async (data: NewsRequest): Promise<NewsResponse> => {
    const response = await apiClient.post<NewsResponse>('/api/news', data)
    return response.data
  },

  update: async (id: string, data: NewsRequest): Promise<NewsResponse> => {
    const response = await apiClient.put<NewsResponse>(`/api/news/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/news/${id}`)
  },
}


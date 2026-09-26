import apiClient from './client'
import { SupporterResponse, SupporterRequest } from '../types'

export const supportersApi = {
  getAll: async (): Promise<SupporterResponse[]> => {
    const response = await apiClient.get<SupporterResponse[]>('/api/supporters')
    return response.data
  },

  create: async (data: SupporterRequest): Promise<SupporterResponse> => {
    const response = await apiClient.post<SupporterResponse>('/api/supporters', data)
    return response.data
  },

  update: async (id: string, data: SupporterRequest): Promise<SupporterResponse> => {
    const response = await apiClient.put<SupporterResponse>(`/api/supporters/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/supporters/${id}`)
  },
}

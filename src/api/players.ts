import apiClient from './client'
import { PlayerResponse, PlayerRequest } from '../types'

export const playersApi = {
  getAll: async (): Promise<PlayerResponse[]> => {
    const response = await apiClient.get<PlayerResponse[]>('/api/players')
    return response.data
  },

  getById: async (id: string): Promise<PlayerResponse> => {
    const response = await apiClient.get<PlayerResponse>(`/api/players/${id}`)
    return response.data
  },

  create: async (data: PlayerRequest): Promise<PlayerResponse> => {
    const response = await apiClient.post<PlayerResponse>('/api/players', data)
    return response.data
  },

  update: async (id: string, data: PlayerRequest): Promise<PlayerResponse> => {
    const response = await apiClient.put<PlayerResponse>(`/api/players/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/players/${id}`)
  },
}


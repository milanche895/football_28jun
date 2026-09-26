import apiClient from './client'
import { MembershipFeeResponse, MembershipFeeRequest, FeeSummaryResponse } from '../types'

export const feesApi = {
  getAll: async (playerId?: string, month?: string): Promise<MembershipFeeResponse[]> => {
    const params = new URLSearchParams()
    if (playerId) params.append('playerId', playerId)
    if (month) params.append('month', month)
    const response = await apiClient.get<MembershipFeeResponse[]>(`/api/fees?${params.toString()}`)
    return response.data
  },

  getUnpaid: async (): Promise<MembershipFeeResponse[]> => {
    const response = await apiClient.get<MembershipFeeResponse[]>('/api/fees/unpaid')
    return response.data
  },

  getSummary: async (month: string): Promise<FeeSummaryResponse> => {
    const response = await apiClient.get<FeeSummaryResponse>(`/api/fees/summary?month=${month}`)
    return response.data
  },

  getById: async (id: string): Promise<MembershipFeeResponse> => {
    const response = await apiClient.get<MembershipFeeResponse>(`/api/fees/${id}`)
    return response.data
  },

  create: async (data: MembershipFeeRequest): Promise<MembershipFeeResponse> => {
    const response = await apiClient.post<MembershipFeeResponse>('/api/fees', data)
    return response.data
  },

  update: async (id: string, data: MembershipFeeRequest): Promise<MembershipFeeResponse> => {
    const response = await apiClient.put<MembershipFeeResponse>(`/api/fees/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/fees/${id}`)
  },
}


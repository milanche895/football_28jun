import apiClient from './client'
import { StaffMember, StaffRequest } from '../types'

export const staffApi = {
  getAll: async (): Promise<StaffMember[]> => {
    const response = await apiClient.get<StaffMember[]>('/api/staff')
    return response.data
  },

  create: async (data: StaffRequest): Promise<StaffMember> => {
    const response = await apiClient.post<StaffMember>('/api/staff', data)
    return response.data
  },

  update: async (id: string, data: StaffRequest): Promise<StaffMember> => {
    const response = await apiClient.patch<StaffMember>(`/api/staff/${id}`, data)
    return response.data
  },

  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/staff/${id}`)
  },
}

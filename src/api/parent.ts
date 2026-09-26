import apiClient from './client'
import {
  CoachNoticeRequest,
  CoachNoticeResponse,
  DevelopmentResponse,
  MembershipRequestCreate,
  MembershipRequestResponse,
  MembershipRequestStatus,
  ParentAccountResponse,
  PlayerResponse,
  ProgressRequest,
  ProgressResponse,
} from '../types'

export const parentApi = {
  getParents: async (): Promise<ParentAccountResponse[]> => {
    const response = await apiClient.get<ParentAccountResponse[]>('/api/parents')
    return response.data
  },

  getChildren: async (): Promise<PlayerResponse[]> => {
    const response = await apiClient.get<PlayerResponse[]>('/api/parent/children')
    return response.data
  },

  getRequests: async (): Promise<MembershipRequestResponse[]> => {
    const response = await apiClient.get<MembershipRequestResponse[]>('/api/membership-requests')
    return response.data
  },

  createRequest: async (data: MembershipRequestCreate): Promise<MembershipRequestResponse> => {
    const response = await apiClient.post<MembershipRequestResponse>('/api/membership-requests', data)
    return response.data
  },

  cancelRequest: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/membership-requests/${id}`)
  },

  reviewRequest: async (
    id: string,
    data: { status: Extract<MembershipRequestStatus, 'APPROVED' | 'REJECTED'>; reviewNote?: string }
  ): Promise<MembershipRequestResponse> => {
    const response = await apiClient.patch<MembershipRequestResponse>(`/api/membership-requests/${id}`, data)
    return response.data
  },

  getProgress: async (): Promise<ProgressResponse[]> => {
    const response = await apiClient.get<ProgressResponse[]>('/api/progress')
    return response.data
  },

  getDevelopment: async (): Promise<DevelopmentResponse[]> => {
    const response = await apiClient.get<DevelopmentResponse[]>('/api/development')
    return response.data
  },

  createProgress: async (data: ProgressRequest): Promise<ProgressResponse> => {
    const response = await apiClient.post<ProgressResponse>('/api/progress', data)
    return response.data
  },

  deleteProgress: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/progress/${id}`)
  },

  getNotices: async (): Promise<CoachNoticeResponse[]> => {
    const response = await apiClient.get<CoachNoticeResponse[]>('/api/notices')
    return response.data
  },

  createNotice: async (data: CoachNoticeRequest): Promise<CoachNoticeResponse> => {
    const response = await apiClient.post<CoachNoticeResponse>('/api/notices', data)
    return response.data
  },

  deleteNotice: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/notices/${id}`)
  },

  linkPlayer: async (playerId: string, parentEmail: string): Promise<PlayerResponse> => {
    const response = await apiClient.post<PlayerResponse>(`/api/players/${playerId}/link-parent`, {
      parentEmail,
    })
    return response.data
  },
}

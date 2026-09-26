import apiClient from './client'
import {
  CoachAccountRequest,
  CoachingProfileRequest,
  DevelopmentRequest,
  DevelopmentResponse,
  PlayerResponse,
  TournamentRequest,
  TournamentResponse,
  TrainingRequest,
  TrainingResponse,
  UserResponse,
} from '../types'

export const coachApi = {
  getTrainings: async (): Promise<TrainingResponse[]> => {
    const response = await apiClient.get<TrainingResponse[]>('/api/trainings')
    return response.data
  },

  createTraining: async (data: TrainingRequest): Promise<TrainingResponse> => {
    const response = await apiClient.post<TrainingResponse>('/api/trainings', data)
    return response.data
  },

  updateTraining: async (id: string, data: TrainingRequest): Promise<TrainingResponse> => {
    const response = await apiClient.put<TrainingResponse>(`/api/trainings/${id}`, data)
    return response.data
  },

  deleteTraining: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/trainings/${id}`)
  },

  getDevelopment: async (): Promise<DevelopmentResponse[]> => {
    const response = await apiClient.get<DevelopmentResponse[]>('/api/development')
    return response.data
  },

  createDevelopment: async (data: DevelopmentRequest): Promise<DevelopmentResponse> => {
    const response = await apiClient.post<DevelopmentResponse>('/api/development', data)
    return response.data
  },

  deleteDevelopment: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/development/${id}`)
  },

  getTournaments: async (): Promise<TournamentResponse[]> => {
    const response = await apiClient.get<TournamentResponse[]>('/api/tournaments')
    return response.data
  },

  createTournament: async (data: TournamentRequest): Promise<TournamentResponse> => {
    const response = await apiClient.post<TournamentResponse>('/api/tournaments', data)
    return response.data
  },

  updateTournament: async (id: string, data: TournamentRequest): Promise<TournamentResponse> => {
    const response = await apiClient.put<TournamentResponse>(`/api/tournaments/${id}`, data)
    return response.data
  },

  deleteTournament: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/tournaments/${id}`)
  },

  updateProfile: async (playerId: string, data: CoachingProfileRequest): Promise<PlayerResponse> => {
    const response = await apiClient.patch<PlayerResponse>(`/api/players/${playerId}/coaching`, data)
    return response.data
  },

  getCoaches: async (): Promise<UserResponse[]> => {
    const response = await apiClient.get<UserResponse[]>('/api/coaches')
    return response.data
  },

  createCoach: async (data: CoachAccountRequest): Promise<UserResponse> => {
    const response = await apiClient.post<UserResponse>('/api/coaches', data)
    return response.data
  },
}

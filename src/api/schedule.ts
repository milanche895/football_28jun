import apiClient from './client'
import { type ScheduleDay, type TrainingSchedule } from '../lib/schedule'

export const scheduleApi = {
  get: async (): Promise<TrainingSchedule> => {
    const response = await apiClient.get<TrainingSchedule>('/api/schedule')
    return response.data
  },

  save: async (days: ScheduleDay[]): Promise<TrainingSchedule> => {
    const response = await apiClient.put<TrainingSchedule>('/api/schedule', { days })
    return response.data
  },
}

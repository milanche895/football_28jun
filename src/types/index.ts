export interface User {
  id: string
  email: string
  fullName: string
  role: string
}

export interface AuthResponse {
  token: string
  id: string
  email: string
  fullName: string
  role: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  fullName: string
}

export interface UserResponse {
  id: string
  email: string
  fullName: string
  role: string
}

export interface Player {
  id: string
  firstName: string
  lastName: string
  dateOfBirth: string
  position?: string
  parentName?: string
  phone?: string
  email?: string
  joinDate: string
  isActive: boolean
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface PlayerRequest {
  firstName: string
  lastName: string
  dateOfBirth: string
  position?: string
  parentName?: string
  phone?: string
  email?: string
  joinDate?: string
  isActive?: boolean
  notes?: string
}

export interface PlayerResponse {
  id: string
  firstName: string
  lastName: string
  dateOfBirth: string
  position?: string
  parentName?: string
  phone?: string
  email?: string
  joinDate: string
  isActive: boolean
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface News {
  id: string
  title: string
  content: string
  createdAt: string
  updatedAt: string
  authorId?: string
  coverImageUrl?: string
  category?: string
}

export interface NewsRequest {
  title: string
  content: string
  coverImageUrl?: string
  category?: string
}

export interface NewsResponse {
  id: string
  title: string
  content: string
  createdAt: string
  updatedAt: string
  authorId?: string
  coverImageUrl?: string
  category?: string
}

export type NewsCategory = 'TURNIRI' | 'POSETE' | 'OSTALO'

export interface MembershipFee {
  id: string
  playerId: string
  playerName?: string
  month: string
  amount: number
  isPaid: boolean
  paidAt?: string
  note?: string
  createdAt: string
  updatedAt: string
}

export interface MembershipFeeRequest {
  playerId: string
  month: string
  amount: number
  isPaid?: boolean
  note?: string
}

export interface MembershipFeeResponse {
  id: string
  playerId: string
  playerName?: string
  month: string
  amount: number
  isPaid: boolean
  paidAt?: string
  note?: string
  createdAt: string
  updatedAt: string
}

export interface FeeSummaryResponse {
  month: string
  totalPlayers: number
  paidCount: number
  unpaidCount: number
}


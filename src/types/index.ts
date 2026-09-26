export interface User {
  id: string
  email: string
  fullName: string
  role: string
  phone?: string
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
  phone?: string
}

export interface UserResponse {
  id: string
  email: string
  fullName: string
  role: string
  phone?: string
}

export interface Player {
  id: string
  firstName: string
  lastName: string
  dateOfBirth: string
  position?: string
  ageGroup?: string
  preferredFoot?: string
  jerseyNumber?: number
  parentName?: string
  phone?: string
  email?: string
  joinDate: string
  isActive: boolean
  notes?: string
  parentId?: string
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
  ageGroup?: string
  preferredFoot?: string
  jerseyNumber?: number
  parentName?: string
  phone?: string
  email?: string
  joinDate: string
  isActive: boolean
  notes?: string
  parentId?: string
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

export type SupporterType = 'DONATOR' | 'PRIJATELJ'

export interface SupporterRequest {
  name: string
  type: SupporterType
  description?: string
  website?: string
  logoUrl?: string
}

export interface SupporterResponse {
  id: string
  name: string
  type: SupporterType
  description?: string
  website?: string
  logoUrl?: string
  createdAt: string
  updatedAt: string
}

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

export type MembershipRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface MembershipRequestCreate {
  firstName: string
  lastName: string
  dateOfBirth: string
  position?: string
  phone?: string
  notes?: string
}

export interface MembershipRequestResponse {
  id: string
  parentId: string
  parentName: string
  parentEmail: string
  parentPhone?: string
  firstName: string
  lastName: string
  dateOfBirth: string
  position?: string
  phone?: string
  notes?: string
  status: MembershipRequestStatus
  playerId?: string
  reviewNote?: string
  createdAt: string
  updatedAt: string
}

export const PROGRESS_AREAS = [
  { value: 'TEHNIKA', label: 'Техника' },
  { value: 'FIZICKA', label: 'Физичка припрема' },
  { value: 'TAKTIKA', label: 'Тактика' },
  { value: 'DISCIPLINA', label: 'Дисциплина' },
  { value: 'UTAKMICA', label: 'Утакмица' },
] as const

export type ProgressArea = (typeof PROGRESS_AREAS)[number]['value']

export interface ProgressRequest {
  playerId: string
  date: string
  area: string
  rating: number
  comment?: string
}

export interface ProgressResponse {
  id: string
  playerId: string
  playerName?: string
  date: string
  area: string
  rating: number
  comment?: string
  coachName?: string
  createdAt: string
}

export interface ParentChildSummary {
  id: string
  firstName: string
  lastName: string
}

export interface ParentAccountResponse {
  id: string
  email: string
  fullName: string
  phone?: string
  children: ParentChildSummary[]
}

export interface CoachNoticeRequest {
  title: string
  message: string
  playerId?: string
  parentUserId?: string
}

export interface CoachNoticeResponse {
  id: string
  title: string
  message: string
  playerId?: string
  playerName?: string
  parentUserId?: string
  parentName?: string
  authorName?: string
  createdAt: string
}

export const STAFF_ROLES = [
  { value: 'TRENER', label: 'Тренер' },
  { value: 'POMOCNI_TRENER', label: 'Помоћни тренер' },
  { value: 'DIREKTOR', label: 'Директор' },
  { value: 'SEKRETAR', label: 'Секретар' },
  { value: 'FIZIOTERAPEUT', label: 'Физиотерапеут' },
  { value: 'OSTALO', label: 'Остало особље' },
] as const

export type StaffRole = (typeof STAFF_ROLES)[number]['value']

export interface StaffMember {
  id: string
  email: string
  fullName: string
  role: StaffRole | 'COACH'
  phone?: string
  title?: string
  active: boolean
  createdAt: string
}

export interface StaffRequest {
  email: string
  password?: string
  fullName: string
  phone?: string
  role: StaffRole
  title?: string
  active?: boolean
}

export const PLAYER_POSITIONS = [
  'Голман',
  'Десни бек',
  'Централни бек',
  'Леви бек',
  'Дефанзивни везни',
  'Централни везни',
  'Офанзивни везни',
  'Десно крило',
  'Лево крило',
  'Нападач',
] as const

export const AGE_GROUPS = [
  { value: 'PREDSKOLCI', label: 'Предшколци' },
  { value: 'PETLICI', label: 'Петлићи' },
  { value: 'PIONIRI', label: 'Пионири' },
  { value: 'KADETI', label: 'Кадети' },
  { value: 'JUNIORI', label: 'Јуниори' },
] as const

export const PREFERRED_FEET = [
  { value: 'DESNA', label: 'Десна' },
  { value: 'LEVA', label: 'Лева' },
  { value: 'OBE', label: 'Обе' },
] as const

export const ATTENDANCE_STATUSES = [
  { value: 'PRISUTAN', label: 'Присутан' },
  { value: 'OPRAVDAN', label: 'Оправдан' },
  { value: 'NEOPRAVDAN', label: 'Неоправдан' },
  { value: 'POVREDJEN', label: 'Повређен' },
] as const

export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number]['value']

export const SQUAD_ROLES = [
  { value: 'STARTER', label: 'Стартна постава' },
  { value: 'RESERVE', label: 'Резерва' },
] as const

export type SquadRole = (typeof SQUAD_ROLES)[number]['value']

export const DEVELOPMENT_CORNERS = [
  { value: 'TEHNIKA', label: 'Техника' },
  { value: 'FIZICKA', label: 'Физичка припрема' },
  { value: 'TAKTIKA', label: 'Тактика' },
  { value: 'KARAKTER', label: 'Карактер' },
] as const

export const DEVELOPMENT_SKILLS = [
  { value: 'KONTROLA', label: 'Контрола и први додир', corner: 'TEHNIKA' },
  { value: 'DODAVANJE', label: 'Додавање', corner: 'TEHNIKA' },
  { value: 'DRIBLING', label: 'Дриблинг (1 на 1)', corner: 'TEHNIKA' },
  { value: 'UDARAC', label: 'Ударац и завршетак', corner: 'TEHNIKA' },
  { value: 'BRZINA', label: 'Брзина', corner: 'FIZICKA' },
  { value: 'AGILNOST', label: 'Агилност и координација', corner: 'FIZICKA' },
  { value: 'IZDRZLJIVOST', label: 'Издржљивост', corner: 'FIZICKA' },
  { value: 'POZICIJA', label: 'Позиционирање', corner: 'TAKTIKA' },
  { value: 'ODLUKE', label: 'Доношење одлука', corner: 'TAKTIKA' },
  { value: 'IGRA', label: 'Разумевање игре', corner: 'TAKTIKA' },
  { value: 'DISCIPLINA_SKILL', label: 'Дисциплина', corner: 'KARAKTER' },
  { value: 'TIM', label: 'Тимски рад и комуникација', corner: 'KARAKTER' },
  { value: 'STAV', label: 'Став и самопоуздање', corner: 'KARAKTER' },
] as const

export interface CoachingProfileRequest {
  position?: string
  ageGroup?: string
  preferredFoot?: string
  jerseyNumber?: number | null
}

export interface AttendanceEntry {
  playerId: string
  playerName?: string
  status: string
  note?: string
}

export interface TrainingRequest {
  date: string
  title: string
  ageGroup?: string
  notes?: string
  attendance: { playerId: string; status: string; note?: string }[]
}

export interface TrainingResponse {
  id: string
  date: string
  title: string
  ageGroup?: string
  notes?: string
  coachName?: string
  attendance: AttendanceEntry[]
  createdAt: string
}

export interface DevelopmentRequest {
  playerId: string
  date: string
  skills: Record<string, number>
  comment?: string
  goal?: string
}

export interface DevelopmentResponse {
  id: string
  playerId: string
  playerName?: string
  date: string
  skills: Record<string, number>
  comment?: string
  goal?: string
  coachName?: string
  createdAt: string
}

export interface SquadEntry {
  playerId: string
  playerName?: string
  role: string
}

export interface TournamentRequest {
  name: string
  date: string
  location?: string
  ageGroup?: string
  note?: string
  result?: string
  squad: { playerId: string; role: string }[]
}

export interface TournamentResponse {
  id: string
  name: string
  date: string
  location?: string
  ageGroup?: string
  note?: string
  result?: string
  coachName?: string
  squad: SquadEntry[]
  createdAt: string
}

export interface CoachAccountRequest {
  fullName: string
  email: string
  password: string
  phone?: string
}


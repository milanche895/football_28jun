import { format, parseISO } from 'date-fns'
import sr from 'date-fns/locale/sr'
import {
  AGE_GROUPS,
  ATTENDANCE_STATUSES,
  DEVELOPMENT_SKILLS,
  PREFERRED_FEET,
  PROGRESS_AREAS,
  SQUAD_ROLES,
} from '../types'

export function formatDate(value?: string) {
  if (!value) return '—'
  const date = value.length <= 10 ? parseISO(value) : new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return format(date, 'd. MMMM yyyy.', { locale: sr })
}

export function formatMonth(value: string) {
  const date = parseISO(`${value}-01`)
  if (Number.isNaN(date.getTime())) return value
  const label = format(date, 'LLLL yyyy.', { locale: sr })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function formatAmount(amount: number) {
  return `${amount.toLocaleString('sr-RS')} РСД`
}

export function areaLabel(area: string) {
  return PROGRESS_AREAS.find((item) => item.value === area)?.label || area
}

export function ageGroupLabel(value?: string) {
  if (!value) return ''
  return AGE_GROUPS.find((item) => item.value === value)?.label || value
}

export function footLabel(value?: string) {
  if (!value) return ''
  return PREFERRED_FEET.find((item) => item.value === value)?.label || value
}

export function attendanceLabel(status: string) {
  return ATTENDANCE_STATUSES.find((item) => item.value === status)?.label || status
}

export function squadRoleLabel(role: string) {
  return SQUAD_ROLES.find((item) => item.value === role)?.label || role
}

export function skillLabel(skill: string) {
  return DEVELOPMENT_SKILLS.find((item) => item.value === skill)?.label || skill
}

export function cornerAverage(skills: Record<string, number> | undefined, corner: string) {
  const items = DEVELOPMENT_SKILLS.filter((skill) => skill.corner === corner)
  if (!items.length || !skills) return 0
  const total = items.reduce((sum, skill) => sum + (Number(skills[skill.value]) || 0), 0)
  return Math.round((total / items.length) * 10) / 10
}

export function attendanceRate(records: { status: string }[]) {
  if (!records.length) return null
  const present = records.filter((item) => item.status === 'PRISUTAN').length
  return Math.round((present / records.length) * 100)
}

export function requestStatusLabel(status: string) {
  if (status === 'APPROVED') return 'Одобрено'
  if (status === 'REJECTED') return 'Одбијено'
  return 'На чекању'
}

export function messageFromError(error: unknown, fallback: string) {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message
    if (message) return message
  }
  return fallback
}

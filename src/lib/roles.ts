import { STAFF_ROLES, type StaffRole } from '@/types'

const COACHING_ROLES: Array<StaffRole | 'COACH'> = ['COACH', 'TRENER', 'POMOCNI_TRENER', 'FIZIOTERAPEUT']

export const STAFF_ROLE_VALUES: StaffRole[] = STAFF_ROLES.map((item) => item.value)

export function isStaffRole(role?: string | null) {
  return role === 'COACH' || (!!role && STAFF_ROLE_VALUES.includes(role as StaffRole))
}

export function isCoachingStaff(role?: string | null) {
  return !!role && COACHING_ROLES.includes(role as StaffRole | 'COACH')
}

export function canManageTraining(role?: string | null) {
  return role === 'ADMIN' || isCoachingStaff(role)
}

export function staffRoleLabel(role?: string | null) {
  if (role === 'COACH') return 'Тренер'
  return STAFF_ROLES.find((item) => item.value === role)?.label || 'Особље'
}

export function staffAccessHint(role?: string | null) {
  if (isCoachingStaff(role)) {
    return 'После пријаве отвара тренерски део: играче, тренинге, напредак и обавештења.'
  }
  return 'После пријаве види структуру клуба и списак играча.'
}

export function landingPath(role?: string | null) {
  if (role === 'PARENT') return '/roditelj'
  if (role === 'ADMIN') return '/dashboard'
  if (isCoachingStaff(role)) return '/trener'
  if (isStaffRole(role)) return '/klub'
  return '/'
}

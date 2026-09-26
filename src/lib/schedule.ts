export type ScheduleSlot = {
  start: string
  end: string
  group: string
}

export type ScheduleDay = {
  key: string
  label: string
  slots: ScheduleSlot[]
}

export type TrainingSchedule = {
  days: ScheduleDay[]
  updatedAt: string | null
}

export const WEEKDAYS = [
  { key: 'ponedeljak', label: 'Понедељак' },
  { key: 'utorak', label: 'Уторак' },
  { key: 'sreda', label: 'Среда' },
  { key: 'cetvrtak', label: 'Четвртак' },
  { key: 'petak', label: 'Петак' },
  { key: 'subota', label: 'Субота' },
  { key: 'nedelja', label: 'Недеља' },
] as const

export const GROUP_SUGGESTIONS = [
  'Почетница',
  'Млађи узрасти',
  'Такмичарске',
  'Предшколци',
  'Петлићи',
  'Пионири',
  'Кадети',
  'Јуниори',
]

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

function slots(entries: Array<[string, string, string]>): ScheduleSlot[] {
  return entries.map(([start, end, group]) => ({ start, end, group }))
}

export const DEFAULT_SCHEDULE: ScheduleDay[] = [
  { key: 'ponedeljak', label: 'Понедељак', slots: slots([['17:00', '18:00', 'Почетница'], ['18:00', '19:00', 'Млађи узрасти']]) },
  { key: 'utorak', label: 'Уторак', slots: slots([['17:00', '18:00', 'Почетница'], ['18:00', '19:00', 'Млађи узрасти']]) },
  { key: 'sreda', label: 'Среда', slots: slots([['17:00', '18:00', 'Почетница'], ['18:15', '19:30', 'Такмичарске']]) },
  { key: 'cetvrtak', label: 'Четвртак', slots: slots([['17:00', '18:00', 'Почетница'], ['18:00', '19:00', 'Млађи узрасти']]) },
  { key: 'petak', label: 'Петак', slots: slots([['17:00', '18:00', 'Млађи узрасти'], ['18:15', '19:30', 'Такмичарске']]) },
  { key: 'subota', label: 'Субота', slots: slots([['10:00', '11:30', 'Такмичарске']]) },
  { key: 'nedelja', label: 'Недеља', slots: [] },
]

export function displaySchedule(days: ScheduleDay[]) {
  return days.map((day) => ({
    key: day.key,
    day: day.label,
    slots: day.slots.length
      ? day.slots.map((slot) => ({
          time: `${slot.start}–${slot.end}`,
          group: slot.group,
        }))
      : [{ time: '—', group: 'Слободан дан' }],
  }))
}

export function normalizeSchedule(input: unknown): { days: ScheduleDay[] } | { error: string } {
  if (!input || typeof input !== 'object' || !Array.isArray((input as { days?: unknown }).days)) {
    return { error: 'Распоред није исправан' }
  }

  const rawDays = (input as { days: unknown[] }).days
  if (rawDays.length !== WEEKDAYS.length) {
    return { error: 'Распоред мора да има свих седам дана' }
  }

  const days: ScheduleDay[] = []
  for (let index = 0; index < WEEKDAYS.length; index += 1) {
    const raw = rawDays[index]
    if (!raw || typeof raw !== 'object') return { error: 'Распоред није исправан' }
    const key = String((raw as { key?: unknown }).key || '')
    if (key !== WEEKDAYS[index].key) return { error: 'Дани у распореду нису исправни' }

    const slotsRaw = (raw as { slots?: unknown }).slots
    if (!Array.isArray(slotsRaw)) return { error: 'Термини нису исправни' }
    if (slotsRaw.length > 8) return { error: 'Највише осам термина по дану' }

    const daySlots: ScheduleSlot[] = []
    for (const slot of slotsRaw) {
      if (!slot || typeof slot !== 'object') return { error: 'Термин није исправан' }
      const start = String((slot as { start?: unknown }).start || '').trim()
      const end = String((slot as { end?: unknown }).end || '').trim()
      const group = String((slot as { group?: unknown }).group || '').trim()
      if (!TIME.test(start) || !TIME.test(end)) return { error: 'Време термина није исправно' }
      if (start >= end) return { error: 'Почетак мора бити пре краја термина' }
      if (!group || group.length > 80) return { error: 'Назив групе је обавезан' }
      daySlots.push({ start, end, group })
    }

    days.push({ key, label: WEEKDAYS[index].label, slots: daySlots })
  }

  return { days }
}

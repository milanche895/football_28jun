'use client'

import { useMemo, useState } from 'react'
import { ExpandMore } from '@mui/icons-material'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { areaLabel, cornerAverage, formatDate } from '../lib/format'
import {
  DEVELOPMENT_CORNERS,
  DEVELOPMENT_SKILLS,
  DevelopmentResponse,
  PlayerResponse,
  PROGRESS_AREAS,
  ProgressResponse,
} from '../types'

const GREEN = '#1E9B45'
const NAVY = '#0C2E66'
const TRACK = '#E6EDF4'
const EARLIER = '#C5D0DC'

type CornerScore = {
  key: string
  label: string
  score: number
  skills?: { label: string; score: number }[]
}

export type Assessment = {
  id: string
  date: string
  coachName: string
  comment?: string
  goal?: string
  corners: CornerScore[]
}

type Period = 0 | 3 | 6

function round1(value: number) {
  return Math.round(value * 10) / 10
}

function mean(values: number[]) {
  if (!values.length) return 0
  return round1(values.reduce((sum, value) => sum + value, 0) / values.length)
}

function formatScore(value: number) {
  return value.toLocaleString('sr-RS', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

function countLabel(count: number, one: string, few: string, many: string) {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count} ${one}`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} ${few}`
  return `${count} ${many}`
}

function overallScore(item: Assessment) {
  return mean(item.corners.map((corner) => corner.score))
}

function fromDevelopment(report: DevelopmentResponse): Assessment {
  return {
    id: report.id,
    date: report.date,
    coachName: report.coachName || 'Тренер',
    comment: report.comment,
    goal: report.goal,
    corners: DEVELOPMENT_CORNERS.map((corner) => ({
      key: corner.value,
      label: corner.label,
      score: cornerAverage(report.skills, corner.value),
      skills: DEVELOPMENT_SKILLS.filter((skill) => skill.corner === corner.value).map((skill) => ({
        label: skill.label,
        score: Number(report.skills[skill.value]) || 0,
      })),
    })),
  }
}

function fromProgress(entries: ProgressResponse[]): Assessment[] {
  const groups = new Map<string, ProgressResponse[]>()
  for (const entry of entries) {
    const key = `${entry.date}|${entry.coachName || 'Тренер'}`
    const list = groups.get(key) || []
    list.push(entry)
    groups.set(key, list)
  }

  return [...groups.values()].map((items) => ({
    id: items.map((item) => item.id).join('-'),
    date: items[0].date,
    coachName: items[0].coachName || 'Тренер',
    comment:
      items
        .filter((item) => item.comment)
        .map((item) => `${areaLabel(item.area)}: ${item.comment}`)
        .join('\n') || undefined,
    corners: PROGRESS_AREAS.flatMap((area) => {
      const match = items.find((item) => item.area === area.value)
      if (!match) return []
      return [{ key: area.value, label: area.label, score: match.rating }]
    }),
  }))
}

export function buildAssessments(reports: DevelopmentResponse[], entries: ProgressResponse[]) {
  const source = reports.length ? reports.map(fromDevelopment) : fromProgress(entries)
  return source
    .filter((item) => item.corners.length > 0)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
}

function localDay(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function withinPeriod(date: string, months: Period) {
  if (months === 0) return true
  const cutoff = new Date()
  cutoff.setMonth(cutoff.getMonth() - months)
  return date.slice(0, 10) >= localDay(cutoff)
}

function changePhrase(label: string, earlier: number, current: number) {
  const delta = round1(current - earlier)
  const tone = delta >= 0.3 ? 'напредак' : delta <= -0.3 ? 'пад' : 'без веће промене'
  return `${label} ${formatScore(earlier)} → ${formatScore(current)} (${tone})`
}

function DualBar({ label, current, previous }: { label: string; current: number; previous?: number }) {
  return (
    <Box>
      <Box display="flex" justifyContent="space-between" gap={2} alignItems="baseline">
        <Typography variant="body2">{label}</Typography>
        <Typography variant="body2" fontWeight={800} color={NAVY}>
          {formatScore(current)}
          {previous != null ? (
            <Typography component="span" variant="body2" color="text.secondary" fontWeight={500}>
              {' '}
              / раније {formatScore(previous)}
            </Typography>
          ) : null}
        </Typography>
      </Box>
      <Box sx={{ mt: 0.6, display: 'flex', flexDirection: 'column', gap: 0.45 }}>
        <Box sx={{ height: 8, borderRadius: 99, bgcolor: TRACK }}>
          <Box sx={{ width: `${Math.min(100, (current / 5) * 100)}%`, height: '100%', borderRadius: 99, bgcolor: GREEN }} />
        </Box>
        {previous != null && (
          <Box sx={{ height: 8, borderRadius: 99, bgcolor: TRACK }}>
            <Box sx={{ width: `${Math.min(100, (previous / 5) * 100)}%`, height: '100%', borderRadius: 99, bgcolor: EARLIER }} />
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default function ChildProgress({
  child,
  reports,
  progress,
  onBack,
}: {
  child: PlayerResponse
  reports: DevelopmentResponse[]
  progress: ProgressResponse[]
  onBack: () => void
}) {
  const [months, setMonths] = useState<Period>(0)
  const [coach, setCoach] = useState('')
  const assessments = useMemo(() => buildAssessments(reports, progress), [reports, progress])
  const coaches = useMemo(
    () => [...new Set(assessments.map((item) => item.coachName))],
    [assessments]
  )
  const filtered = assessments.filter(
    (item) => withinPeriod(item.date, months) && (!coach || item.coachName === coach)
  )
  const latest = filtered[0]
  const previous = filtered[1]
  const hasSkills = Boolean(latest?.corners.some((corner) => corner.skills?.length))

  const coachSummaries = useMemo(() => {
    const names = [...new Set(filtered.map((item) => item.coachName))]
    return names.map((name) => {
      const items = filtered.filter((item) => item.coachName === name)
      const newest = items[0]
      const oldest = items[items.length - 1]
      const keys = [...new Set(items.flatMap((item) => item.corners.map((corner) => corner.key)))]
      return {
        name,
        count: items.length,
        newest,
        oldest,
        corners: keys.map((key) => {
          const label = items.flatMap((item) => item.corners).find((corner) => corner.key === key)?.label || key
          const scores = items.flatMap((item) => item.corners.filter((corner) => corner.key === key).map((corner) => corner.score))
          return { key, label, score: mean(scores) }
        }),
      }
    })
  }, [filtered])

  const summary = (() => {
    if (!latest) return ''
    const who = `Последња процена је од ${latest.coachName}, ${formatDate(latest.date)}.`
    if (!previous) return `${who} Ово је прва процена у овом приказу. Поређење се појављује кад постоји и претходна.`
    const shifts = latest.corners.flatMap((corner) => {
      const before = previous.corners.find((item) => item.key === corner.key)
      if (!before) return []
      return [changePhrase(corner.label, before.score, corner.score)]
    })
    if (!shifts.length) return who
    const comparedWith =
      previous.coachName === latest.coachName
        ? 'претходну процену'
        : `претходну процену тренера ${previous.coachName} (${formatDate(previous.date)})`
    return `${who} У односу на ${comparedWith}: ${shifts.join('; ')}.`
  })()

  return (
    <Box>
      <Button onClick={onBack} sx={{ mb: 2, px: 0, textTransform: 'none', fontWeight: 800, color: NAVY }}>
        ← Сва деца
      </Button>
      <Box display="flex" justifyContent="space-between" gap={2} flexWrap="wrap" alignItems="flex-start">
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontSize: { xs: '1.6rem', sm: '2rem' } }}>
            {child.firstName} {child.lastName}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Рођен/а {formatDate(child.dateOfBirth)}
            {child.position ? ` · ${child.position}` : ''}
          </Typography>
        </Box>
        <Chip label={child.isActive ? 'Активан' : 'Неактиван'} color={child.isActive ? 'success' : 'default'} />
      </Box>

      {assessments.length === 0 ? (
        <Paper sx={{ p: 3, mt: 3 }}>
          <Typography>Тренер још није унео процену напретка за ово дете.</Typography>
        </Paper>
      ) : (
        <>
          <Box
            sx={{
              mt: 3,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 2,
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <ToggleButtonGroup
              exclusive
              size="small"
              value={months}
              onChange={(_event, value: Period | null) => {
                if (value !== null) setMonths(value)
              }}
              aria-label="Период"
            >
              <ToggleButton value={3} sx={{ textTransform: 'none' }}>
                3 месеца
              </ToggleButton>
              <ToggleButton value={6} sx={{ textTransform: 'none' }}>
                6 месеци
              </ToggleButton>
              <ToggleButton value={0} sx={{ textTransform: 'none' }}>
                Све
              </ToggleButton>
            </ToggleButtonGroup>
            {coaches.length > 1 && (
              <Box display="flex" gap={1} flexWrap="wrap" alignItems="center">
                <Chip
                  label="Сви тренери"
                  color={coach ? 'default' : 'primary'}
                  variant={coach ? 'outlined' : 'filled'}
                  onClick={() => setCoach('')}
                />
                {coaches.map((name) => (
                  <Chip
                    key={name}
                    label={name}
                    color={coach === name ? 'primary' : 'default'}
                    variant={coach === name ? 'filled' : 'outlined'}
                    onClick={() => setCoach(name)}
                  />
                ))}
              </Box>
            )}
          </Box>

          {!latest ? (
            <Paper sx={{ p: 3, mt: 2 }}>
              <Typography color="text.secondary">Нема процена за изабрани период и тренера.</Typography>
            </Paper>
          ) : (
            <Box display="flex" flexDirection="column" gap={2} sx={{ mt: 2 }}>
              <Paper sx={{ p: { xs: 2, sm: 3 } }}>
                <Typography sx={{ lineHeight: 1.7 }}>{summary}</Typography>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, 1fr)' },
                    gap: 1.5,
                    mt: 2,
                  }}
                >
                  <Paper variant="outlined" sx={{ p: 1.5 }}>
                    <Typography variant="body2" color="text.secondary">
                      Последња оцена
                    </Typography>
                    <Typography variant="h5">{formatScore(overallScore(latest))}</Typography>
                  </Paper>
                  <Paper variant="outlined" sx={{ p: 1.5 }}>
                    <Typography variant="body2" color="text.secondary">
                      У односу на претходну
                    </Typography>
                    <Typography variant="h5" color={previous ? (overallScore(latest) - overallScore(previous) >= 0.3 ? GREEN : overallScore(latest) - overallScore(previous) <= -0.3 ? '#B42318' : NAVY) : NAVY}>
                      {previous
                        ? `${overallScore(latest) - overallScore(previous) > 0 ? '+' : ''}${formatScore(round1(overallScore(latest) - overallScore(previous)))}`
                        : '—'}
                    </Typography>
                  </Paper>
                  <Paper variant="outlined" sx={{ p: 1.5, gridColumn: { xs: '1 / -1', sm: 'auto' } }}>
                    <Typography variant="body2" color="text.secondary">
                      У приказу
                    </Typography>
                    <Typography variant="h5">{countLabel(filtered.length, 'процена', 'процене', 'процена')}</Typography>
                  </Paper>
                </Box>
              </Paper>

              <Paper sx={{ p: { xs: 2, sm: 3 } }}>
                <Typography variant="h6" gutterBottom>
                  {reports.length ? 'Четири угла развоја' : 'Области напретка'}
                </Typography>
                <Box display="flex" gap={2} flexWrap="wrap" sx={{ mb: 2 }}>
                  <Box display="flex" alignItems="center" gap={0.75}>
                    <Box sx={{ width: 18, height: 8, borderRadius: 99, bgcolor: GREEN }} />
                    <Typography variant="body2" color="text.secondary">
                      Последња процена
                    </Typography>
                  </Box>
                  {previous && (
                    <Box display="flex" alignItems="center" gap={0.75}>
                      <Box sx={{ width: 18, height: 8, borderRadius: 99, bgcolor: EARLIER }} />
                      <Typography variant="body2" color="text.secondary">
                        Претходна процена
                      </Typography>
                    </Box>
                  )}
                </Box>
                <Box display="flex" flexDirection="column" gap={1.75}>
                  {latest.corners.map((corner) => {
                    const before = previous?.corners.find((item) => item.key === corner.key)
                    return <DualBar key={corner.key} label={corner.label} current={corner.score} previous={before?.score} />
                  })}
                </Box>
              </Paper>

              {hasSkills && (
                <Box>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    По вештинама
                  </Typography>
                  {latest.corners.map((corner) => (
                    <Accordion
                      key={corner.key}
                      disableGutters
                      elevation={0}
                      sx={{
                        mb: 1,
                        border: '1px solid #E6EDF4',
                        borderRadius: '10px !important',
                        overflow: 'hidden',
                        '&:before': { display: 'none' },
                      }}
                    >
                      <AccordionSummary expandIcon={<ExpandMore />}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" width="100%" pr={1} gap={2}>
                          <Typography fontWeight={700}>{corner.label}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {formatScore(corner.score)}
                          </Typography>
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Box display="flex" flexDirection="column" gap={1.5}>
                          {corner.skills?.map((skill) => {
                            const before = previous?.corners
                              .find((item) => item.key === corner.key)
                              ?.skills?.find((item) => item.label === skill.label)
                            return (
                              <DualBar key={skill.label} label={skill.label} current={skill.score} previous={before?.score} />
                            )
                          })}
                        </Box>
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </Box>
              )}

              <Box>
                <Typography variant="h6" sx={{ mb: 1 }}>
                  Шта је који тренер унео
                </Typography>
                <Box display="flex" flexDirection="column" gap={1.5}>
                  {coachSummaries.map((item) => {
                    const from = overallScore(item.oldest)
                    const to = overallScore(item.newest)
                    return (
                      <Paper key={item.name} sx={{ p: { xs: 2, sm: 2.5 } }}>
                        <Typography fontWeight={800}>{item.name}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: item.count > 1 ? 0.5 : 1.5 }}>
                          {countLabel(item.count, 'процена', 'процене', 'процена')} · последња {formatDate(item.newest.date)}
                          {item.count > 1 ? ` · од најстарије до најновије ${formatScore(from)} → ${formatScore(to)}` : ''}
                        </Typography>
                        {item.count > 1 && (
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                            Траке су просек његових процена у овом приказу.
                          </Typography>
                        )}
                        <Box display="flex" flexDirection="column" gap={1.25}>
                          {item.corners.map((corner) => (
                            <DualBar key={corner.key} label={corner.label} current={corner.score} />
                          ))}
                        </Box>
                        {item.newest.comment && (
                          <Typography variant="body2" sx={{ mt: 1.5, whiteSpace: 'pre-wrap' }}>
                            {item.newest.comment}
                          </Typography>
                        )}
                        {item.newest.goal && (
                          <Typography variant="body2" sx={{ mt: 0.75 }}>
                            <strong>Циљ:</strong> {item.newest.goal}
                          </Typography>
                        )}
                      </Paper>
                    )
                  })}
                </Box>
              </Box>

              <Box>
                <Typography variant="h6" sx={{ mb: 1 }}>
                  Све процене
                </Typography>
                <Box display="flex" flexDirection="column" gap={1.5}>
                  {filtered.map((item) => (
                    <Paper key={item.id} variant="outlined" sx={{ p: 2 }}>
                      <Box display="flex" justifyContent="space-between" gap={1} flexWrap="wrap" alignItems="center">
                        <Typography fontWeight={700}>{item.coachName}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(item.date)} · просек {formatScore(overallScore(item))}
                        </Typography>
                      </Box>
                      <Box display="flex" gap={1} flexWrap="wrap" sx={{ mt: 1 }}>
                        {item.corners.map((corner) => (
                          <Chip key={corner.key} size="small" variant="outlined" label={`${corner.label} ${formatScore(corner.score)}`} />
                        ))}
                      </Box>
                      {item.comment && (
                        <Typography variant="body2" sx={{ mt: 1.25, whiteSpace: 'pre-wrap' }}>
                          {item.comment}
                        </Typography>
                      )}
                      {item.goal && (
                        <Typography variant="body2" sx={{ mt: 0.75 }}>
                          <strong>Циљ:</strong> {item.goal}
                        </Typography>
                      )}
                    </Paper>
                  ))}
                </Box>
              </Box>
            </Box>
          )}
        </>
      )}
    </Box>
  )
}

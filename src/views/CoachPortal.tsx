'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Rating,
  Select,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import ScheduleEditor from '../components/ScheduleEditor'
import { playersApi } from '../api/players'
import { parentApi } from '../api/parent'
import { coachApi } from '../api/coach'
import { useAuth } from '../contexts/AuthContext'
import {
  AGE_GROUPS,
  ATTENDANCE_STATUSES,
  AttendanceStatus,
  DEVELOPMENT_CORNERS,
  DEVELOPMENT_SKILLS,
  PLAYER_POSITIONS,
  PREFERRED_FEET,
  PlayerResponse,
  SQUAD_ROLES,
  SquadRole,
} from '../types'
import {
  ageGroupLabel,
  attendanceLabel,
  attendanceRate,
  cornerAverage,
  footLabel,
  formatDate,
  messageFromError,
  skillLabel,
  squadRoleLabel,
} from '../lib/format'

function today() {
  const date = new Date()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function defaultSkills() {
  return Object.fromEntries(DEVELOPMENT_SKILLS.map((skill) => [skill.value, 3])) as Record<string, number>
}

const CoachPortal = () => {
  const router = useRouter()
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const queryClient = useQueryClient()
  const [tab, setTab] = useState(0)
  const [search, setSearch] = useState('')
  const [groupFilter, setGroupFilter] = useState('')
  const [profilePlayer, setProfilePlayer] = useState<PlayerResponse | null>(null)
  const [profile, setProfile] = useState({ position: '', ageGroup: '', preferredFoot: '', jerseyNumber: '' })
  const [profileError, setProfileError] = useState('')

  const [sessionId, setSessionId] = useState('')
  const [sessionForm, setSessionForm] = useState({ date: today(), title: '', ageGroup: '', notes: '' })
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({})
  const [sessionError, setSessionError] = useState('')

  const [reportForm, setReportForm] = useState({
    playerId: '',
    date: today(),
    comment: '',
    goal: '',
    skills: defaultSkills(),
  })
  const [reportError, setReportError] = useState('')

  const [tournamentId, setTournamentId] = useState('')
  const [tournamentForm, setTournamentForm] = useState({
    name: '',
    date: today(),
    location: '',
    ageGroup: '',
    note: '',
    result: '',
  })
  const [squad, setSquad] = useState<Record<string, SquadRole | ''>>({})
  const [tournamentError, setTournamentError] = useState('')

  const [noticeForm, setNoticeForm] = useState({ title: '', message: '', playerId: '' })
  const [noticeError, setNoticeError] = useState('')

  const [coachForm, setCoachForm] = useState({ fullName: '', email: '', phone: '', password: '' })
  const [coachError, setCoachError] = useState('')
  const [coachSuccess, setCoachSuccess] = useState('')

  const playersQuery = useQuery({ queryKey: ['players'], queryFn: playersApi.getAll })
  const trainingsQuery = useQuery({ queryKey: ['trainings'], queryFn: coachApi.getTrainings })
  const developmentQuery = useQuery({ queryKey: ['development'], queryFn: coachApi.getDevelopment })
  const tournamentsQuery = useQuery({ queryKey: ['tournaments'], queryFn: coachApi.getTournaments })
  const noticesQuery = useQuery({ queryKey: ['notices'], queryFn: parentApi.getNotices })
  const coachesQuery = useQuery({
    queryKey: ['coaches'],
    queryFn: coachApi.getCoaches,
    enabled: isAdmin,
  })

  const players = playersQuery.data || []
  const trainings = trainingsQuery.data || []
  const reports = developmentQuery.data || []
  const tournaments = tournamentsQuery.data || []
  const notices = noticesQuery.data || []
  const coaches = coachesQuery.data || []
  const activePlayers = players.filter((player) => player.isActive)

  const saveProfile = useMutation({
    mutationFn: () =>
      coachApi.updateProfile(profilePlayer!.id, {
        position: profile.position,
        ageGroup: profile.ageGroup,
        preferredFoot: profile.preferredFoot,
        jerseyNumber: profile.jerseyNumber ? Number(profile.jerseyNumber) : null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] })
      setProfilePlayer(null)
      setProfileError('')
    },
    onError: (error: unknown) => setProfileError(messageFromError(error, 'Подаци играча нису сачувани.')),
  })

  const saveTraining = useMutation({
    mutationFn: () => {
      const roster = trainingRoster.map((player) => ({
        playerId: player.id,
        status: attendance[player.id] || 'PRISUTAN',
      }))
      const payload = { ...sessionForm, ageGroup: sessionForm.ageGroup || undefined, attendance: roster }
      return sessionId ? coachApi.updateTraining(sessionId, payload) : coachApi.createTraining(payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainings'] })
      resetTraining()
    },
    onError: (error: unknown) => setSessionError(messageFromError(error, 'Тренинг није сачуван.')),
  })

  const deleteTraining = useMutation({
    mutationFn: coachApi.deleteTraining,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['trainings'] }),
  })

  const saveReport = useMutation({
    mutationFn: () => coachApi.createDevelopment(reportForm),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['development'] })
      setReportForm({ playerId: '', date: today(), comment: '', goal: '', skills: defaultSkills() })
      setReportError('')
    },
    onError: (error: unknown) => setReportError(messageFromError(error, 'Процена није сачувана.')),
  })

  const deleteReport = useMutation({
    mutationFn: coachApi.deleteDevelopment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['development'] }),
  })

  const saveTournament = useMutation({
    mutationFn: () => {
      const selected = Object.entries(squad)
        .filter((entry): entry is [string, SquadRole] => entry[1] === 'STARTER' || entry[1] === 'RESERVE')
        .map(([playerId, role]) => ({ playerId, role }))
      const payload = {
        ...tournamentForm,
        ageGroup: tournamentForm.ageGroup || undefined,
        squad: selected,
      }
      return tournamentId ? coachApi.updateTournament(tournamentId, payload) : coachApi.createTournament(payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] })
      resetTournament()
    },
    onError: (error: unknown) => setTournamentError(messageFromError(error, 'Турнир није сачуван.')),
  })

  const deleteTournament = useMutation({
    mutationFn: coachApi.deleteTournament,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tournaments'] }),
  })

  const createNotice = useMutation({
    mutationFn: () =>
      parentApi.createNotice({
        title: noticeForm.title,
        message: noticeForm.message,
        playerId: noticeForm.playerId || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] })
      setNoticeForm({ title: '', message: '', playerId: '' })
      setNoticeError('')
    },
    onError: (error: unknown) => setNoticeError(messageFromError(error, 'Обавештење није послато.')),
  })

  const deleteNotice = useMutation({
    mutationFn: parentApi.deleteNotice,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notices'] }),
  })

  const createCoach = useMutation({
    mutationFn: coachApi.createCoach,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coaches'] })
      setCoachForm({ fullName: '', email: '', phone: '', password: '' })
      setCoachError('')
      setCoachSuccess('Налог тренера је направљен. Тренер се пријављује тим имејлом и лозинком.')
    },
    onError: (error: unknown) => {
      setCoachSuccess('')
      setCoachError(messageFromError(error, 'Налог тренера није направљен.'))
    },
  })

  const trainingRoster = useMemo(() => {
    return players.filter((player) => {
      if (sessionId && attendance[player.id]) return true
      if (!player.isActive) return false
      if (sessionForm.ageGroup && player.ageGroup !== sessionForm.ageGroup) return false
      return true
    })
  }, [players, sessionId, attendance, sessionForm.ageGroup])

  const tournamentRoster = useMemo(() => {
    return activePlayers.filter((player) => !tournamentForm.ageGroup || player.ageGroup === tournamentForm.ageGroup)
  }, [activePlayers, tournamentForm.ageGroup])

  const visiblePlayers = useMemo(() => {
    const query = search.trim().toLowerCase()
    return players.filter((player) => {
      if (groupFilter && player.ageGroup !== groupFilter) return false
      if (!query) return true
      return `${player.firstName} ${player.lastName}`.toLowerCase().includes(query)
    })
  }, [players, search, groupFilter])

  const resetTraining = () => {
    setSessionId('')
    setSessionForm({ date: today(), title: '', ageGroup: '', notes: '' })
    setAttendance({})
    setSessionError('')
  }

  const resetTournament = () => {
    setTournamentId('')
    setTournamentForm({ name: '', date: today(), location: '', ageGroup: '', note: '', result: '' })
    setSquad({})
    setTournamentError('')
  }

  const openProfile = (player: PlayerResponse) => {
    setProfilePlayer(player)
    setProfileError('')
    setProfile({
      position: player.position && PLAYER_POSITIONS.includes(player.position as (typeof PLAYER_POSITIONS)[number])
        ? player.position
        : '',
      ageGroup: player.ageGroup || '',
      preferredFoot: player.preferredFoot || '',
      jerseyNumber: player.jerseyNumber ? String(player.jerseyNumber) : '',
    })
  }

  const playerAttendance = (playerId: string) =>
    trainings.flatMap((session) => session.attendance.filter((entry) => entry.playerId === playerId))

  if (playersQuery.isLoading || trainingsQuery.isLoading || developmentQuery.isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontSize: { xs: '1.6rem', sm: '2rem' } }}>
        Тренер
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Пратите играче као у фудбалској школи: присуство на тренингу, позицију, узраст и процену по четири угла
        развоја — техника, физичка припрема, тактика и карактер. Одавде бирате састав за турнир и јављате родитељима.
      </Typography>

      <Tabs
        value={tab}
        onChange={(_event, value) => setTab(value)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab label="Играчи" />
        <Tab label="Тренинзи" />
        <Tab label="Напредак" />
        <Tab label="Турнири" />
        <Tab label="Обавештења" />
        <Tab label="Распоред" />
        {isAdmin && <Tab label="Налози" />}
      </Tabs>

      {tab === 0 && (
        <Box>
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Претрага"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Узраст</InputLabel>
                <Select label="Узраст" value={groupFilter} onChange={(event) => setGroupFilter(event.target.value)}>
                  <MenuItem value="">Сви узрасти</MenuItem>
                  {AGE_GROUPS.map((group) => (
                    <MenuItem key={group.value} value={group.value}>
                      {group.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
          {visiblePlayers.length === 0 ? (
            <Typography color="text.secondary">Нема играча за овај приказ.</Typography>
          ) : (
            <Grid container spacing={2}>
              {visiblePlayers.map((player) => {
                const rate = attendanceRate(playerAttendance(player.id))
                const latest = reports.find((report) => report.playerId === player.id)
                return (
                  <Grid item xs={12} md={6} key={player.id}>
                    <Card>
                      <CardContent>
                        <Box display="flex" justifyContent="space-between" gap={1} flexWrap="wrap">
                          <Typography variant="h6">
                            {player.firstName} {player.lastName}
                            {player.jerseyNumber ? ` · ${player.jerseyNumber}` : ''}
                          </Typography>
                          <Chip
                            size="small"
                            label={player.isActive ? 'Активан' : 'Неактиван'}
                            color={player.isActive ? 'success' : 'default'}
                          />
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                          {player.position || 'Позиција није одређена'}
                          {player.ageGroup ? ` · ${ageGroupLabel(player.ageGroup)}` : ''}
                          {player.preferredFoot ? ` · ${footLabel(player.preferredFoot)} нога` : ''}
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 1 }}>
                          Присуство: {rate == null ? 'још нема тренинга' : `${rate}%`}
                        </Typography>
                        {latest && (
                          <Box display="flex" gap={1} flexWrap="wrap" sx={{ mt: 1 }}>
                            {DEVELOPMENT_CORNERS.map((corner) => (
                              <Chip
                                key={corner.value}
                                size="small"
                                variant="outlined"
                                label={`${corner.label} ${cornerAverage(latest.skills, corner.value)}`}
                              />
                            ))}
                          </Box>
                        )}
                        <Button sx={{ mt: 1.5 }} size="small" variant="outlined" onClick={() => openProfile(player)}>
                          Позиција и узраст
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                )
              })}
            </Grid>
          )}
        </Box>
      )}

      {tab === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={5}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {sessionId ? 'Измена тренинга' : 'Нови тренинг'}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Већина деце је присутна. Промените статус само тамо где треба: оправдан, неоправдан или повређен.
                </Typography>
                {sessionError && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {sessionError}
                  </Alert>
                )}
                <Box
                  component="form"
                  display="flex"
                  flexDirection="column"
                  gap={2}
                  onSubmit={(event) => {
                    event.preventDefault()
                    setSessionError('')
                    saveTraining.mutate()
                  }}
                >
                  <TextField
                    label="Датум"
                    type="date"
                    value={sessionForm.date}
                    onChange={(event) => setSessionForm({ ...sessionForm, date: event.target.value })}
                    required
                    InputLabelProps={{ shrink: true }}
                  />
                  <TextField
                    label="Фокус тренинга"
                    placeholder="Додавање и пријем лопте"
                    value={sessionForm.title}
                    onChange={(event) => setSessionForm({ ...sessionForm, title: event.target.value })}
                    required
                  />
                  <FormControl>
                    <InputLabel>Узраст</InputLabel>
                    <Select
                      label="Узраст"
                      value={sessionForm.ageGroup}
                      onChange={(event) => setSessionForm({ ...sessionForm, ageGroup: event.target.value })}
                    >
                      <MenuItem value="">Сви активни</MenuItem>
                      {AGE_GROUPS.map((group) => (
                        <MenuItem key={group.value} value={group.value}>
                          {group.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <TextField
                    label="Белешка"
                    value={sessionForm.notes}
                    onChange={(event) => setSessionForm({ ...sessionForm, notes: event.target.value })}
                    multiline
                    minRows={2}
                  />
                  {trainingRoster.length === 0 ? (
                    <Typography color="text.secondary">Нема играча за овај узраст.</Typography>
                  ) : (
                    trainingRoster.map((player) => (
                      <Box key={player.id} display="flex" justifyContent="space-between" gap={1} alignItems="center">
                        <Typography variant="body2">
                          {player.firstName} {player.lastName}
                        </Typography>
                        <FormControl size="small" sx={{ minWidth: 150 }}>
                          <Select
                            value={attendance[player.id] || 'PRISUTAN'}
                            onChange={(event) =>
                              setAttendance({
                                ...attendance,
                                [player.id]: event.target.value as AttendanceStatus,
                              })
                            }
                          >
                            {ATTENDANCE_STATUSES.map((status) => (
                              <MenuItem key={status.value} value={status.value}>
                                {status.label}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Box>
                    ))
                  )}
                  <Box display="flex" gap={1}>
                    <Button type="submit" variant="contained" disabled={saveTraining.isPending || trainingRoster.length === 0}>
                      Сачувај тренинг
                    </Button>
                    {sessionId && (
                      <Button onClick={resetTraining}>Откажи</Button>
                    )}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={7}>
            {trainings.length === 0 ? (
              <Typography color="text.secondary">Још нема унетих тренинга.</Typography>
            ) : (
              <Box display="flex" flexDirection="column" gap={1.5}>
                {trainings.map((session) => {
                  const present = session.attendance.filter((entry) => entry.status === 'PRISUTAN').length
                  return (
                    <Card key={session.id}>
                      <CardContent>
                        <Typography fontWeight={700}>{session.title}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(session.date)}
                          {session.ageGroup ? ` · ${ageGroupLabel(session.ageGroup)}` : ''}
                          {` · ${present}/${session.attendance.length} присутних`}
                        </Typography>
                        {session.notes && <Typography variant="body2" sx={{ mt: 1 }}>{session.notes}</Typography>}
                        <Box display="flex" gap={0.5} flexWrap="wrap" sx={{ mt: 1 }}>
                          {session.attendance
                            .filter((entry) => entry.status !== 'PRISUTAN')
                            .map((entry) => (
                              <Chip
                                key={entry.playerId}
                                size="small"
                                label={`${entry.playerName || 'Играч'}: ${attendanceLabel(entry.status)}`}
                              />
                            ))}
                        </Box>
                        <Box display="flex" gap={1} sx={{ mt: 1 }}>
                          <Button
                            size="small"
                            onClick={() => {
                              setSessionId(session.id)
                              setSessionForm({
                                date: session.date,
                                title: session.title,
                                ageGroup: session.ageGroup || '',
                                notes: session.notes || '',
                              })
                              setAttendance(
                                Object.fromEntries(
                                  session.attendance.map((entry) => [entry.playerId, entry.status as AttendanceStatus])
                                )
                              )
                              setSessionError('')
                            }}
                          >
                            Измени
                          </Button>
                          <Button
                            size="small"
                            color="error"
                            onClick={() => {
                              if (window.confirm('Обрисати овај тренинг?')) deleteTraining.mutate(session.id)
                            }}
                          >
                            Обриши
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  )
                })}
              </Box>
            )}
          </Grid>
        </Grid>
      )}

      {tab === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={5}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Процена развоја
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Оцене 1–5 по вештинама које школе фудбала прате на крају блока тренинга. На дну упишите циљ до
                  следеће процене.
                </Typography>
                {reportError && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {reportError}
                  </Alert>
                )}
                <Box
                  component="form"
                  display="flex"
                  flexDirection="column"
                  gap={2}
                  onSubmit={(event) => {
                    event.preventDefault()
                    setReportError('')
                    saveReport.mutate()
                  }}
                >
                  <FormControl required>
                    <InputLabel>Играч</InputLabel>
                    <Select
                      label="Играч"
                      value={reportForm.playerId}
                      onChange={(event) => setReportForm({ ...reportForm, playerId: event.target.value })}
                    >
                      {activePlayers.map((player) => (
                        <MenuItem key={player.id} value={player.id}>
                          {player.firstName} {player.lastName}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <TextField
                    label="Датум"
                    type="date"
                    value={reportForm.date}
                    onChange={(event) => setReportForm({ ...reportForm, date: event.target.value })}
                    required
                    InputLabelProps={{ shrink: true }}
                  />
                  {DEVELOPMENT_CORNERS.map((corner) => (
                    <Box key={corner.value}>
                      <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                        {corner.label}
                      </Typography>
                      {DEVELOPMENT_SKILLS.filter((skill) => skill.corner === corner.value).map((skill) => (
                        <Box key={skill.value} display="flex" justifyContent="space-between" alignItems="center" gap={1}>
                          <Typography variant="body2">{skill.label}</Typography>
                          <Rating
                            value={reportForm.skills[skill.value] || 0}
                            onChange={(_event, value) =>
                              setReportForm({
                                ...reportForm,
                                skills: { ...reportForm.skills, [skill.value]: value || 1 },
                              })
                            }
                          />
                        </Box>
                      ))}
                    </Box>
                  ))}
                  <TextField
                    label="Коментар тренера"
                    value={reportForm.comment}
                    onChange={(event) => setReportForm({ ...reportForm, comment: event.target.value })}
                    multiline
                    minRows={2}
                  />
                  <TextField
                    label="Циљ до следеће процене"
                    placeholder="Радити први додир слабијом ногом"
                    value={reportForm.goal}
                    onChange={(event) => setReportForm({ ...reportForm, goal: event.target.value })}
                    multiline
                    minRows={2}
                  />
                  <Button type="submit" variant="contained" disabled={saveReport.isPending || !reportForm.playerId}>
                    Сачувај процену
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={7}>
            {reports.length === 0 ? (
              <Typography color="text.secondary">Још нема процена.</Typography>
            ) : (
              <Box display="flex" flexDirection="column" gap={1.5}>
                {reports.map((report) => (
                  <Card key={report.id}>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" gap={2} flexWrap="wrap">
                        <Box>
                          <Typography fontWeight={700}>{report.playerName || 'Играч'}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {formatDate(report.date)}
                            {report.coachName ? ` · ${report.coachName}` : ''}
                          </Typography>
                        </Box>
                        <Button
                          color="error"
                          size="small"
                          onClick={() => {
                            if (window.confirm('Обрисати ову процену?')) deleteReport.mutate(report.id)
                          }}
                        >
                          Обриши
                        </Button>
                      </Box>
                      <Box display="flex" gap={1} flexWrap="wrap" sx={{ mt: 1 }}>
                        {DEVELOPMENT_CORNERS.map((corner) => (
                          <Chip
                            key={corner.value}
                            size="small"
                            label={`${corner.label} ${cornerAverage(report.skills, corner.value)}`}
                          />
                        ))}
                      </Box>
                      <Box sx={{ mt: 1 }}>
                        {DEVELOPMENT_SKILLS.map((skill) => (
                          <Typography key={skill.value} variant="body2" color="text.secondary">
                            {skillLabel(skill.value)}: {report.skills[skill.value] || '—'}
                          </Typography>
                        ))}
                      </Box>
                      {report.comment && <Typography variant="body2" sx={{ mt: 1 }}>{report.comment}</Typography>}
                      {report.goal && (
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                          <strong>Циљ:</strong> {report.goal}
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Grid>
        </Grid>
      )}

      {tab === 3 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={5}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {tournamentId ? 'Измена састава' : 'Турнир'}
                </Typography>
                {tournamentError && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {tournamentError}
                  </Alert>
                )}
                <Box
                  component="form"
                  display="flex"
                  flexDirection="column"
                  gap={2}
                  onSubmit={(event) => {
                    event.preventDefault()
                    setTournamentError('')
                    saveTournament.mutate()
                  }}
                >
                  <TextField
                    label="Назив"
                    value={tournamentForm.name}
                    onChange={(event) => setTournamentForm({ ...tournamentForm, name: event.target.value })}
                    required
                  />
                  <TextField
                    label="Датум"
                    type="date"
                    value={tournamentForm.date}
                    onChange={(event) => setTournamentForm({ ...tournamentForm, date: event.target.value })}
                    required
                    InputLabelProps={{ shrink: true }}
                  />
                  <TextField
                    label="Место"
                    value={tournamentForm.location}
                    onChange={(event) => setTournamentForm({ ...tournamentForm, location: event.target.value })}
                  />
                  <TextField
                    label="Резултат"
                    placeholder="3:1"
                    value={tournamentForm.result}
                    onChange={(event) => setTournamentForm({ ...tournamentForm, result: event.target.value })}
                  />
                  <FormControl>
                    <InputLabel>Узраст</InputLabel>
                    <Select
                      label="Узраст"
                      value={tournamentForm.ageGroup}
                      onChange={(event) => setTournamentForm({ ...tournamentForm, ageGroup: event.target.value })}
                    >
                      <MenuItem value="">Сви активни</MenuItem>
                      {AGE_GROUPS.map((group) => (
                        <MenuItem key={group.value} value={group.value}>
                          {group.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <TextField
                    label="Белешка"
                    value={tournamentForm.note}
                    onChange={(event) => setTournamentForm({ ...tournamentForm, note: event.target.value })}
                    multiline
                    minRows={2}
                  />
                  {tournamentRoster.map((player) => (
                    <Box key={player.id} display="flex" justifyContent="space-between" gap={1} alignItems="center">
                      <Typography variant="body2">
                        {player.firstName} {player.lastName}
                        {player.position ? ` · ${player.position}` : ''}
                      </Typography>
                      <FormControl size="small" sx={{ minWidth: 170 }}>
                        <Select
                          value={squad[player.id] || ''}
                          displayEmpty
                          onChange={(event) =>
                            setSquad({ ...squad, [player.id]: event.target.value as SquadRole | '' })
                          }
                        >
                          <MenuItem value="">Није позван</MenuItem>
                          {SQUAD_ROLES.map((role) => (
                            <MenuItem key={role.value} value={role.value}>
                              {role.label}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Box>
                  ))}
                  <Box display="flex" gap={1}>
                    <Button type="submit" variant="contained" disabled={saveTournament.isPending}>
                      Сачувај састав
                    </Button>
                    {tournamentId && <Button onClick={resetTournament}>Откажи</Button>}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={7}>
            {tournaments.length === 0 ? (
              <Typography color="text.secondary">Још нема турнира.</Typography>
            ) : (
              <Box display="flex" flexDirection="column" gap={1.5}>
                {tournaments.map((tournament) => (
                  <Card key={tournament.id}>
                    <CardContent>
                      <Typography fontWeight={700}>
                        {tournament.name}
                        {tournament.result ? ` · ${tournament.result}` : ''}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(tournament.date)}
                        {tournament.location ? ` · ${tournament.location}` : ''}
                        {tournament.ageGroup ? ` · ${ageGroupLabel(tournament.ageGroup)}` : ''}
                      </Typography>
                      {tournament.note && <Typography variant="body2" sx={{ mt: 1 }}>{tournament.note}</Typography>}
                      <Box display="flex" gap={0.5} flexWrap="wrap" sx={{ mt: 1 }}>
                        {tournament.squad.map((entry) => (
                          <Chip
                            key={entry.playerId}
                            size="small"
                            color={entry.role === 'STARTER' ? 'primary' : 'default'}
                            label={`${entry.playerName || 'Играч'} · ${squadRoleLabel(entry.role)}`}
                          />
                        ))}
                      </Box>
                      <Box display="flex" gap={1} sx={{ mt: 1 }}>
                        <Button
                          size="small"
                          onClick={() => {
                            setTournamentId(tournament.id)
                            setTournamentForm({
                              name: tournament.name,
                              date: tournament.date,
                              location: tournament.location || '',
                              ageGroup: tournament.ageGroup || '',
                              note: tournament.note || '',
                              result: tournament.result || '',
                            })
                            setSquad(
                              Object.fromEntries(tournament.squad.map((entry) => [entry.playerId, entry.role as SquadRole]))
                            )
                            setTournamentError('')
                          }}
                        >
                          Измени
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          onClick={() => {
                            if (window.confirm('Обрисати овај турнир?')) deleteTournament.mutate(tournament.id)
                          }}
                        >
                          Обриши
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Grid>
        </Grid>
      )}

      {tab === 4 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={5}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Обавештење родитељима
                </Typography>
                {noticeError && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {noticeError}
                  </Alert>
                )}
                <Box
                  component="form"
                  display="flex"
                  flexDirection="column"
                  gap={2}
                  onSubmit={(event) => {
                    event.preventDefault()
                    setNoticeError('')
                    createNotice.mutate()
                  }}
                >
                  <TextField
                    label="Наслов"
                    value={noticeForm.title}
                    onChange={(event) => setNoticeForm({ ...noticeForm, title: event.target.value })}
                    required
                  />
                  <TextField
                    label="Порука"
                    value={noticeForm.message}
                    onChange={(event) => setNoticeForm({ ...noticeForm, message: event.target.value })}
                    required
                    multiline
                    minRows={4}
                  />
                  <FormControl>
                    <InputLabel>Прималац</InputLabel>
                    <Select
                      label="Прималац"
                      value={noticeForm.playerId}
                      onChange={(event) => setNoticeForm({ ...noticeForm, playerId: event.target.value })}
                    >
                      <MenuItem value="">Сви родитељи</MenuItem>
                      {players.map((player) => (
                        <MenuItem key={player.id} value={player.id}>
                          Родитељ: {player.firstName} {player.lastName}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Button type="submit" variant="contained" disabled={createNotice.isPending}>
                    Пошаљи
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={7}>
            {notices.length === 0 ? (
              <Typography color="text.secondary">Нема обавештења.</Typography>
            ) : (
              <Box display="flex" flexDirection="column" gap={1.5}>
                {notices.map((notice) => (
                  <Card key={notice.id}>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" gap={2}>
                        <Box>
                          <Typography fontWeight={700}>{notice.title}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {notice.playerName || 'Сви родитељи'} · {formatDate(notice.createdAt)}
                          </Typography>
                          <Typography sx={{ mt: 1, whiteSpace: 'pre-wrap' }}>{notice.message}</Typography>
                        </Box>
                        <Button color="error" size="small" onClick={() => deleteNotice.mutate(notice.id)}>
                          Обриши
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Grid>
        </Grid>
      )}

      {tab === 5 && <ScheduleEditor />}

      {tab === 6 && isAdmin && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={5}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Нови тренер
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Тренер види све играче школе и води тренинге, напредак и састав. За директоре, секретаре и остале
                  људе из клуба отворите структуру школе.
                </Typography>
                <Button sx={{ mb: 2 }} onClick={() => router.push('/struktura')}>
                  Структура школе
                </Button>
                {coachError && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {coachError}
                  </Alert>
                )}
                {coachSuccess && (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    {coachSuccess}
                  </Alert>
                )}
                <Box
                  component="form"
                  display="flex"
                  flexDirection="column"
                  gap={2}
                  onSubmit={(event) => {
                    event.preventDefault()
                    setCoachError('')
                    setCoachSuccess('')
                    createCoach.mutate(coachForm)
                  }}
                >
                  <TextField
                    label="Име и презиме"
                    value={coachForm.fullName}
                    onChange={(event) => setCoachForm({ ...coachForm, fullName: event.target.value })}
                    required
                  />
                  <TextField
                    label="Имејл"
                    type="email"
                    value={coachForm.email}
                    onChange={(event) => setCoachForm({ ...coachForm, email: event.target.value })}
                    required
                  />
                  <TextField
                    label="Телефон"
                    value={coachForm.phone}
                    onChange={(event) => setCoachForm({ ...coachForm, phone: event.target.value })}
                  />
                  <TextField
                    label="Лозинка"
                    type="password"
                    value={coachForm.password}
                    onChange={(event) => setCoachForm({ ...coachForm, password: event.target.value })}
                    required
                  />
                  <Button type="submit" variant="contained" disabled={createCoach.isPending}>
                    Направи налог
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={7}>
            {coaches.length === 0 ? (
              <Typography color="text.secondary">Још нема тренерских налога.</Typography>
            ) : (
              <Box display="flex" flexDirection="column" gap={1.5}>
                {coaches.map((coach) => (
                  <Card key={coach.id}>
                    <CardContent>
                      <Typography fontWeight={700}>{coach.fullName}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {coach.email}
                        {coach.phone ? ` · ${coach.phone}` : ''}
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Grid>
        </Grid>
      )}

      <Dialog open={Boolean(profilePlayer)} onClose={() => setProfilePlayer(null)} fullWidth maxWidth="xs">
        <DialogTitle>
          {profilePlayer ? `${profilePlayer.firstName} ${profilePlayer.lastName}` : 'Играч'}
        </DialogTitle>
        <DialogContent>
          {profileError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {profileError}
            </Alert>
          )}
          <Box display="flex" flexDirection="column" gap={2} sx={{ mt: 1 }}>
            <FormControl>
              <InputLabel>Позиција</InputLabel>
              <Select
                label="Позиција"
                value={profile.position}
                onChange={(event) => setProfile({ ...profile, position: event.target.value })}
              >
                <MenuItem value="">Није одређена</MenuItem>
                {PLAYER_POSITIONS.map((position) => (
                  <MenuItem key={position} value={position}>
                    {position}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl>
              <InputLabel>Узраст</InputLabel>
              <Select
                label="Узраст"
                value={profile.ageGroup}
                onChange={(event) => setProfile({ ...profile, ageGroup: event.target.value })}
              >
                <MenuItem value="">Није одређен</MenuItem>
                {AGE_GROUPS.map((group) => (
                  <MenuItem key={group.value} value={group.value}>
                    {group.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl>
              <InputLabel>Јача нога</InputLabel>
              <Select
                label="Јача нога"
                value={profile.preferredFoot}
                onChange={(event) => setProfile({ ...profile, preferredFoot: event.target.value })}
              >
                <MenuItem value="">Није унето</MenuItem>
                {PREFERRED_FEET.map((foot) => (
                  <MenuItem key={foot.value} value={foot.value}>
                    {foot.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Број дреса"
              type="number"
              value={profile.jerseyNumber}
              onChange={(event) => setProfile({ ...profile, jerseyNumber: event.target.value })}
              inputProps={{ min: 1, max: 99 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProfilePlayer(null)}>Откажи</Button>
          <Button variant="contained" onClick={() => saveProfile.mutate()} disabled={saveProfile.isPending}>
            Сачувај
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default CoachPortal

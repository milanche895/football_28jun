'use client'

import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Paper,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import { parentApi } from '../api/parent'
import { feesApi } from '../api/fees'
import ChildProgress, { buildAssessments } from '../components/ChildProgress'
import InstallAppCard from '../components/InstallAppCard'
import { MembershipRequestCreate } from '../types'
import {
  formatAmount,
  formatDate,
  formatMonth,
  messageFromError,
  requestStatusLabel,
} from '../lib/format'

const emptyRequest: MembershipRequestCreate = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  phone: '',
  notes: '',
}

const ParentPortal = () => {
  const queryClient = useQueryClient()
  const [tab, setTab] = useState(0)
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null)
  const [form, setForm] = useState<MembershipRequestCreate>(emptyRequest)
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')

  // Додир на обавештење отвара одговарајућу картицу.
  useEffect(() => {
    const target = new URLSearchParams(window.location.search).get('tab')
    if (target === 'clanarine') setTab(2)
    if (target === 'obavestenja') setTab(3)
  }, [])

  const childrenQuery = useQuery({
    queryKey: ['parent-children'],
    queryFn: parentApi.getChildren,
  })
  const requestsQuery = useQuery({
    queryKey: ['membership-requests'],
    queryFn: parentApi.getRequests,
  })
  const progressQuery = useQuery({
    queryKey: ['progress'],
    queryFn: parentApi.getProgress,
  })
  const developmentQuery = useQuery({
    queryKey: ['development'],
    queryFn: parentApi.getDevelopment,
  })
  const feesQuery = useQuery({
    queryKey: ['parent-fees'],
    queryFn: () => feesApi.getAll(),
  })
  const noticesQuery = useQuery({
    queryKey: ['notices'],
    queryFn: parentApi.getNotices,
  })

  const createRequest = useMutation({
    mutationFn: parentApi.createRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['membership-requests'] })
      setForm(emptyRequest)
      setFormError('')
      setFormSuccess('Захтев је послат. Школа ће га прегледати.')
    },
    onError: (error: unknown) => {
      setFormSuccess('')
      setFormError(messageFromError(error, 'Захтев није послат. Покушајте поново.'))
    },
  })

  const cancelRequest = useMutation({
    mutationFn: parentApi.cancelRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['membership-requests'] }),
  })

  const children = childrenQuery.data || []
  const requests = requestsQuery.data || []
  const progress = progressQuery.data || []
  const reports = developmentQuery.data || []
  const fees = feesQuery.data || []
  const notices = noticesQuery.data || []
  const unpaid = fees.filter((fee) => !fee.isPaid)
  const paid = fees.filter((fee) => fee.isPaid)
  const pendingCount = requests.filter((item) => item.status === 'PENDING').length
  const selectedChild = children.find((child) => child.id === selectedChildId) || null
  const loading =
    childrenQuery.isLoading ||
    requestsQuery.isLoading ||
    progressQuery.isLoading ||
    developmentQuery.isLoading ||
    feesQuery.isLoading ||
    noticesQuery.isLoading

  const submitRequest = (event: React.FormEvent) => {
    event.preventDefault()
    setFormError('')
    setFormSuccess('')
    createRequest.mutate(form)
  }

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      {!(tab === 0 && selectedChild) && (
        <>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontSize: { xs: '1.6rem', sm: '2rem' } }}>
            Портал за родитеље
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Овде шаљете захтев за чланство, пратите напредак деце, чланарине и обавештења тренера.
          </Typography>

          <InstallAppCard notifications />

          <Tabs
            value={tab}
            onChange={(_event, value) => setTab(value)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab label="Моја деца" />
            <Tab label={pendingCount ? `Захтев (${pendingCount})` : 'Захтев за чланство'} />
            <Tab label="Чланарине" />
            <Tab label={notices.length ? `Обавештења (${notices.length})` : 'Обавештења'} />
          </Tabs>
        </>
      )}

      {tab === 0 && selectedChild && (
        <ChildProgress
          child={selectedChild}
          reports={reports.filter((report) => report.playerId === selectedChild.id)}
          progress={progress.filter((entry) => entry.playerId === selectedChild.id)}
          onBack={() => setSelectedChildId(null)}
        />
      )}

      {tab === 0 && !selectedChild && (
        <Box display="flex" flexDirection="column" gap={2}>
          {pendingCount > 0 && (
            <Alert severity="info">
              Имате {pendingCount === 1 ? 'захтев' : `${pendingCount} захтева`} на чекању. Када школа одобри
              чланство, дете се појављује овде.
            </Alert>
          )}
          {children.length === 0 ? (
            <Paper sx={{ p: 3 }}>
              <Typography>
                Још немате повезану децу. Пошаљите захтев за чланство, или сачекајте да школа повеже постојећег
                играча са вашим налогом.
              </Typography>
              <Button sx={{ mt: 2 }} variant="contained" onClick={() => setTab(1)}>
                Пошаљи захтев
              </Button>
            </Paper>
          ) : (
            children.map((child) => {
              const latest = buildAssessments(
                reports.filter((report) => report.playerId === child.id),
                progress.filter((entry) => entry.playerId === child.id)
              )[0]
              const openChild = () => {
                setSelectedChildId(child.id)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }
              return (
                <Card
                  key={child.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Анализа напретка: ${child.firstName} ${child.lastName}`}
                  onClick={openChild}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      openChild()
                    }
                  }}
                  sx={{
                    cursor: 'pointer',
                    '&:hover': { boxShadow: 4 },
                    '&:focus-visible': { outline: '2px solid #0C2E66', outlineOffset: 2 },
                  }}
                >
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" gap={2} flexWrap="wrap">
                      <Box>
                        <Typography variant="h6">
                          {child.firstName} {child.lastName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Рођен/а {formatDate(child.dateOfBirth)}
                          {child.position ? ` · ${child.position}` : ''}
                        </Typography>
                      </Box>
                      <Chip label={child.isActive ? 'Активан' : 'Неактиван'} color={child.isActive ? 'success' : 'default'} />
                    </Box>
                    {latest ? (
                      <Box
                        sx={{
                          mt: 2,
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                          gap: 1.5,
                        }}
                      >
                        {latest.corners.map((corner) => (
                          <Box key={corner.key}>
                            <Typography variant="caption" color="text.secondary">
                              {corner.label}
                            </Typography>
                            <Box sx={{ mt: 0.4, height: 6, borderRadius: 99, bgcolor: '#E6EDF4' }}>
                              <Box
                                sx={{
                                  width: `${Math.min(100, (corner.score / 5) * 100)}%`,
                                  height: '100%',
                                  borderRadius: 99,
                                  bgcolor: '#1E9B45',
                                }}
                              />
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    ) : (
                      <Typography color="text.secondary" sx={{ mt: 1.5 }}>
                        Тренер још није унео процену.
                      </Typography>
                    )}
                    {latest && (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1.25 }}>
                        {formatDate(latest.date)} · {latest.coachName}
                      </Typography>
                    )}
                    <Typography sx={{ mt: 1.5, fontWeight: 800, color: '#0C2E66' }}>Погледај анализу</Typography>
                  </CardContent>
                </Card>
              )
            })
          )}
        </Box>
      )}

      {tab === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={5}>
            <Paper sx={{ p: { xs: 2, sm: 3 } }}>
              <Typography variant="h6" gutterBottom>
                Ново дете
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                За свако дете пошаљите посебан захтев. Школа га одобрава пре него што чланство постане активно.
              </Typography>
              {formError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {formError}
                </Alert>
              )}
              {formSuccess && (
                <Alert severity="success" sx={{ mb: 2 }}>
                  {formSuccess}
                </Alert>
              )}
              <Box component="form" onSubmit={submitRequest} display="flex" flexDirection="column" gap={2}>
                <TextField
                  label="Име детета"
                  value={form.firstName}
                  onChange={(event) => setForm({ ...form, firstName: event.target.value })}
                  required
                />
                <TextField
                  label="Презиме"
                  value={form.lastName}
                  onChange={(event) => setForm({ ...form, lastName: event.target.value })}
                  required
                />
                <TextField
                  label="Датум рођења"
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(event) => setForm({ ...form, dateOfBirth: event.target.value })}
                  required
                  InputLabelProps={{ shrink: true }}
                />
                <TextField
                  label="Телефон"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                />
                <TextField
                  label="Напомена"
                  value={form.notes}
                  onChange={(event) => setForm({ ...form, notes: event.target.value })}
                  multiline
                  minRows={3}
                />
                <Button type="submit" variant="contained" disabled={createRequest.isPending}>
                  {createRequest.isPending ? 'Слање...' : 'Пошаљи захтев'}
                </Button>
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} md={7}>
            <Typography variant="h6" gutterBottom>
              Ваши захтеви
            </Typography>
            {requests.length === 0 ? (
              <Typography color="text.secondary">Још нема послатих захтева.</Typography>
            ) : (
              <Box display="flex" flexDirection="column" gap={2}>
                {requests.map((item) => (
                  <Card key={item.id}>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" gap={2} flexWrap="wrap">
                        <Typography fontWeight={700}>
                          {item.firstName} {item.lastName}
                        </Typography>
                        <Chip
                          size="small"
                          label={requestStatusLabel(item.status)}
                          color={item.status === 'APPROVED' ? 'success' : item.status === 'REJECTED' ? 'error' : 'warning'}
                        />
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {formatDate(item.dateOfBirth)}
                        {item.position ? ` · ${item.position}` : ''}
                        {' · послато '}
                        {formatDate(item.createdAt)}
                      </Typography>
                      {item.notes && (
                        <Typography variant="body2" sx={{ mt: 1 }}>
                          {item.notes}
                        </Typography>
                      )}
                      {item.reviewNote && (
                        <Alert severity={item.status === 'REJECTED' ? 'warning' : 'success'} sx={{ mt: 2 }}>
                          {item.reviewNote}
                        </Alert>
                      )}
                      {item.status === 'PENDING' && (
                        <Button
                          color="error"
                          size="small"
                          sx={{ mt: 1 }}
                          onClick={() => cancelRequest.mutate(item.id)}
                          disabled={cancelRequest.isPending}
                        >
                          Откажи захтев
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Grid>
        </Grid>
      )}

      {tab === 2 && (
        <Box>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6}>
              <Paper sx={{ p: 2, borderTop: '4px solid #DC143C' }}>
                <Typography color="text.secondary">Неплаћено</Typography>
                <Typography variant="h5">{formatAmount(unpaid.reduce((sum, fee) => sum + fee.amount, 0))}</Typography>
                <Typography variant="body2">{unpaid.length} чланарина</Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Paper sx={{ p: 2, borderTop: '4px solid #2e7d32' }}>
                <Typography color="text.secondary">Плаћено</Typography>
                <Typography variant="h5">{formatAmount(paid.reduce((sum, fee) => sum + fee.amount, 0))}</Typography>
                <Typography variant="body2">{paid.length} чланарина</Typography>
              </Paper>
            </Grid>
          </Grid>
          {fees.length === 0 ? (
            <Typography color="text.secondary">Нема евидентираних чланарина за вашу децу.</Typography>
          ) : (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Неплаћене
                </Typography>
                {unpaid.length === 0 ? (
                  <Typography color="text.secondary">Све евидентиране чланарине су плаћене.</Typography>
                ) : (
                  unpaid.map((fee) => <FeeCard key={fee.id} fee={fee} />)
                )}
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Плаћене
                </Typography>
                {paid.length === 0 ? (
                  <Typography color="text.secondary">Још нема плаћених чланарина.</Typography>
                ) : (
                  paid.map((fee) => <FeeCard key={fee.id} fee={fee} />)
                )}
              </Grid>
            </Grid>
          )}
        </Box>
      )}

      {tab === 3 && (
        <Box display="flex" flexDirection="column" gap={2}>
          {notices.length === 0 ? (
            <Typography color="text.secondary">Тренер још није послао обавештења.</Typography>
          ) : (
            notices.map((notice) => (
              <Card key={notice.id}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" gap={2} flexWrap="wrap" alignItems="center">
                    <Typography variant="h6">{notice.title}</Typography>
                    <Chip size="small" label={notice.playerName || 'За све родитеље'} />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {formatDate(notice.createdAt)}
                    {notice.authorName ? ` · ${notice.authorName}` : ''}
                  </Typography>
                  <Typography sx={{ mt: 1.5, whiteSpace: 'pre-wrap' }}>{notice.message}</Typography>
                </CardContent>
              </Card>
            ))
          )}
        </Box>
      )}
    </Box>
  )
}

function FeeCard({ fee }: { fee: { id: string; playerName?: string; month: string; amount: number; isPaid: boolean; paidAt?: string; note?: string } }) {
  return (
    <Card sx={{ mb: 1.5 }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" gap={2}>
          <Box>
            <Typography fontWeight={700}>{fee.playerName || 'Дете'}</Typography>
            <Typography variant="body2" color="text.secondary">
              {formatMonth(fee.month)}
            </Typography>
          </Box>
          <Box textAlign="right">
            <Typography fontWeight={700}>{formatAmount(fee.amount)}</Typography>
            <Chip size="small" label={fee.isPaid ? 'Плаћено' : 'Неплаћено'} color={fee.isPaid ? 'success' : 'error'} />
          </Box>
        </Box>
        {fee.paidAt && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Уплаћено {formatDate(fee.paidAt)}
          </Typography>
        )}
        {fee.note && (
          <Typography variant="body2" sx={{ mt: 1 }}>
            {fee.note}
          </Typography>
        )}
      </CardContent>
    </Card>
  )
}

export default ParentPortal

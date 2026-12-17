'use client'

import { useState } from 'react'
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
  Grid,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import FilterBar from '../components/FilterBar'
import SearchSelect from '../components/SearchSelect'
import { matchesSearch } from '../lib/search'
import { parentApi } from '../api/parent'
import { playersApi } from '../api/players'
import { formatDate, messageFromError, requestStatusLabel } from '../lib/format'

const ParentAdmin = () => {
  const queryClient = useQueryClient()
  const [tab, setTab] = useState(0)
  const [parentSearch, setParentSearch] = useState('')
  const [childFilter, setChildFilter] = useState('')
  const [requestSearch, setRequestSearch] = useState('')
  const [requestStatus, setRequestStatus] = useState('')
  const [noticeSearch, setNoticeSearch] = useState('')
  const [rejectId, setRejectId] = useState<string | null>(null)
  const [reviewNote, setReviewNote] = useState('')
  const [actionError, setActionError] = useState('')

  const [noticeForm, setNoticeForm] = useState({ title: '', message: '', parentUserId: '' })
  const [linkForm, setLinkForm] = useState({ playerId: '', parentEmail: '' })
  const [formMessage, setFormMessage] = useState('')
  const [formError, setFormError] = useState('')

  const parentsQuery = useQuery({ queryKey: ['parents'], queryFn: parentApi.getParents })
  const requestsQuery = useQuery({ queryKey: ['membership-requests'], queryFn: parentApi.getRequests })
  const playersQuery = useQuery({ queryKey: ['players'], queryFn: playersApi.getAll })
  const noticesQuery = useQuery({ queryKey: ['notices'], queryFn: parentApi.getNotices })

  const reviewRequest = useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: 'APPROVED' | 'REJECTED'; note?: string }) =>
      parentApi.reviewRequest(id, { status, reviewNote: note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['membership-requests'] })
      queryClient.invalidateQueries({ queryKey: ['players'] })
      queryClient.invalidateQueries({ queryKey: ['parents'] })
      setRejectId(null)
      setReviewNote('')
      setActionError('')
    },
    onError: (error: unknown) => setActionError(messageFromError(error, 'Захтев није обрађен.')),
  })

  const createNotice = useMutation({
    mutationFn: parentApi.createNotice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] })
      setNoticeForm({ title: '', message: '', parentUserId: '' })
      setFormError('')
      setFormMessage('Обавештење је послато родитељима.')
    },
    onError: (error: unknown) => {
      setFormMessage('')
      setFormError(messageFromError(error, 'Обавештење није послато.'))
    },
  })

  const deleteNotice = useMutation({
    mutationFn: parentApi.deleteNotice,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notices'] }),
  })

  const linkPlayer = useMutation({
    mutationFn: () => parentApi.linkPlayer(linkForm.playerId, linkForm.parentEmail),
    onSuccess: (player) => {
      queryClient.invalidateQueries({ queryKey: ['players'] })
      queryClient.invalidateQueries({ queryKey: ['parents'] })
      setLinkForm({ playerId: '', parentEmail: '' })
      setFormError('')
      setFormMessage(`${player.firstName} ${player.lastName} је повезан са родитељем.`)
    },
    onError: (error: unknown) => {
      setFormMessage('')
      setFormError(messageFromError(error, 'Играч није повезан.'))
    },
  })

  const parents = parentsQuery.data || []
  const requests = requestsQuery.data || []
  const players = playersQuery.data || []
  const notices = noticesQuery.data || []
  const pending = requests.filter((item) => item.status === 'PENDING')

  const visibleParents = parents.filter(
    (parent) =>
      (!childFilter || (childFilter === 'with') === parent.children.length > 0) &&
      matchesSearch(
        parentSearch,
        parent.fullName,
        parent.email,
        parent.phone,
        ...parent.children.map((child) => `${child.firstName} ${child.lastName}`)
      )
  )
  const visibleRequests = requests.filter(
    (item) =>
      (!requestStatus || item.status === requestStatus) &&
      matchesSearch(requestSearch, item.firstName, item.lastName, item.parentName, item.parentEmail, item.parentPhone)
  )
  const visibleNotices = notices.filter((notice) =>
    matchesSearch(noticeSearch, notice.title, notice.message, notice.parentName, notice.playerName)
  )

  if (parentsQuery.isLoading || requestsQuery.isLoading || playersQuery.isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontSize: { xs: '1.6rem', sm: '2rem' } }}>
        Родитељи
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Овде су сви родитељски налози. Уз сваког родитеља стоји његова деца, ако је повезана.
      </Typography>

      <Tabs
        value={tab}
        onChange={(_event, value) => {
          setTab(value)
          setFormMessage('')
          setFormError('')
        }}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab label={parents.length ? `Родитељи (${parents.length})` : 'Родитељи'} />
        <Tab label={pending.length ? `Захтеви (${pending.length})` : 'Захтеви'} />
        <Tab label="Обавештења" />
        <Tab label="Повезивање" />
      </Tabs>

      {actionError && tab === 1 && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {actionError}
        </Alert>
      )}
      {formError && tab > 1 && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {formError}
        </Alert>
      )}
      {formMessage && tab > 1 && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {formMessage}
        </Alert>
      )}

      {tab === 0 && (
        <Box display="flex" flexDirection="column" gap={2}>
          {parents.length > 0 && (
            <FilterBar
              search={parentSearch}
              onSearch={setParentSearch}
              placeholder="Родитељ, имејл, телефон, дете"
              shown={visibleParents.length}
              total={parents.length}
              filters={[
                {
                  label: 'Деца',
                  value: childFilter,
                  onChange: setChildFilter,
                  options: [
                    { value: 'with', label: 'Са повезаном децом' },
                    { value: 'without', label: 'Без повезане деце' },
                  ],
                },
              ]}
            />
          )}
          {visibleParents.length === 0 ? (
            <Typography color="text.secondary">
              {parents.length ? 'Нема родитеља за овај приказ.' : 'Нема регистрованих родитеља.'}
            </Typography>
          ) : (
            visibleParents.map((parent) => (
              <Card key={parent.id}>
                <CardContent>
                  <Typography variant="h6">{parent.fullName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {parent.email}
                    {parent.phone ? ` · ${parent.phone}` : ''}
                  </Typography>
                  <Box display="flex" gap={1} flexWrap="wrap" sx={{ mt: 1.5 }}>
                    {parent.children.length === 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        Нема повезане деце.
                      </Typography>
                    ) : (
                      parent.children.map((child) => (
                        <Chip key={child.id} size="small" label={`${child.firstName} ${child.lastName}`} />
                      ))
                    )}
                  </Box>
                </CardContent>
              </Card>
            ))
          )}
        </Box>
      )}

      {tab === 1 && (
        <Box display="flex" flexDirection="column" gap={2}>
          {requests.length > 0 && (
            <FilterBar
              search={requestSearch}
              onSearch={setRequestSearch}
              placeholder="Дете, родитељ, имејл, телефон"
              shown={visibleRequests.length}
              total={requests.length}
              filters={[
                {
                  label: 'Статус',
                  value: requestStatus,
                  onChange: setRequestStatus,
                  options: ['PENDING', 'APPROVED', 'REJECTED'].map((value) => ({
                    value,
                    label: requestStatusLabel(value),
                  })),
                },
              ]}
            />
          )}
          {visibleRequests.length === 0 ? (
            <Typography color="text.secondary">
              {requests.length ? 'Нема захтева за овај приказ.' : 'Нема захтева за чланство.'}
            </Typography>
          ) : (
            visibleRequests.map((item) => (
              <Card key={item.id}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" gap={2} flexWrap="wrap">
                    <Box>
                      <Typography variant="h6">
                        {item.firstName} {item.lastName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Родитељ: {item.parentName} · {item.parentEmail}
                        {item.parentPhone ? ` · ${item.parentPhone}` : ''}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Рођен/а {formatDate(item.dateOfBirth)}
                        {item.position ? ` · ${item.position}` : ''}
                        {item.phone ? ` · ${item.phone}` : ''}
                      </Typography>
                    </Box>
                    <Chip
                      label={requestStatusLabel(item.status)}
                      color={item.status === 'APPROVED' ? 'success' : item.status === 'REJECTED' ? 'error' : 'warning'}
                    />
                  </Box>
                  {item.notes && (
                    <Typography sx={{ mt: 1 }}>{item.notes}</Typography>
                  )}
                  {item.reviewNote && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      Напомена школе: {item.reviewNote}
                    </Typography>
                  )}
                  {item.status === 'PENDING' && (
                    <Box display="flex" gap={1} sx={{ mt: 2 }}>
                      <Button
                        variant="contained"
                        onClick={() => reviewRequest.mutate({ id: item.id, status: 'APPROVED' })}
                        disabled={reviewRequest.isPending}
                      >
                        Одобри
                      </Button>
                      <Button color="error" variant="outlined" onClick={() => setRejectId(item.id)}>
                        Одбиј
                      </Button>
                    </Box>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </Box>
      )}

      {tab === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={5}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Ново обавештење
                </Typography>
                <Box
                  component="form"
                  display="flex"
                  flexDirection="column"
                  gap={2}
                  onSubmit={(event) => {
                    event.preventDefault()
                    createNotice.mutate({
                      title: noticeForm.title,
                      message: noticeForm.message,
                      parentUserId: noticeForm.parentUserId || undefined,
                    })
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
                  <SearchSelect
                    label="Прималац"
                    value={noticeForm.parentUserId}
                    onChange={(parentUserId) => setNoticeForm({ ...noticeForm, parentUserId })}
                    options={[
                      { id: '', label: 'Сви родитељи' },
                      ...parents.map((parent) => ({ id: parent.id, label: parent.fullName })),
                    ]}
                  />
                  <Button type="submit" variant="contained" disabled={createNotice.isPending}>
                    Пошаљи
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={7}>
            {notices.length > 0 && (
              <FilterBar
                search={noticeSearch}
                onSearch={setNoticeSearch}
                placeholder="Наслов, текст, прималац"
                shown={visibleNotices.length}
                total={notices.length}
              />
            )}
            {visibleNotices.length === 0 ? (
              <Typography color="text.secondary">
                {notices.length ? 'Нема обавештења за овај приказ.' : 'Нема обавештења.'}
              </Typography>
            ) : (
              <Box display="flex" flexDirection="column" gap={1.5}>
                {visibleNotices.map((notice) => (
                  <Card key={notice.id}>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" gap={2}>
                        <Box>
                          <Typography fontWeight={700}>{notice.title}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {notice.parentName || notice.playerName || 'Сви родитељи'} · {formatDate(notice.createdAt)}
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

      {tab === 3 && (
        <Card sx={{ maxWidth: 560 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Повежи постојећег играча
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Ако је дете већ у школи, повежите га са имејлом родитељског налога. Родитељ тада види напредак,
              чланарине и обавештења за то дете.
            </Typography>
            <Box
              component="form"
              display="flex"
              flexDirection="column"
              gap={2}
              onSubmit={(event) => {
                event.preventDefault()
                linkPlayer.mutate()
              }}
            >
              <SearchSelect
                label="Играч"
                required
                value={linkForm.playerId}
                onChange={(playerId) => setLinkForm({ ...linkForm, playerId })}
                options={players.map((player) => ({
                  id: player.id,
                  label: `${player.firstName} ${player.lastName}${player.parentName ? ` (${player.parentName})` : ''}`,
                }))}
              />
              <TextField
                label="Имејл родитеља"
                type="email"
                value={linkForm.parentEmail}
                onChange={(event) => setLinkForm({ ...linkForm, parentEmail: event.target.value })}
                required
              />
              <Button type="submit" variant="contained" disabled={linkPlayer.isPending || !linkForm.playerId}>
                Повежи
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      <Dialog open={Boolean(rejectId)} onClose={() => setRejectId(null)} fullWidth maxWidth="sm">
        <DialogTitle>Одбијање захтева</DialogTitle>
        <DialogContent>
          <TextField
            label="Порука родитељу"
            value={reviewNote}
            onChange={(event) => setReviewNote(event.target.value)}
            fullWidth
            multiline
            minRows={3}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectId(null)}>Откажи</Button>
          <Button
            color="error"
            variant="contained"
            disabled={!rejectId || reviewRequest.isPending}
            onClick={() => rejectId && reviewRequest.mutate({ id: rejectId, status: 'REJECTED', note: reviewNote })}
          >
            Одбиј захтев
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default ParentAdmin

'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Switch,
  Alert,
  CircularProgress,
  Chip,
  Card,
  CardContent,
  Grid,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import FilterBar from '../components/FilterBar'
import { matchesSearch } from '../lib/search'
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material'
import { playersApi } from '../api/players'
import { AGE_GROUPS, PlayerRequest, PlayerResponse } from '../types'
import { format } from 'date-fns'

const Players = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const [open, setOpen] = useState(false)
  const [editingPlayer, setEditingPlayer] = useState<PlayerResponse | null>(null)
  const [formData, setFormData] = useState<PlayerRequest>({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    position: '',
    parentName: '',
    phone: '',
    email: '',
    joinDate: '',
    isActive: true,
    notes: '',
  })

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [position, setPosition] = useState('')
  const [ageGroup, setAgeGroup] = useState('')

  const queryClient = useQueryClient()

  const { data: players, isLoading } = useQuery({
    queryKey: ['players'],
    queryFn: playersApi.getAll,
  })

  const createMutation = useMutation({
    mutationFn: playersApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] })
      handleClose()
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: PlayerRequest }) =>
      playersApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] })
      handleClose()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: playersApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] })
    },
  })

  const handleOpen = (player?: PlayerResponse) => {
    if (player) {
      setEditingPlayer(player)
      setFormData({
        firstName: player.firstName,
        lastName: player.lastName,
        dateOfBirth: player.dateOfBirth,
        position: player.position || '',
        parentName: player.parentName || '',
        phone: player.phone || '',
        email: player.email || '',
        joinDate: player.joinDate,
        isActive: player.isActive,
        notes: player.notes || '',
      })
    } else {
      setEditingPlayer(null)
      setFormData({
        firstName: '',
        lastName: '',
        dateOfBirth: '',
        position: '',
        parentName: '',
        phone: '',
        email: '',
        joinDate: '',
        isActive: true,
        notes: '',
      })
    }
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    setEditingPlayer(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editingPlayer) {
      updateMutation.mutate({ id: editingPlayer.id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  const handleDelete = (id: string) => {
    if (window.confirm('Да ли сте сигурни да желите да обришете овог играча?')) {
      deleteMutation.mutate(id)
    }
  }

  const allPlayers = players || []
  const positions = Array.from(new Set(allPlayers.map((player) => player.position || '').filter(Boolean))).sort()
  const visiblePlayers = allPlayers.filter(
    (player) =>
      (!status || (status === 'active') === player.isActive) &&
      (!position || player.position === position) &&
      (!ageGroup || player.ageGroup === ageGroup) &&
      matchesSearch(
        search,
        player.firstName,
        player.lastName,
        player.parentName,
        player.phone,
        player.email,
        player.jerseyNumber
      )
  )
  const emptyText = allPlayers.length ? 'Нема играча за овај приказ' : 'Нема играча'

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Box 
        display="flex" 
        justifyContent="space-between" 
        alignItems="center" 
        mb={3}
        flexDirection={{ xs: 'column', sm: 'row' }}
        gap={{ xs: 2, sm: 0 }}
      >
        <Typography variant="h4" component="h1" sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
          Играчи
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />} 
          onClick={() => handleOpen()}
          sx={{ width: { xs: '100%', sm: 'auto' } }}
        >
          Додај играча
        </Button>
      </Box>

      <FilterBar
        search={search}
        onSearch={setSearch}
        placeholder="Име, родитељ, телефон, број дреса"
        shown={visiblePlayers.length}
        total={allPlayers.length}
        filters={[
          {
            label: 'Статус',
            value: status,
            onChange: setStatus,
            options: [
              { value: 'active', label: 'Активни' },
              { value: 'inactive', label: 'Неактивни' },
            ],
          },
          {
            label: 'Позиција',
            value: position,
            onChange: setPosition,
            options: positions.map((item) => ({ value: item, label: item })),
          },
          { label: 'Узраст', value: ageGroup, onChange: setAgeGroup, options: AGE_GROUPS },
        ]}
      />

      {isMobile ? (
        <Grid container spacing={2}>
          {visiblePlayers.length > 0 ? (
            visiblePlayers.map((player) => (
              <Grid item xs={12} key={player.id}>
                <Card>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box>
                        <Typography variant="h6" fontWeight="bold">
                          {player.firstName} {player.lastName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {format(new Date(player.dateOfBirth), 'dd.MM.yyyy')}
                        </Typography>
                      </Box>
                      <Chip
                        label={player.isActive ? 'Активан' : 'Неактиван'}
                        color={player.isActive ? 'success' : 'default'}
                        size="small"
                      />
                    </Box>
                    <Box mb={2}>
                      <Typography variant="body2"><strong>Позиција:</strong> {player.position || '-'}</Typography>
                      <Typography variant="body2"><strong>Телефон:</strong> {player.phone || '-'}</Typography>
                      <Typography variant="body2">
                        <strong>Датум приступања:</strong> {format(new Date(player.joinDate), 'dd.MM.yyyy')}
                      </Typography>
                    </Box>
                    <Box display="flex" gap={1}>
                      <IconButton size="small" onClick={() => handleOpen(player)} color="primary">
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(player.id)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Typography textAlign="center" color="text.secondary" py={4}>
                {emptyText}
              </Typography>
            </Grid>
          )}
        </Grid>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Име</TableCell>
                <TableCell>Датум рођења</TableCell>
                <TableCell>Позиција</TableCell>
                <TableCell>Телефон</TableCell>
                <TableCell>Датум приступања</TableCell>
                <TableCell>Статус</TableCell>
                <TableCell>Акције</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {visiblePlayers.length > 0 ? (
                visiblePlayers.map((player) => (
                  <TableRow key={player.id}>
                    <TableCell>
                      {player.firstName} {player.lastName}
                    </TableCell>
                    <TableCell>
                      {format(new Date(player.dateOfBirth), 'dd.MM.yyyy')}
                    </TableCell>
                    <TableCell>{player.position || '-'}</TableCell>
                    <TableCell>{player.phone || '-'}</TableCell>
                    <TableCell>
                      {format(new Date(player.joinDate), 'dd.MM.yyyy')}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={player.isActive ? 'Активан' : 'Неактиван'}
                        color={player.isActive ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton size="small" onClick={() => handleOpen(player)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(player.id)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    {emptyText}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog 
        open={open} 
        onClose={handleClose} 
        maxWidth="md" 
        fullWidth
        fullScreen={isMobile}
      >
        <form onSubmit={handleSubmit}>
          <DialogTitle>{editingPlayer ? 'Измени играча' : 'Додај играча'}</DialogTitle>
          <DialogContent>
            {(createMutation.isError || updateMutation.isError) && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {createMutation.error || updateMutation.error
                  ? 'Дошло је до грешке'
                  : ''}
              </Alert>
            )}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <TextField
                label="Име"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                required
                fullWidth
              />
              <TextField
                label="Презиме"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                required
                fullWidth
              />
              <TextField
                label="Датум рођења"
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                required
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="Позиција"
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                fullWidth
              />
              <TextField
                label="Име родитеља"
                value={formData.parentName}
                onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                fullWidth
              />
              <TextField
                label="Телефон"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                fullWidth
              />
              <TextField
                label="Имејл"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                fullWidth
              />
              <TextField
                label="Датум приступања"
                type="date"
                value={formData.joinDate}
                onChange={(e) => setFormData({ ...formData, joinDate: e.target.value })}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                }
                label="Активан"
              />
              <TextField
                label="Напомена"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                multiline
                rows={3}
                fullWidth
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Откажи</Button>
            <Button type="submit" variant="contained" disabled={createMutation.isPending || updateMutation.isPending}>
              {editingPlayer ? 'Сачувај' : 'Креирај'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}

export default Players


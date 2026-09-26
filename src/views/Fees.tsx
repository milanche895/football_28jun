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
  MenuItem,
  Alert,
  CircularProgress,
  Chip,
  Select,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  Grid,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Edit as EditIcon, Check as CheckIcon, Close as CloseIcon, Add as AddIcon } from '@mui/icons-material'
import { feesApi } from '../api/fees'
import { playersApi } from '../api/players'
import { MembershipFeeRequest, MembershipFeeResponse } from '../types'
import { format } from 'date-fns'

const Fees = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  })
  const [open, setOpen] = useState(false)
  const [editingFee, setEditingFee] = useState<MembershipFeeResponse | null>(null)
  const [formData, setFormData] = useState<MembershipFeeRequest>({
    playerId: '',
    month: selectedMonth,
    amount: 0,
    isPaid: false,
    note: '',
  })

  const queryClient = useQueryClient()

  const { data: players } = useQuery({
    queryKey: ['players'],
    queryFn: playersApi.getAll,
  })

  const { data: fees, isLoading } = useQuery({
    queryKey: ['fees', selectedMonth],
    queryFn: () => feesApi.getAll(undefined, selectedMonth),
  })

  const { data: summary } = useQuery({
    queryKey: ['feeSummary', selectedMonth],
    queryFn: () => feesApi.getSummary(selectedMonth),
  })

  const createMutation = useMutation({
    mutationFn: feesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fees'] })
      queryClient.invalidateQueries({ queryKey: ['feeSummary'] })
      handleClose()
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: MembershipFeeRequest }) =>
      feesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fees'] })
      queryClient.invalidateQueries({ queryKey: ['feeSummary'] })
      handleClose()
    },
  })

  const handleOpen = (fee?: MembershipFeeResponse) => {
    if (fee) {
      setEditingFee(fee)
      setFormData({
        playerId: fee.playerId,
        month: fee.month,
        amount: fee.amount,
        isPaid: fee.isPaid,
        note: fee.note || '',
      })
    } else {
      setEditingFee(null)
      setFormData({
        playerId: '',
        month: selectedMonth,
        amount: 0,
        isPaid: false,
        note: '',
      })
    }
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    setEditingFee(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editingFee) {
      updateMutation.mutate({ id: editingFee.id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  const handleMarkPaid = (fee: MembershipFeeResponse) => {
    updateMutation.mutate({
      id: fee.id,
      data: {
        ...fee,
        isPaid: true,
      },
    })
  }

  const handleMarkUnpaid = (fee: MembershipFeeResponse) => {
    updateMutation.mutate({
      id: fee.id,
      data: {
        ...fee,
        isPaid: false,
      },
    })
  }

  // Create a map of playerId to player name
  const playerMap = new Map(players?.map(p => [p.id, `${p.firstName} ${p.lastName}`]) || [])

  // Create fee map by playerId
  const feeMap = new Map(fees?.map(f => [f.playerId, f]) || [])

  // Get all players and create fee entries (show all players, even without fees)
  const displayData = players?.map(player => {
    const fee = feeMap.get(player.id)
    return {
      player,
      fee,
    }
  }) || []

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
          Чланарине
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />} 
          onClick={() => handleOpen()}
          sx={{ width: { xs: '100%', sm: 'auto' } }}
        >
          Додај чланарину
        </Button>
      </Box>

      <Box 
        mb={3} 
        display="flex" 
        gap={2} 
        alignItems="center"
        flexDirection={{ xs: 'column', sm: 'row' }}
        sx={{ width: '100%' }}
      >
        <TextField
          label="Месец"
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ width: { xs: '100%', sm: 'auto' }, minWidth: { sm: 200 } }}
        />
        {summary && (
          <Box sx={{ textAlign: { xs: 'center', sm: 'left' }, width: { xs: '100%', sm: 'auto' } }}>
            <Typography variant="body2" color="text.secondary">
              Плаћено: {summary.paidCount} | Неплаћено: {summary.unpaidCount} | Укупно: {summary.totalPlayers}
            </Typography>
          </Box>
        )}
      </Box>

      {isMobile ? (
        <Grid container spacing={2}>
          {displayData.length > 0 ? (
            displayData.map(({ player, fee }) => (
              <Grid item xs={12} key={player.id}>
                <Card sx={{ bgcolor: fee && !fee.isPaid ? 'error.light' : undefined }}>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Typography variant="h6" fontWeight="bold">
                        {player.firstName} {player.lastName}
                      </Typography>
                      {fee ? (
                        <Chip
                          label={fee.isPaid ? 'Плаћено' : 'Неплаћено'}
                          color={fee.isPaid ? 'success' : 'error'}
                          size="small"
                        />
                      ) : (
                        <Chip label="Није постављено" color="default" size="small" />
                      )}
                    </Box>
                    <Box mb={2}>
                      <Typography variant="body2"><strong>Износ:</strong> {fee ? `${fee.amount.toFixed(2)} RSD` : '-'}</Typography>
                      <Typography variant="body2">
                        <strong>Датум плаћања:</strong> {fee?.paidAt ? format(new Date(fee.paidAt), 'dd.MM.yyyy') : '-'}
                      </Typography>
                      <Typography variant="body2"><strong>Напомена:</strong> {fee?.note || '-'}</Typography>
                    </Box>
                    <Box display="flex" gap={1} flexWrap="wrap">
                      {fee ? (
                        <>
                          <IconButton size="small" onClick={() => handleOpen(fee)} color="primary">
                            <EditIcon />
                          </IconButton>
                          {fee.isPaid ? (
                            <IconButton
                              size="small"
                              onClick={() => handleMarkUnpaid(fee)}
                              color="warning"
                            >
                              <CloseIcon />
                            </IconButton>
                          ) : (
                            <IconButton
                              size="small"
                              onClick={() => handleMarkPaid(fee)}
                              color="success"
                            >
                              <CheckIcon />
                            </IconButton>
                          )}
                        </>
                      ) : (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => {
                            setFormData({
                              playerId: player.id,
                              month: selectedMonth,
                              amount: 0,
                              isPaid: false,
                              note: '',
                            })
                            setOpen(true)
                          }}
                        >
                          Додај чланарину
                        </Button>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Typography textAlign="center" color="text.secondary" py={4}>
                Нема играча
              </Typography>
            </Grid>
          )}
        </Grid>
      ) : (
        <TableContainer component={Paper}>
          <Table>
          <TableHead>
            <TableRow>
              <TableCell>Име играча</TableCell>
              <TableCell>Износ</TableCell>
              <TableCell>Статус</TableCell>
              <TableCell>Датум плаћања</TableCell>
              <TableCell>Напомена</TableCell>
              <TableCell>Акције</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {displayData.length > 0 ? (
              displayData.map(({ player, fee }) => (
                <TableRow
                  key={player.id}
                  sx={{ bgcolor: fee && !fee.isPaid ? 'error.light' : undefined }}
                >
                  <TableCell>
                    {player.firstName} {player.lastName}
                  </TableCell>
                  <TableCell>{fee ? `${fee.amount.toFixed(2)} RSD` : '-'}</TableCell>
                  <TableCell>
                    {fee ? (
                      <Chip
                        label={fee.isPaid ? 'Плаћено' : 'Неплаћено'}
                        color={fee.isPaid ? 'success' : 'error'}
                        size="small"
                      />
                    ) : (
                      <Chip label="Није постављено" color="default" size="small" />
                    )}
                  </TableCell>
                  <TableCell>
                    {fee?.paidAt ? format(new Date(fee.paidAt), 'dd.MM.yyyy') : '-'}
                  </TableCell>
                  <TableCell>{fee?.note || '-'}</TableCell>
                  <TableCell>
                    {fee ? (
                      <>
                        <IconButton
                          size="small"
                          onClick={() => handleOpen(fee)}
                          title="Измени"
                        >
                          <EditIcon />
                        </IconButton>
                        {fee.isPaid ? (
                          <IconButton
                            size="small"
                            onClick={() => handleMarkUnpaid(fee)}
                            color="warning"
                            title="Означи као неплаћено"
                          >
                            <CloseIcon />
                          </IconButton>
                        ) : (
                          <IconButton
                            size="small"
                            onClick={() => handleMarkPaid(fee)}
                            color="success"
                            title="Означи као плаћено"
                          >
                            <CheckIcon />
                          </IconButton>
                        )}
                      </>
                    ) : (
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => {
                          setFormData({
                            playerId: player.id,
                            month: selectedMonth,
                            amount: 0,
                            isPaid: false,
                            note: '',
                          })
                          setOpen(true)
                        }}
                      >
                        Додај чланарину
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  Нема играча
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
        maxWidth="sm" 
        fullWidth
        fullScreen={isMobile}
      >
        <form onSubmit={handleSubmit}>
          <DialogTitle>{editingFee ? 'Измени чланарину' : 'Додај чланарину'}</DialogTitle>
          <DialogContent>
            {(createMutation.isError || updateMutation.isError) && (
              <Alert severity="error" sx={{ mb: 2 }}>
                Дошло је до грешке
              </Alert>
            )}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <FormControl fullWidth required>
                <InputLabel>Играч</InputLabel>
                <Select
                  value={formData.playerId}
                  onChange={(e) => setFormData({ ...formData, playerId: e.target.value })}
                  label="Играч"
                  disabled={!!editingFee}
                >
                  {players?.map((player) => (
                    <MenuItem key={player.id} value={player.id}>
                      {player.firstName} {player.lastName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Месец"
                type="month"
                value={formData.month}
                onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                required
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="Износ (RSD)"
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                required
                fullWidth
                inputProps={{ min: 0, step: 0.01 }}
              />
              <TextField
                label="Напомена"
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                multiline
                rows={2}
                fullWidth
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Откажи</Button>
            <Button type="submit" variant="contained" disabled={createMutation.isPending || updateMutation.isPending}>
              {editingFee ? 'Сачувај' : 'Креирај'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}

export default Fees


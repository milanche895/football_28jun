'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Alert,
  Chip,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Tabs,
  Tab,
  Divider,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Add as AddIcon, Edit as EditIcon, Check as CheckIcon, Close as CloseIcon } from '@mui/icons-material'
import { playersApi } from '../api/players'
import { newsApi } from '../api/news'
import { feesApi } from '../api/fees'
import { format } from 'date-fns'
import { NewsRequest, PlayerRequest, MembershipFeeRequest, MembershipFeeResponse, NewsCategory } from '../types'

const Dashboard = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const currentMonth = format(new Date(), 'yyyy-MM')
  const [tabValue, setTabValue] = useState(0)
  const [newsDialogOpen, setNewsDialogOpen] = useState(false)
  const [playerDialogOpen, setPlayerDialogOpen] = useState(false)
  const [feeDialogOpen, setFeeDialogOpen] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState(currentMonth)

  const [newsFormData, setNewsFormData] = useState<NewsRequest>({
    title: '',
    content: '',
    coverImageUrl: '',
    category: 'OSTALO',
  })

  const [playerFormData, setPlayerFormData] = useState<PlayerRequest>({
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

  const [feeFormData, setFeeFormData] = useState<MembershipFeeRequest>({
    playerId: '',
    month: selectedMonth,
    amount: 0,
    isPaid: false,
    note: '',
  })

  const queryClient = useQueryClient()

  const { data: players, isLoading: playersLoading } = useQuery({
    queryKey: ['players'],
    queryFn: playersApi.getAll,
  })

  const { data: news, isLoading: newsLoading } = useQuery({
    queryKey: ['news'],
    queryFn: newsApi.getAll,
  })

  const { data: feeSummary, isLoading: feesLoading } = useQuery({
    queryKey: ['feeSummary', selectedMonth],
    queryFn: () => feesApi.getSummary(selectedMonth),
  })

  const { data: fees, isLoading: feesListLoading } = useQuery({
    queryKey: ['fees', selectedMonth],
    queryFn: () => feesApi.getAll(undefined, selectedMonth),
  })

  const createNewsMutation = useMutation({
    mutationFn: newsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['news'] })
      setNewsFormData({ title: '', content: '', coverImageUrl: '', category: 'OSTALO' })
      setNewsDialogOpen(false)
    },
  })

  const createPlayerMutation = useMutation({
    mutationFn: playersApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] })
      setPlayerDialogOpen(false)
      setPlayerFormData({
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
    },
  })

  const createFeeMutation = useMutation({
    mutationFn: feesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fees'] })
      queryClient.invalidateQueries({ queryKey: ['feeSummary'] })
      setFeeDialogOpen(false)
      setFeeFormData({
        playerId: '',
        month: selectedMonth,
        amount: 0,
        isPaid: false,
        note: '',
      })
    },
  })

  const updateFeeMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: MembershipFeeRequest }) =>
      feesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fees'] })
      queryClient.invalidateQueries({ queryKey: ['feeSummary'] })
    },
  })

  const handleMarkPaid = (fee: MembershipFeeResponse) => {
    updateFeeMutation.mutate({
      id: fee.id,
      data: {
        ...fee,
        isPaid: true,
      },
    })
  }

  const handleMarkUnpaid = (fee: MembershipFeeResponse) => {
    updateFeeMutation.mutate({
      id: fee.id,
      data: {
        ...fee,
        isPaid: false,
      },
    })
  }

  const playerMap = new Map(players?.map(p => [p.id, `${p.firstName} ${p.lastName}`]) || [])
  const feeMap = new Map(fees?.map(f => [f.playerId, f]) || [])

  const displayData = players?.map(player => {
    const fee = feeMap.get(player.id)
    return {
      player,
      fee,
    }
  }) || []

  if (playersLoading || newsLoading || feesLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Admin Dashboard
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Ukupno Igrača
              </Typography>
              <Typography variant="h4">
                {players?.length || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Ukupno Novosti
              </Typography>
              <Typography variant="h4">
                {news?.length || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Plaćene Članarine ({selectedMonth})
              </Typography>
              <Typography variant="h4" color="success.main">
                {feeSummary?.paidCount || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Neplaćene Članarine ({selectedMonth})
              </Typography>
              <Typography variant="h4" color="error.main">
                {feeSummary?.unpaidCount || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs for different sections */}
      <Box sx={{ mt: 4 }}>
        <Tabs 
          value={tabValue} 
          onChange={(e, newValue) => setTabValue(newValue)}
          variant={isMobile ? 'scrollable' : 'standard'}
          scrollButtons={isMobile ? 'auto' : false}
          sx={{
            '& .MuiTab-root': {
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              minWidth: { xs: 80, sm: 120 },
            },
          }}
        >
          <Tab label="Novosti" />
          <Tab label="Članovi Kluba" />
          <Tab label="Praćenje Plaćanja" />
        </Tabs>

        <Divider sx={{ mb: 3 }} />

        {/* News Tab */}
        {tabValue === 0 && (
          <Box>
            <Box 
              display="flex" 
              justifyContent="space-between" 
              alignItems="center" 
              mb={3}
              flexDirection={{ xs: 'column', sm: 'row' }}
              gap={{ xs: 2, sm: 0 }}
            >
              <Typography variant="h5" sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                Upravljanje Novostima
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setNewsDialogOpen(true)}
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Dodaj Novost
              </Button>
            </Box>
            {news && news.length > 0 ? (
              <Grid container spacing={2}>
                {news.slice(0, 6).map((item) => (
                  <Grid item xs={12} md={6} key={item.id}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" component="h3" gutterBottom>
                          {item.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {format(new Date(item.createdAt), 'dd.MM.yyyy')}
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 1 }}>
                          {item.content.length > 150
                            ? `${item.content.substring(0, 150)}...`
                            : item.content}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Typography color="text.secondary">Nema novosti</Typography>
            )}
          </Box>
        )}

        {/* Players Tab */}
        {tabValue === 1 && (
          <Box>
            <Box 
              display="flex" 
              justifyContent="space-between" 
              alignItems="center" 
              mb={3}
              flexDirection={{ xs: 'column', sm: 'row' }}
              gap={{ xs: 2, sm: 0 }}
            >
              <Typography variant="h5" sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                Upravljanje Članovima Kluba
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setPlayerDialogOpen(true)}
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Dodaj Člana
              </Button>
            </Box>
            {players && players.length > 0 ? (
              isMobile ? (
                <Grid container spacing={2}>
                  {players.slice(0, 10).map((player) => (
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
                              label={player.isActive ? 'Aktivan' : 'Neaktivan'}
                              color={player.isActive ? 'success' : 'default'}
                              size="small"
                            />
                          </Box>
                          <Box>
                            <Typography variant="body2"><strong>Pozicija:</strong> {player.position || '-'}</Typography>
                            <Typography variant="body2"><strong>Telefon:</strong> {player.phone || '-'}</Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Ime i Prezime</TableCell>
                        <TableCell>Datum Rođenja</TableCell>
                        <TableCell>Pozicija</TableCell>
                        <TableCell>Telefon</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {players.slice(0, 10).map((player) => (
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
                            <Chip
                              label={player.isActive ? 'Aktivan' : 'Neaktivan'}
                              color={player.isActive ? 'success' : 'default'}
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )
            ) : (
              <Typography color="text.secondary">Nema članova</Typography>
            )}
          </Box>
        )}

        {/* Fees Tab */}
        {tabValue === 2 && (
          <Box>
            <Box 
              display="flex" 
              justifyContent="space-between" 
              alignItems="center" 
              mb={3}
              flexDirection={{ xs: 'column', sm: 'row' }}
              gap={{ xs: 2, sm: 0 }}
            >
              <Typography variant="h5" sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                Praćenje Plaćanja Članarina
              </Typography>
              <Box 
                display="flex" 
                gap={2} 
                alignItems="center"
                flexDirection={{ xs: 'column', sm: 'row' }}
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                <TextField
                  label="Mesec"
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  size="small"
                  sx={{ width: { xs: '100%', sm: 'auto' } }}
                />
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setFeeDialogOpen(true)}
                  sx={{ width: { xs: '100%', sm: 'auto' } }}
                >
                  Dodaj Članarinu
                </Button>
              </Box>
            </Box>
            {feesListLoading ? (
              <CircularProgress />
            ) : isMobile ? (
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
                                label={fee.isPaid ? 'Plaćeno' : 'Neplaćeno'}
                                color={fee.isPaid ? 'success' : 'error'}
                                size="small"
                              />
                            ) : (
                              <Chip label="Nije postavljeno" color="default" size="small" />
                            )}
                          </Box>
                          <Box mb={2}>
                            <Typography variant="body2"><strong>Iznos:</strong> {fee ? `${fee.amount.toFixed(2)} RSD` : '-'}</Typography>
                            <Typography variant="body2">
                              <strong>Datum Plaćanja:</strong> {fee?.paidAt ? format(new Date(fee.paidAt), 'dd.MM.yyyy') : '-'}
                            </Typography>
                            <Typography variant="body2"><strong>Napomena:</strong> {fee?.note || '-'}</Typography>
                          </Box>
                          <Box display="flex" gap={1}>
                            {fee ? (
                              <>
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
                                  setFeeFormData({
                                    playerId: player.id,
                                    month: selectedMonth,
                                    amount: 0,
                                    isPaid: false,
                                    note: '',
                                  })
                                  setFeeDialogOpen(true)
                                }}
                              >
                                Dodaj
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
                      Nema igrača
                    </Typography>
                  </Grid>
                )}
              </Grid>
            ) : (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Ime Igrača</TableCell>
                      <TableCell>Iznos</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Datum Plaćanja</TableCell>
                      <TableCell>Napomena</TableCell>
                      <TableCell>Akcije</TableCell>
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
                                label={fee.isPaid ? 'Plaćeno' : 'Neplaćeno'}
                                color={fee.isPaid ? 'success' : 'error'}
                                size="small"
                              />
                            ) : (
                              <Chip label="Nije postavljeno" color="default" size="small" />
                            )}
                          </TableCell>
                          <TableCell>
                            {fee?.paidAt ? format(new Date(fee.paidAt), 'dd.MM.yyyy') : '-'}
                          </TableCell>
                          <TableCell>{fee?.note || '-'}</TableCell>
                          <TableCell>
                            {fee ? (
                              <>
                                {fee.isPaid ? (
                                  <IconButton
                                    size="small"
                                    onClick={() => handleMarkUnpaid(fee)}
                                    color="warning"
                                    title="Označi kao neplaćeno"
                                  >
                                    <CloseIcon />
                                  </IconButton>
                                ) : (
                                  <IconButton
                                    size="small"
                                    onClick={() => handleMarkPaid(fee)}
                                    color="success"
                                    title="Označi kao plaćeno"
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
                                  setFeeFormData({
                                    playerId: player.id,
                                    month: selectedMonth,
                                    amount: 0,
                                    isPaid: false,
                                    note: '',
                                  })
                                  setFeeDialogOpen(true)
                                }}
                              >
                                Dodaj
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          Nema igrača
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        )}
      </Box>

      {/* News Dialog */}
      <Dialog 
        open={newsDialogOpen} 
        onClose={() => {
          setNewsFormData({ title: '', content: '', coverImageUrl: '', category: 'OSTALO' })
          setNewsDialogOpen(false)
        }} 
        maxWidth="md" 
        fullWidth
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            console.log('Submitting newsFormData:', newsFormData)
            createNewsMutation.mutate(newsFormData)
          }}
        >
          <DialogTitle>Dodaj Novost</DialogTitle>
          <DialogContent>
            {createNewsMutation.isError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                Došlo je do greške
              </Alert>
            )}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <TextField
                label="Naslov"
                value={newsFormData.title}
                onChange={(e) => setNewsFormData({ ...newsFormData, title: e.target.value })}
                required
                fullWidth
              />
              <FormControl fullWidth>
                <InputLabel>Категорија</InputLabel>
                <Select
                  value={newsFormData.category || 'OSTALO'}
                  onChange={(e) => setNewsFormData({ ...newsFormData, category: e.target.value as NewsCategory })}
                  label="Категорија"
                >
                  <MenuItem value="TURNIRI">Турнири</MenuItem>
                  <MenuItem value="POSETE">Посете</MenuItem>
                  <MenuItem value="OSTALO">Остало</MenuItem>
                </Select>
              </FormControl>
              <TextField
                label="Sadržaj"
                value={newsFormData.content}
                onChange={(e) => setNewsFormData({ ...newsFormData, content: e.target.value })}
                required
                multiline
                rows={8}
                fullWidth
              />
              <TextField
                label="URL Slike (opciono)"
                value={newsFormData.coverImageUrl}
                onChange={(e) => setNewsFormData({ ...newsFormData, coverImageUrl: e.target.value })}
                fullWidth
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button 
              onClick={() => {
                setNewsFormData({ title: '', content: '', coverImageUrl: '', category: 'OSTALO' })
                setNewsDialogOpen(false)
              }}
            >
              Otkaži
            </Button>
            <Button type="submit" variant="contained" disabled={createNewsMutation.isPending}>
              Kreiraj
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Player Dialog */}
      <Dialog 
        open={playerDialogOpen} 
        onClose={() => setPlayerDialogOpen(false)} 
        maxWidth="md" 
        fullWidth
        fullScreen={isMobile}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            createPlayerMutation.mutate(playerFormData)
          }}
        >
          <DialogTitle>Dodaj Člana Kluba</DialogTitle>
          <DialogContent>
            {createPlayerMutation.isError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                Došlo je do greške
              </Alert>
            )}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Ime"
                    value={playerFormData.firstName}
                    onChange={(e) => setPlayerFormData({ ...playerFormData, firstName: e.target.value })}
                    required
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Prezime"
                    value={playerFormData.lastName}
                    onChange={(e) => setPlayerFormData({ ...playerFormData, lastName: e.target.value })}
                    required
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Datum Rođenja"
                    type="date"
                    value={playerFormData.dateOfBirth}
                    onChange={(e) => setPlayerFormData({ ...playerFormData, dateOfBirth: e.target.value })}
                    required
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Pozicija"
                    value={playerFormData.position}
                    onChange={(e) => setPlayerFormData({ ...playerFormData, position: e.target.value })}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Ime Roditelja"
                    value={playerFormData.parentName}
                    onChange={(e) => setPlayerFormData({ ...playerFormData, parentName: e.target.value })}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Telefon"
                    value={playerFormData.phone}
                    onChange={(e) => setPlayerFormData({ ...playerFormData, phone: e.target.value })}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Email"
                    type="email"
                    value={playerFormData.email}
                    onChange={(e) => setPlayerFormData({ ...playerFormData, email: e.target.value })}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Datum Pridruživanja"
                    type="date"
                    value={playerFormData.joinDate}
                    onChange={(e) => setPlayerFormData({ ...playerFormData, joinDate: e.target.value })}
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPlayerDialogOpen(false)}>Otkaži</Button>
            <Button type="submit" variant="contained" disabled={createPlayerMutation.isPending}>
              Kreiraj
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Fee Dialog */}
      <Dialog 
        open={feeDialogOpen} 
        onClose={() => setFeeDialogOpen(false)} 
        maxWidth="sm" 
        fullWidth
        fullScreen={isMobile}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            createFeeMutation.mutate(feeFormData)
          }}
        >
          <DialogTitle>Dodaj Članarinu</DialogTitle>
          <DialogContent>
            {createFeeMutation.isError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                Došlo je do greške
              </Alert>
            )}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <FormControl fullWidth required>
                <InputLabel>Igrač</InputLabel>
                <Select
                  value={feeFormData.playerId}
                  onChange={(e) => setFeeFormData({ ...feeFormData, playerId: e.target.value })}
                  label="Igrač"
                >
                  {players?.map((player) => (
                    <MenuItem key={player.id} value={player.id}>
                      {player.firstName} {player.lastName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Mesec"
                type="month"
                value={feeFormData.month}
                onChange={(e) => setFeeFormData({ ...feeFormData, month: e.target.value })}
                required
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="Iznos (RSD)"
                type="number"
                value={feeFormData.amount}
                onChange={(e) => setFeeFormData({ ...feeFormData, amount: parseFloat(e.target.value) })}
                required
                fullWidth
                inputProps={{ min: 0, step: 0.01 }}
              />
              <TextField
                label="Napomena"
                value={feeFormData.note}
                onChange={(e) => setFeeFormData({ ...feeFormData, note: e.target.value })}
                multiline
                rows={2}
                fullWidth
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setFeeDialogOpen(false)}>Otkaži</Button>
            <Button type="submit" variant="contained" disabled={createFeeMutation.isPending}>
              Kreiraj
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}

export default Dashboard


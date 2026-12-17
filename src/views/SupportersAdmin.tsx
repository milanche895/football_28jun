'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import FilterBar from '../components/FilterBar'
import { matchesSearch } from '../lib/search'
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material'
import ImageUpload from '../components/ImageUpload'
import { supportersApi } from '../api/supporters'
import { SupporterRequest, SupporterResponse, SupporterType } from '../types'

const emptyForm: SupporterRequest = {
  name: '',
  type: 'DONATOR',
  description: '',
  website: '',
  logoUrl: '',
}

const typeLabel = (type?: string) => (type === 'PRIJATELJ' ? 'Пријатељ' : 'Донатор')

const SupportersAdmin = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<SupporterResponse | null>(null)
  const [formData, setFormData] = useState<SupporterRequest>(emptyForm)

  const [uploading, setUploading] = useState(false)

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  const queryClient = useQueryClient()

  const { data: supporters, isLoading } = useQuery({
    queryKey: ['supporters'],
    queryFn: supportersApi.getAll,
  })

  const createMutation = useMutation({
    mutationFn: supportersApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supporters'] })
      setFormData(emptyForm)
      handleClose()
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: SupporterRequest }) =>
      supportersApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supporters'] })
      handleClose()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: supportersApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supporters'] })
    },
  })

  const handleOpen = (item?: SupporterResponse) => {
    if (item) {
      setEditing(item)
      setFormData({
        name: item.name,
        type: item.type,
        description: item.description || '',
        website: item.website || '',
        logoUrl: item.logoUrl || '',
      })
    } else {
      setEditing(null)
      setFormData(emptyForm)
    }
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    setEditing(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editing) {
      updateMutation.mutate({ id: editing.id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  const handleDelete = (id: string) => {
    if (window.confirm('Да ли сте сигурни да желите да обришете овај унос?')) {
      deleteMutation.mutate(id)
    }
  }

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  const allSupporters = supporters || []
  const visibleSupporters = allSupporters.filter(
    (item) =>
      (!typeFilter || item.type === typeFilter) && matchesSearch(search, item.name, item.description, item.website)
  )
  const donors = visibleSupporters.filter((item) => item.type === 'DONATOR')
  const friends = visibleSupporters.filter((item) => item.type === 'PRIJATELJ')

  const renderList = (items: SupporterResponse[]) => (
    <Grid container spacing={2}>
      {items.map((item) => (
        <Grid item xs={12} sm={6} md={4} key={item.id}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1, gap: 1 }}>
                <Typography variant="h6" component="h3" sx={{ flexGrow: 1 }}>
                  {item.name}
                </Typography>
                <Chip
                  label={typeLabel(item.type)}
                  size="small"
                  sx={{
                    bgcolor: item.type === 'DONATOR' ? '#FFD700' : '#003366',
                    color: item.type === 'DONATOR' ? '#000' : '#FFFFFF',
                    fontWeight: 'bold',
                  }}
                />
              </Box>
              {item.logoUrl && (
                <Box
                  component="img"
                  src={item.logoUrl}
                  alt={item.name}
                  sx={{ width: '100%', height: 80, objectFit: 'contain', mb: 1 }}
                />
              )}
              {item.description && (
                <Typography variant="body2" sx={{ mb: 1 }}>
                  {item.description}
                </Typography>
              )}
              {item.website && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, wordBreak: 'break-all' }}>
                  {item.website}
                </Typography>
              )}
              <Box>
                <IconButton size="small" onClick={() => handleOpen(item)} aria-label="Измени">
                  <EditIcon />
                </IconButton>
                <IconButton size="small" onClick={() => handleDelete(item.id)} color="error" aria-label="Обриши">
                  <DeleteIcon />
                </IconButton>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  )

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
          Донатори и пријатељи
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpen()}
          sx={{ width: { xs: '100%', sm: 'auto' } }}
        >
          Додај
        </Button>
      </Box>

      {allSupporters.length > 0 && (
        <FilterBar
          search={search}
          onSearch={setSearch}
          placeholder="Назив, опис, веб сајт"
          shown={visibleSupporters.length}
          total={allSupporters.length}
          filters={[
            {
              label: 'Врста',
              value: typeFilter,
              onChange: setTypeFilter,
              options: ['DONATOR', 'PRIJATELJ'].map((value) => ({ value, label: typeLabel(value) })),
            },
          ]}
        />
      )}

      {visibleSupporters.length === 0 ? (
        <Typography color="text.secondary">
          {allSupporters.length ? 'Нема уноса за овај приказ.' : 'Још нема донатора ни пријатеља.'}
        </Typography>
      ) : (
        <>
          <Typography variant="h5" sx={{ mb: 2, color: '#003366' }}>
            Донатори ({donors.length})
          </Typography>
          {donors.length === 0 ? (
            <Typography color="text.secondary" sx={{ mb: 4 }}>
              Нема донатора
            </Typography>
          ) : (
            <Box sx={{ mb: 4 }}>{renderList(donors)}</Box>
          )}

          <Typography variant="h5" sx={{ mb: 2, color: '#003366' }}>
            Пријатељи ({friends.length})
          </Typography>
          {friends.length === 0 ? (
            <Typography color="text.secondary">Нема пријатеља</Typography>
          ) : (
            renderList(friends)
          )}
        </>
      )}

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth fullScreen={isMobile}>
        <form onSubmit={handleSubmit}>
          <DialogTitle>{editing ? 'Измени унос' : 'Додај донатора или пријатеља'}</DialogTitle>
          <DialogContent>
            {(createMutation.isError || updateMutation.isError) && (
              <Alert severity="error" sx={{ mb: 2 }}>
                Дошло је до грешке
              </Alert>
            )}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <TextField
                label="Назив"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                fullWidth
              />
              <FormControl fullWidth>
                <InputLabel>Врста</InputLabel>
                <Select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as SupporterType })}
                  label="Врста"
                >
                  <MenuItem value="DONATOR">Донатор</MenuItem>
                  <MenuItem value="PRIJATELJ">Пријатељ</MenuItem>
                </Select>
              </FormControl>
              <TextField
                label="Опис (опционо)"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                multiline
                rows={3}
                fullWidth
              />
              <TextField
                label="Веб сајт (опционо)"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                fullWidth
                placeholder="https://"
              />
              <ImageUpload
                label="Отпреми лого"
                folder="supporters"
                value={formData.logoUrl}
                onChange={(url) => setFormData((prev) => ({ ...prev, logoUrl: url }))}
                onUploadingChange={setUploading}
              />
              <TextField
                label="URL логотипа (опционо)"
                value={formData.logoUrl}
                onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                fullWidth
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Откажи</Button>
            <Button type="submit" variant="contained" disabled={uploading || createMutation.isPending || updateMutation.isPending}>
              {editing ? 'Сачувај' : 'Додај'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}

export default SupportersAdmin

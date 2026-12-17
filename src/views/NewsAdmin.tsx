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
import { newsApi } from '../api/news'
import { NewsRequest, NewsResponse, NewsCategory } from '../types'
import { format } from 'date-fns'

const NewsAdmin = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const [open, setOpen] = useState(false)
  const [editingNews, setEditingNews] = useState<NewsResponse | null>(null)
  const [formData, setFormData] = useState<NewsRequest>({
    title: '',
    content: '',
    coverImageUrl: '',
    category: 'OSTALO',
  })
  
  const getCategoryLabel = (category?: string) => {
    switch (category) {
      case 'TURNIRI':
        return 'Турнири'
      case 'POSETE':
        return 'Посете'
      case 'OSTALO':
        return 'Остало'
      default:
        return 'Остало'
    }
  }

  const [uploading, setUploading] = useState(false)

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')

  const queryClient = useQueryClient()

  const { data: news, isLoading } = useQuery({
    queryKey: ['news'],
    queryFn: newsApi.getAll,
  })

  const createMutation = useMutation({
    mutationFn: newsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['news'] })
      setFormData({
        title: '',
        content: '',
        coverImageUrl: '',
        category: 'OSTALO',
      })
      handleClose()
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: NewsRequest }) =>
      newsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['news'] })
      handleClose()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: newsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['news'] })
    },
  })

  const handleOpen = (newsItem?: NewsResponse) => {
    if (newsItem) {
      setEditingNews(newsItem)
      setFormData({
        title: newsItem.title,
        content: newsItem.content,
        coverImageUrl: newsItem.coverImageUrl || '',
        category: newsItem.category || 'OSTALO',
      })
    } else {
      setEditingNews(null)
      setFormData({
        title: '',
        content: '',
        coverImageUrl: '',
        category: 'OSTALO',
      })
    }
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    setEditingNews(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Submitting formData:', formData)
    if (editingNews) {
      updateMutation.mutate({ id: editingNews.id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  const handleDelete = (id: string) => {
    if (window.confirm('Да ли сте сигурни да желите да обришете ову вест?')) {
      deleteMutation.mutate(id)
    }
  }

  const allNews = news || []
  const visibleNews = allNews.filter(
    (item) =>
      (!category || (item.category || 'OSTALO') === category) && matchesSearch(search, item.title, item.content)
  )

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
          Управљање новостима
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />} 
          onClick={() => handleOpen()}
          sx={{ width: { xs: '100%', sm: 'auto' } }}
        >
          Додај вест
        </Button>
      </Box>

      {allNews.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <FilterBar
            search={search}
            onSearch={setSearch}
            placeholder="Наслов или текст вести"
            shown={visibleNews.length}
            total={allNews.length}
            filters={[
            {
              label: 'Категорија',
              value: category,
              onChange: setCategory,
              options: ['TURNIRI', 'POSETE', 'OSTALO'].map((value) => ({ value, label: getCategoryLabel(value) })),
            },
          ]}
          />
        </Box>
      )}

      {visibleNews.length === 0 ? (
        <Typography color="text.secondary">{allNews.length ? 'Нема вести за овај приказ' : 'Нема вести'}</Typography>
      ) : (
        <Grid container spacing={3}>
          {visibleNews.map((item) => (
            <Grid item xs={12} md={6} key={item.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="h6" component="h3" gutterBottom sx={{ flexGrow: 1 }}>
                      {item.title}
                    </Typography>
                    {item.category && (
                      <Chip
                        label={getCategoryLabel(item.category)}
                        size="small"
                        sx={{
                          bgcolor: item.category === 'TURNIRI' ? '#FFD700' : 
                                   item.category === 'POSETE' ? '#4CAF50' : '#9E9E9E',
                          color: item.category === 'TURNIRI' ? '#000' : '#FFFFFF',
                          fontWeight: 'bold',
                          ml: 1,
                        }}
                      />
                    )}
                  </Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {format(new Date(item.createdAt), 'dd.MM.yyyy')}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 1, mb: 2 }}>
                    {item.content.length > 150
                      ? `${item.content.substring(0, 150)}...`
                      : item.content}
                  </Typography>
                  <Box>
                    <IconButton size="small" onClick={() => handleOpen(item)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(item.id)}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog 
        open={open} 
        onClose={handleClose} 
        maxWidth="md" 
        fullWidth
        fullScreen={isMobile}
      >
        <form onSubmit={handleSubmit}>
          <DialogTitle>{editingNews ? 'Измени вест' : 'Додај вест'}</DialogTitle>
          <DialogContent>
            {(createMutation.isError || updateMutation.isError) && (
              <Alert severity="error" sx={{ mb: 2 }}>
                Дошло је до грешке
              </Alert>
            )}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <TextField
                label="Наслов"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                fullWidth
              />
              <FormControl fullWidth>
                <InputLabel>Категорија</InputLabel>
                <Select
                  value={formData.category || 'OSTALO'}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as NewsCategory })}
                  label="Категорија"
                >
                  <MenuItem value="TURNIRI">Турнири</MenuItem>
                  <MenuItem value="POSETE">Посете</MenuItem>
                  <MenuItem value="OSTALO">Остало</MenuItem>
                </Select>
              </FormControl>
              <TextField
                label="Садржај"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                required
                multiline
                rows={8}
                fullWidth
              />
              <ImageUpload
                label="Отпреми слику"
                folder="news"
                value={formData.coverImageUrl}
                onChange={(url) => setFormData((prev) => ({ ...prev, coverImageUrl: url }))}
                onUploadingChange={setUploading}
              />
              <TextField
                label="URL Слике (опционално)"
                value={formData.coverImageUrl}
                onChange={(e) => setFormData({ ...formData, coverImageUrl: e.target.value })}
                fullWidth
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Откажи</Button>
            <Button type="submit" variant="contained" disabled={uploading || createMutation.isPending || updateMutation.isPending}>
              {editingNews ? 'Сачувај' : 'Креирај'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}

export default NewsAdmin


'use client'

import { useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { Box, Typography, Paper, CircularProgress, Alert } from '@mui/material'
import { newsApi } from '../api/news'
import { format } from 'date-fns'
import ShareButtons from '../components/ShareButtons'

const NewsDetail = () => {
  const params = useParams()
  const id = params?.id as string | undefined

  const { data: news, isLoading, error } = useQuery({
    queryKey: ['news', id],
    queryFn: () => newsApi.getById(id!),
    enabled: !!id,
  })

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  if (error || !news) {
    return <Alert severity="error">Вест није пронађена</Alert>
  }

  return (
    <Box>
      <Paper elevation={2} sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
        <Typography 
          variant="h4" 
          component="h1" 
          gutterBottom
          sx={{ fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' } }}
        >
          {news.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          {format(new Date(news.createdAt), 'dd.MM.yyyy')}
        </Typography>
        <Typography
          variant="body1"
          sx={{ mt: 3, whiteSpace: 'pre-wrap' }}
          component="div"
        >
          {news.content}
        </Typography>
        <ShareButtons path={`/news/${news.id}`} />
      </Paper>
    </Box>
  )
}

export default NewsDetail


'use client'

import { useQuery } from '@tanstack/react-query'
import { Box, Typography, Card, CardContent, Grid, Link, CircularProgress, Chip } from '@mui/material'
import NextLink from 'next/link'
import { newsApi } from '../api/news'
import { format } from 'date-fns'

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

const getCategoryColor = (category?: string) => {
  switch (category) {
    case 'TURNIRI':
      return { bgcolor: '#FFD700', color: '#000' }
    case 'POSETE':
      return { bgcolor: '#4CAF50', color: '#FFFFFF' }
    case 'OSTALO':
      return { bgcolor: '#9E9E9E', color: '#FFFFFF' }
    default:
      return { bgcolor: '#9E9E9E', color: '#FFFFFF' }
  }
}

const News = () => {
  const { data: news, isLoading } = useQuery({
    queryKey: ['news'],
    queryFn: newsApi.getAll,
  })

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Typography 
        variant="h4" 
        component="h1" 
        gutterBottom
        sx={{ fontSize: { xs: '1.75rem', sm: '2rem', md: '2.5rem' } }}
      >
        News & Announcements
      </Typography>
      {!news || news.length === 0 ? (
        <Typography color="text.secondary">No news available</Typography>
      ) : (
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {news.map((item) => (
            <Grid item xs={12} md={6} key={item.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="h5" component="h3" gutterBottom sx={{ flexGrow: 1 }}>
                      {item.title}
                    </Typography>
                    {item.category && (
                      <Chip
                        label={getCategoryLabel(item.category)}
                        size="small"
                        sx={{
                          ...getCategoryColor(item.category),
                          fontWeight: 'bold',
                          ml: 1,
                        }}
                      />
                    )}
                  </Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {format(new Date(item.createdAt), 'MMMM dd, yyyy')}
                  </Typography>
                  <Typography variant="body1" sx={{ mt: 2, mb: 2 }}>
                    {item.content.length > 200
                      ? `${item.content.substring(0, 200)}...`
                      : item.content}
                  </Typography>
                  <Link
                    component={NextLink}
                    href={`/news/${item.id}`}
                    variant="body2"
                  >
                    Read more →
                  </Link>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  )
}

export default News


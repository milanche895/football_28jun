'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Box, Typography, Card, CardContent, Grid, Link, CircularProgress, Chip } from '@mui/material'
import FilterBar from '../components/FilterBar'
import { matchesSearch } from '../lib/search'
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
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const { data: news, isLoading } = useQuery({
    queryKey: ['news'],
    queryFn: newsApi.getAll,
  })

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
      <Typography 
        variant="h4" 
        component="h1" 
        gutterBottom
        sx={{ fontSize: { xs: '1.75rem', sm: '2rem', md: '2.5rem' } }}
      >
        Новости
      </Typography>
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
        <Typography color="text.secondary">{allNews.length ? 'Нема вести за овај приказ' : 'Тренутно нема новости'}</Typography>
      ) : (
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {visibleNews.map((item) => (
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
                    {format(new Date(item.createdAt), 'dd.MM.yyyy')}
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
                    Прочитај више →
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


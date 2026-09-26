'use client'

import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Link,
  Avatar,
  Chip,
  Container,
  CircularProgress,
  Button,
  Paper,
  IconButton,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import NextLink from 'next/link'
import { SportsSoccer, People, Article, Facebook, ArrowBack, ArrowForward } from '@mui/icons-material'
import { newsApi } from '../api/news'
import { playersApi } from '../api/players'
import { format } from 'date-fns'

const Home = () => {
  const theme = useTheme()
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'))
  const [playersToShow, setPlayersToShow] = useState(2)
  const [carouselIndex, setCarouselIndex] = useState({
    TURNIRI: 0,
    POSETE: 0,
    OSTALO: 0,
  })
  
  const { data: news, isLoading: newsLoading } = useQuery({
    queryKey: ['news'],
    queryFn: newsApi.getAll,
  })

  const { data: players, isLoading: playersLoading } = useQuery({
    queryKey: ['players'],
    queryFn: playersApi.getAll,
  })

  const activePlayers = players?.filter(p => p.isActive) || []
  const displayedPlayers = activePlayers.slice(0, playersToShow)
  const hasMorePlayers = activePlayers.length > playersToShow
  
  // Group news by category - show all news for carousel
  const newsByCategory = {
    TURNIRI: news?.filter(n => n.category === 'TURNIRI') || [],
    POSETE: news?.filter(n => n.category === 'POSETE') || [],
    OSTALO: news?.filter(n => n.category === 'OSTALO' || !n.category) || [],
  }

  const itemsPerPage = isDesktop ? 3 : 1 // Number of items to show per carousel page

  // Reset carousel index when screen size changes
  useEffect(() => {
    setCarouselIndex({
      TURNIRI: 0,
      POSETE: 0,
      OSTALO: 0,
    })
  }, [isDesktop])

  const handleCarouselNext = (category: 'TURNIRI' | 'POSETE' | 'OSTALO') => {
    const totalItems = newsByCategory[category].length
    const maxIndex = Math.max(0, totalItems - itemsPerPage)
    setCarouselIndex(prev => ({
      ...prev,
      [category]: Math.min(prev[category] + 1, maxIndex),
    }))
  }

  const handleCarouselPrev = (category: 'TURNIRI' | 'POSETE' | 'OSTALO') => {
    setCarouselIndex(prev => ({
      ...prev,
      [category]: Math.max(0, prev[category] - 1),
    }))
  }

  const getVisibleItems = (category: 'TURNIRI' | 'POSETE' | 'OSTALO') => {
    const items = newsByCategory[category]
    const startIndex = carouselIndex[category]
    return items.slice(startIndex, startIndex + itemsPerPage)
  }

  const canGoNext = (category: 'TURNIRI' | 'POSETE' | 'OSTALO') => {
    return carouselIndex[category] < newsByCategory[category].length - itemsPerPage
  }

  const canGoPrev = (category: 'TURNIRI' | 'POSETE' | 'OSTALO') => {
    return carouselIndex[category] > 0
  }
  
  const getCategoryLabel = (category: string) => {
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
  
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'TURNIRI':
        return '🏆'
      case 'POSETE':
        return '✈️'
      case 'OSTALO':
        return '📰'
      default:
        return '📰'
    }
  }

  // Logo component with image
  const ClubLogo = () => (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        mb: { xs: 2, md: 3 },
      }}
    >
      <Box
        component="img"
        src="/logo.png"
        alt="Фудбалска Школа 28. Јун Logo"
        sx={{
          width: { xs: 180, sm: 250, md: 320 },
          height: 'auto',
          maxWidth: '100%',
          objectFit: 'contain',
          filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))',
        }}
      />
    </Box>
  )

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #003366 0%, #004080 50%, #FFFFFF 50%, #FFFFFF 100%)',
          py: { xs: 5, md: 8 },
          mb: 6,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '20px',
            background: 'repeating-linear-gradient(90deg, #228B22 0%, #228B22 50%, #32CD32 50%, #32CD32 100%)',
            backgroundSize: '40px 20px',
          },
        }}
      >
        <Container maxWidth="lg">
          <Box 
            sx={{ 
              textAlign: 'center', 
              color: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: { xs: 2, md: 3 },
            }}
          >
                        <Box sx={{ width: '100%', maxWidth: '800px' }}>
              <Typography
                variant="h2"
                component="h1"
                sx={{
                  fontWeight: 'bold',
                  mb: 1,
                  textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
                  fontSize: { xs: '1.75rem', sm: '2.5rem', md: '3.5rem' },
                  lineHeight: 1.2,
                }}
              >
                Школа Фудбала 28. Јун
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  mb: 4,
                  textShadow: '1px 1px 2px rgba(0,0,0,0.3)',
                  fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem' },
                  fontWeight: 400,
                }}
              >
                Грачаница
              </Typography>
            </Box>
            <ClubLogo />
            <Box 
              sx={{ 
                display: 'flex', 
                gap: 2, 
                justifyContent: 'center', 
                flexWrap: 'wrap',
                mt: 1,
              }}
            >
              <Button
                variant="outlined"
                size="large"
                href="https://www.facebook.com/28JunGracanica"
                target="_blank"
                rel="noopener noreferrer"
                startIcon={<Facebook />}
                sx={{
                  borderColor: '#FFFFFF',
                  color: '#FFFFFF',
                  px: 4,
                  py: 1.5,
                  fontSize: { xs: '0.9rem', sm: '1rem' },
                  fontWeight: 'bold',
                  '&:hover': {
                    borderColor: '#FFFFFF',
                    bgcolor: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                Facebook
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg">
        {/* Players Section */}
        <Box sx={{ mb: 6 }}>
          <Box 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              mb: 5,
              justifyContent: 'center',
            }}
          >
            <People sx={{ fontSize: { xs: 32, sm: 40 }, color: '#003366', mr: 2 }} />
            <Typography 
              variant="h4" 
              component="h2" 
              sx={{ 
                fontWeight: 'bold', 
                color: '#003366',
                fontSize: { xs: '1.75rem', sm: '2rem', md: '2.5rem' },
              }}
            >
              Наши Играчи
            </Typography>
          </Box>

          {playersLoading ? (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
              <CircularProgress />
            </Box>
          ) : activePlayers.length === 0 ? (
            <Typography color="text.secondary" textAlign="center" py={4}>
              Тренутно нема активних играча
            </Typography>
          ) : (
            <Grid container spacing={3}>
              {displayedPlayers.map((player) => (
                <Grid item xs={6} sm={4} md={3} key={player.id}>
                  <Card
                    sx={{
                      height: '100%',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 6,
                      },
                      border: '2px solid #E0E0E0',
                    }}
                  >
                    <CardContent sx={{ textAlign: 'center', p: 2 }}>
                      <Avatar
                        sx={{
                          width: { xs: 60, sm: 80 },
                          height: { xs: 60, sm: 80 },
                          mx: 'auto',
                          mb: 1,
                          bgcolor: '#003366',
                          fontSize: { xs: '1.5rem', sm: '2rem' },
                        }}
                      >
                        {player.firstName[0]}
                        {player.lastName[0]}
                      </Avatar>
                      <Typography variant="h6" component="h3" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                        {player.firstName} {player.lastName}
      </Typography>
                      {player.position && (
                        <Chip
                          label={player.position}
                          size="small"
                          sx={{
                            bgcolor: '#DC143C',
                            color: '#FFFFFF',
                            fontWeight: 'bold',
                            mb: 1,
                          }}
                        />
                      )}
                      <Typography variant="body2" color="text.secondary">
                        {format(new Date(player.dateOfBirth), 'dd.MM.yyyy')}
      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {hasMorePlayers && (
            <Box sx={{ textAlign: 'center', mt: 4 }}>
              <Button
                variant="outlined"
                onClick={() => setPlayersToShow(playersToShow + 4)}
                size="large"
                sx={{
                  borderColor: '#003366',
                  color: '#003366',
                  '&:hover': {
                    borderColor: '#003366',
                    bgcolor: 'rgba(0, 51, 102, 0.1)',
                  },
                }}
              >
                Погледај остале играче →
              </Button>
            </Box>
          )}
        </Box>

        {/* News Sections by Category */}
        <Box sx={{ mb: 6 }}>
          <Box 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              mb: 5,
              justifyContent: 'center',
            }}
          >
            <Article sx={{ fontSize: { xs: 32, sm: 40 }, color: '#003366', mr: 2 }} />
            <Typography 
              variant="h4" 
              component="h2" 
              sx={{ 
                fontWeight: 'bold', 
                color: '#003366',
                fontSize: { xs: '1.75rem', sm: '2rem', md: '2.5rem' },
              }}
            >
              Новости
            </Typography>
          </Box>

          {newsLoading ? (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
              <CircularProgress />
            </Box>
          ) : (
            <>
              {/* Turniri Section */}
              {newsByCategory.TURNIRI.length > 0 && (
                <Box sx={{ mb: 6 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                    <Typography variant="h5" component="h3" sx={{ fontWeight: 'bold', color: '#003366', mr: 2 }}>
                      {getCategoryIcon('TURNIRI')} {getCategoryLabel('TURNIRI')}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton
                        onClick={() => handleCarouselPrev('TURNIRI')}
                        disabled={!canGoPrev('TURNIRI')}
                        size="small"
                        sx={{
                          bgcolor: '#003366',
                          color: '#FFFFFF',
                          '&:hover': { bgcolor: '#004080' },
                          '&.Mui-disabled': { bgcolor: '#E0E0E0', color: '#9E9E9E' },
                          fontSize: { xs: '1rem', sm: '1.5rem' },
                        }}
                      >
                        <ArrowBack fontSize="small" />
                      </IconButton>
                      <IconButton
                        onClick={() => handleCarouselNext('TURNIRI')}
                        disabled={!canGoNext('TURNIRI')}
                        size="small"
                        sx={{
                          bgcolor: '#003366',
                          color: '#FFFFFF',
                          '&:hover': { bgcolor: '#004080' },
                          '&.Mui-disabled': { bgcolor: '#E0E0E0', color: '#9E9E9E' },
                          fontSize: { xs: '1rem', sm: '1.5rem' },
                        }}
                      >
                        <ArrowForward fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                  <Grid container spacing={3}>
                    {getVisibleItems('TURNIRI').map((item) => (
                      <Grid item xs={12} md={4} key={item.id}>
                        <Card
                          sx={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            '&:hover': {
                              transform: 'translateY(-4px)',
                              boxShadow: 6,
                            },
                            border: '2px solid #E0E0E0',
                          }}
                        >
                          {item.coverImageUrl ? (
                            <CardMedia
                              component="img"
                              height="200"
                              image={item.coverImageUrl}
                              alt={item.title}
                              sx={{ objectFit: 'cover' }}
                            />
                          ) : (
                            <Box
                              sx={{
                                height: 200,
                                background: 'linear-gradient(135deg, #003366 0%, #DC143C 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <SportsSoccer sx={{ fontSize: 80, color: '#FFFFFF', opacity: 0.5 }} />
                            </Box>
                          )}
                          <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                            <Chip
                              label={getCategoryLabel('TURNIRI')}
                              size="small"
                              sx={{
                                bgcolor: '#FFD700',
                                color: '#000',
                                fontWeight: 'bold',
                                mb: 1,
                                alignSelf: 'flex-start',
                              }}
                            />
                            <Typography
                              variant="h6"
                              component="h3"
                              sx={{
                                fontWeight: 'bold',
                                mb: 1,
                                color: '#003366',
                                minHeight: '3em',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {item.title}
                            </Typography>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ mb: 2 }}
                            >
                              {format(new Date(item.createdAt), 'dd.MM.yyyy')}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{
                                mb: 2,
                                flexGrow: 1,
                                display: '-webkit-box',
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {item.content}
                            </Typography>
                            <Link
                              component={NextLink}
                              href={`/news/${item.id}`}
                              sx={{
                                color: '#DC143C',
                                fontWeight: 'bold',
                                textDecoration: 'none',
                                '&:hover': { textDecoration: 'underline' },
                              }}
                            >
                              Прочитај више →
                            </Link>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}

              {/* Posete Section */}
              {newsByCategory.POSETE.length > 0 && (
                <Box sx={{ mb: 6 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                    <Typography variant="h5" component="h3" sx={{ fontWeight: 'bold', color: '#003366', mr: 2 }}>
                      {getCategoryIcon('POSETE')} {getCategoryLabel('POSETE')}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton
                        onClick={() => handleCarouselPrev('POSETE')}
                        disabled={!canGoPrev('POSETE')}
                        size="small"
                        sx={{
                          bgcolor: '#003366',
                          color: '#FFFFFF',
                          '&:hover': { bgcolor: '#004080' },
                          '&.Mui-disabled': { bgcolor: '#E0E0E0', color: '#9E9E9E' },
                          fontSize: { xs: '1rem', sm: '1.5rem' },
                        }}
                      >
                        <ArrowBack fontSize="small" />
                      </IconButton>
                      <IconButton
                        onClick={() => handleCarouselNext('POSETE')}
                        disabled={!canGoNext('POSETE')}
                        size="small"
                        sx={{
                          bgcolor: '#003366',
                          color: '#FFFFFF',
                          '&:hover': { bgcolor: '#004080' },
                          '&.Mui-disabled': { bgcolor: '#E0E0E0', color: '#9E9E9E' },
                          fontSize: { xs: '1rem', sm: '1.5rem' },
                        }}
                      >
                        <ArrowForward fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                  <Grid container spacing={3}>
                    {getVisibleItems('POSETE').map((item) => (
                      <Grid item xs={12} md={4} key={item.id}>
                        <Card
                          sx={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            '&:hover': {
                              transform: 'translateY(-4px)',
                              boxShadow: 6,
                            },
                            border: '2px solid #E0E0E0',
                          }}
                        >
                          {item.coverImageUrl ? (
                            <CardMedia
                              component="img"
                              height="200"
                              image={item.coverImageUrl}
                              alt={item.title}
                              sx={{ objectFit: 'cover' }}
                            />
                          ) : (
                            <Box
                              sx={{
                                height: 200,
                                background: 'linear-gradient(135deg, #003366 0%, #DC143C 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <SportsSoccer sx={{ fontSize: 80, color: '#FFFFFF', opacity: 0.5 }} />
                            </Box>
                          )}
                          <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                            <Chip
                              label={getCategoryLabel('POSETE')}
                              size="small"
                              sx={{
                                bgcolor: '#4CAF50',
                                color: '#FFFFFF',
                                fontWeight: 'bold',
                                mb: 1,
                                alignSelf: 'flex-start',
                              }}
                            />
                            <Typography
                              variant="h6"
                              component="h3"
                              sx={{
                                fontWeight: 'bold',
                                mb: 1,
                                color: '#003366',
                                minHeight: '3em',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {item.title}
                            </Typography>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ mb: 2 }}
                            >
                              {format(new Date(item.createdAt), 'dd.MM.yyyy')}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{
                                mb: 2,
                                flexGrow: 1,
                                display: '-webkit-box',
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {item.content}
                            </Typography>
                            <Link
                              component={NextLink}
                              href={`/news/${item.id}`}
                              sx={{
                                color: '#DC143C',
                                fontWeight: 'bold',
                                textDecoration: 'none',
                                '&:hover': { textDecoration: 'underline' },
                              }}
                            >
                              Прочитај више →
                            </Link>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}

              {/* Ostalo Section */}
              {newsByCategory.OSTALO.length > 0 && (
                <Box sx={{ mb: 6 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                    <Typography variant="h5" component="h3" sx={{ fontWeight: 'bold', color: '#003366', mr: 2 }}>
                      {getCategoryIcon('OSTALO')} {getCategoryLabel('OSTALO')}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton
                        onClick={() => handleCarouselPrev('OSTALO')}
                        disabled={!canGoPrev('OSTALO')}
                        size="small"
                        sx={{
                          bgcolor: '#003366',
                          color: '#FFFFFF',
                          '&:hover': { bgcolor: '#004080' },
                          '&.Mui-disabled': { bgcolor: '#E0E0E0', color: '#9E9E9E' },
                          fontSize: { xs: '1rem', sm: '1.5rem' },
                        }}
                      >
                        <ArrowBack fontSize="small" />
                      </IconButton>
                      <IconButton
                        onClick={() => handleCarouselNext('OSTALO')}
                        disabled={!canGoNext('OSTALO')}
                        size="small"
                        sx={{
                          bgcolor: '#003366',
                          color: '#FFFFFF',
                          '&:hover': { bgcolor: '#004080' },
                          '&.Mui-disabled': { bgcolor: '#E0E0E0', color: '#9E9E9E' },
                          fontSize: { xs: '1rem', sm: '1.5rem' },
                        }}
                      >
                        <ArrowForward fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                  <Grid container spacing={3}>
                    {getVisibleItems('OSTALO').map((item) => (
                      <Grid item xs={12} md={4} key={item.id}>
                        <Card
                          sx={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            '&:hover': {
                              transform: 'translateY(-4px)',
                              boxShadow: 6,
                            },
                            border: '2px solid #E0E0E0',
                          }}
                        >
                          {item.coverImageUrl ? (
                            <CardMedia
                              component="img"
                              height="200"
                              image={item.coverImageUrl}
                              alt={item.title}
                              sx={{ objectFit: 'cover' }}
                            />
                          ) : (
                            <Box
                              sx={{
                                height: 200,
                                background: 'linear-gradient(135deg, #003366 0%, #DC143C 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <SportsSoccer sx={{ fontSize: 80, color: '#FFFFFF', opacity: 0.5 }} />
                            </Box>
                          )}
                          <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                            <Chip
                              label={getCategoryLabel('OSTALO')}
                              size="small"
                              sx={{
                                bgcolor: '#9E9E9E',
                                color: '#FFFFFF',
                                fontWeight: 'bold',
                                mb: 1,
                                alignSelf: 'flex-start',
                              }}
                            />
                            <Typography
                              variant="h6"
                              component="h3"
                              sx={{
                                fontWeight: 'bold',
                                mb: 1,
                                color: '#003366',
                                minHeight: '3em',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {item.title}
                            </Typography>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ mb: 2 }}
                            >
                              {format(new Date(item.createdAt), 'dd.MM.yyyy')}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{
                                mb: 2,
                                flexGrow: 1,
                                display: '-webkit-box',
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {item.content}
                    </Typography>
                    <Link
                      component={NextLink}
                      href={`/news/${item.id}`}
                              sx={{
                                color: '#DC143C',
                                fontWeight: 'bold',
                                textDecoration: 'none',
                                '&:hover': { textDecoration: 'underline' },
                              }}
                            >
                              Прочитај више →
                    </Link>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
                </Box>
              )}

              {(newsByCategory.TURNIRI.length === 0 && 
                newsByCategory.POSETE.length === 0 && 
                newsByCategory.OSTALO.length === 0) && (
                <Typography color="text.secondary" textAlign="center" py={4}>
                  Тренутно нема новости
                </Typography>
              )}

              {(newsByCategory.TURNIRI.length > 0 || 
                newsByCategory.POSETE.length > 0 || 
                newsByCategory.OSTALO.length > 0) && (
                <Box sx={{ textAlign: 'center', mt: 4 }}>
                  <Button
                    variant="outlined"
                    component={NextLink}
                    href="/news"
                    size="large"
                    sx={{
                      borderColor: '#003366',
                      color: '#003366',
                      '&:hover': {
                        borderColor: '#003366',
                        bgcolor: 'rgba(0, 51, 102, 0.1)',
                      },
                    }}
                  >
                    Погледај све новости →
                  </Button>
                </Box>
              )}
            </>
          )}
        </Box>

        {/* Stats Section */}
        <Paper
          elevation={3}
          sx={{
            p: { xs: 3, sm: 4 },
            mb: 6,
            background: 'linear-gradient(135deg, #003366 0%, #004080 100%)',
            color: '#FFFFFF',
          }}
        >
          <Grid container spacing={4} textAlign="center">
            <Grid item xs={12} sm={4}>
              <People sx={{ fontSize: { xs: 48, sm: 60 }, mb: 2 }} />
              <Typography 
                variant="h3" 
                sx={{ 
                  fontWeight: 'bold', 
                  mb: 1,
                  fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                }}
              >
                {activePlayers.length}
              </Typography>
              <Typography variant="h6" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                Активних Играча
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Article sx={{ fontSize: { xs: 48, sm: 60 }, mb: 2 }} />
              <Typography 
                variant="h3" 
                sx={{ 
                  fontWeight: 'bold', 
                  mb: 1,
                  fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                }}
              >
                {news?.length || 0}
              </Typography>
              <Typography variant="h6" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                Новости
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <SportsSoccer sx={{ fontSize: { xs: 48, sm: 60 }, mb: 2 }} />
              <Typography 
                variant="h3" 
                sx={{ 
                  fontWeight: 'bold', 
                  mb: 1,
                  fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                }}
              >
                28. Јун
              </Typography>
              <Typography variant="h6" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                Година Оснивања
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </Box>
  )
}

export default Home

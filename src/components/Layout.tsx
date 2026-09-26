'use client'

import { ReactNode, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Menu as MenuIcon } from '@mui/icons-material'
import { useAuth } from '../contexts/AuthContext'

interface LayoutProps {
  children: ReactNode
}

const Layout = ({ children }: LayoutProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, logout, user } = useAuth()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    router.push('/login')
    setMobileOpen(false)
  }

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const isAdmin = user?.role === 'ADMIN'

  const menuItems = !isAuthenticated
    ? [
        { label: 'Почетна', path: '/' },
        { label: 'Новости', path: '/news' },
        { label: 'Пријава', path: '/login' },
        { label: 'Регистрација', path: '/register' },
      ]
    : [
        { label: 'Почетна', path: '/' },
        ...(isAdmin
          ? [
              { label: 'Контролна Табла', path: '/dashboard' },
              { label: 'Играчи', path: '/players' },
              { label: 'Чланарине', path: '/fees' },
              { label: 'Управљање Новостима', path: '/news-admin' },
            ]
          : [{ label: 'Новости', path: '/news' }]),
      ]

  const drawer = (
    <Box sx={{ textAlign: 'center' }}>
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              onClick={() => {
                router.push(item.path)
                setMobileOpen(false)
              }}
              selected={pathname === item.path}
              sx={{
                textAlign: 'center',
                '&.Mui-selected': {
                  bgcolor: 'rgba(0, 51, 102, 0.1)',
                },
              }}
            >
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
        {isAuthenticated && (
          <ListItem disablePadding>
            <ListItemButton
              onClick={handleLogout}
              sx={{
                textAlign: 'center',
                color: 'error.main',
              }}
            >
              <ListItemText primary="Одјава" />
            </ListItemButton>
          </ListItem>
        )}
      </List>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar 
        position="static"
        sx={{
          background: 'linear-gradient(135deg, #003366 0%, #004080 100%)',
          boxShadow: 3,
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography
            variant="h6"
            component="div"
            sx={{ 
              flexGrow: 1, 
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: { xs: '0.9rem', sm: '1rem', md: '1.25rem' },
            }}
            onClick={() => router.push('/')}
          >
            🏆 {isMobile ? '28. Јун' : 'Фудбалска Школа 28. Јун'}
          </Typography>
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
            {!isAuthenticated ? (
              <>
                <Button color="inherit" onClick={() => router.push('/')} size="small">
                  Почетна
                </Button>
                <Button color="inherit" onClick={() => router.push('/news')} size="small">
                  Новости
                </Button>
                <Button color="inherit" onClick={() => router.push('/login')} size="small">
                  Пријава
                </Button>
                <Button color="inherit" onClick={() => router.push('/register')} size="small">
                  Регистрација
                </Button>
              </>
            ) : (
              <>
                <Button color="inherit" onClick={() => router.push('/')} size="small">
                  Почетна
                </Button>
                {!isAdmin && (
                  <Button color="inherit" onClick={() => router.push('/news')} size="small">
                    Новости
                  </Button>
                )}
                {isAdmin && (
                  <>
                    <Button
                      color="inherit"
                      onClick={() => router.push('/dashboard')}
                      variant={pathname === '/dashboard' ? 'outlined' : 'text'}
                      size="small"
                      sx={{
                        '&.MuiButton-outlined': {
                          borderColor: '#FFFFFF',
                          bgcolor: 'rgba(255,255,255,0.1)',
                        },
                      }}
                    >
                      Контролна Табла
                    </Button>
                    <Button
                      color="inherit"
                      onClick={() => router.push('/players')}
                      variant={pathname === '/players' ? 'outlined' : 'text'}
                      size="small"
                      sx={{
                        '&.MuiButton-outlined': {
                          borderColor: '#FFFFFF',
                          bgcolor: 'rgba(255,255,255,0.1)',
                        },
                      }}
                    >
                      Играчи
                    </Button>
                    <Button
                      color="inherit"
                      onClick={() => router.push('/fees')}
                      variant={pathname === '/fees' ? 'outlined' : 'text'}
                      size="small"
                      sx={{
                        '&.MuiButton-outlined': {
                          borderColor: '#FFFFFF',
                          bgcolor: 'rgba(255,255,255,0.1)',
                        },
                      }}
                    >
                      Чланарине
                    </Button>
                    <Button
                      color="inherit"
                      onClick={() => router.push('/news-admin')}
                      variant={pathname === '/news-admin' ? 'outlined' : 'text'}
                      size="small"
                      sx={{
                        '&.MuiButton-outlined': {
                          borderColor: '#FFFFFF',
                          bgcolor: 'rgba(255,255,255,0.1)',
                        },
                      }}
                    >
                      Управљање Новостима
                    </Button>
                  </>
                )}
                <Button color="inherit" onClick={handleLogout} size="small">
                  Одјава
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>
      <Box component="nav">
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile.
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 280 },
          }}
        >
          {drawer}
        </Drawer>
      </Box>
      <Container 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          py: { xs: 2, sm: 3, md: 4 },
          px: { xs: 1, sm: 2, md: 3 },
        }}
      >
        {children}
      </Container>
    </Box>
  )
}

export default Layout


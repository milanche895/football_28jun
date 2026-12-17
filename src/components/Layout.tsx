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
  Menu,
  MenuItem,
} from '@mui/material'
import { Facebook, Instagram, KeyboardArrowDown, Menu as MenuIcon } from '@mui/icons-material'
import { useAuth } from '../contexts/AuthContext'
import { isCoachingStaff, isStaffRole, landingPath } from '../lib/roles'
import { disablePush } from '../lib/pwaClient'

interface LayoutProps {
  children: ReactNode
}

const NAVY = '#0C2E66'
const GREEN = '#1E9B45'
const INK = '#152033'

const FACEBOOK = 'https://www.facebook.com/28JunGracanica'
const INSTAGRAM = 'https://www.instagram.com/skolafudbala28jun/'
const VIBER_NUMBER = '+381649826686'

const publicLinks = [
  { label: 'Почетна', href: '/' },
  { label: 'О нама', href: '/#o-nama' },
  { label: 'Тренинзи', href: '/#treninzi' },
  { label: 'Новости и турнири', href: '/#vesti' },
  { label: 'Контакт', href: '/#kontakt' },
]

const greenButtonSx = {
  bgcolor: GREEN,
  color: '#fff',
  fontWeight: 800,
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
  borderRadius: '10px',
  px: 2.4,
  py: 1,
  fontSize: '0.78rem',
  boxShadow: 'none',
  whiteSpace: 'nowrap',
  '&:hover': { bgcolor: '#17853A', boxShadow: 'none' },
} as const

const Layout = ({ children }: LayoutProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, logout, user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [accountAnchor, setAccountAnchor] = useState<null | HTMLElement>(null)

  const isHome = pathname === '/'
  const isAdmin = user?.role === 'ADMIN'
  const isParent = user?.role === 'PARENT'
  const isCoach = isCoachingStaff(user?.role)
  const isClubStaff = isStaffRole(user?.role) && !isCoach

  const accountLinks = isAuthenticated && isClubStaff ? [{ label: 'Клуб', path: '/klub' }] : []

  const cta = !isAuthenticated
    ? { label: 'Пријави дете', path: '/register' }
    : {
        label: isParent ? 'Мој портал' : isAdmin ? 'Контролна табла' : isCoach ? 'Тренер' : 'Клуб',
        path: landingPath(user?.role),
      }

  const go = (path: string) => {
    setMobileOpen(false)
    setAccountAnchor(null)
    if (path.startsWith('/#') && pathname === '/') {
      const id = path.slice(2)
      // Отворен мобилни мени закључава скрол, па се чека да се прво затвори.
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), mobileOpen ? 300 : 0)
      return
    }
    router.push(path)
  }

  const handleLogout = async () => {
    // Пре одјаве, док токен још важи: овај уређај више не прима обавештења.
    await disablePush()
    logout()
    setMobileOpen(false)
    setAccountAnchor(null)
    router.push('/login')
  }

  const linkSx = (href: string) => {
    const active = href === '/' ? pathname === '/' : href.startsWith('/#') ? false : pathname === href
    return {
      color: active ? NAVY : INK,
      fontWeight: active ? 800 : 550,
      fontSize: '0.92rem',
      textTransform: 'none',
      minWidth: 0,
      px: 1.15,
      '&:hover': { bgcolor: 'transparent', color: NAVY },
    } as const
  }

  const drawer = (
    <Box sx={{ pt: 1 }}>
      <List>
        {publicLinks.map((item) => (
          <ListItem key={item.href} disablePadding>
            <ListItemButton onClick={() => go(item.href)} selected={pathname === item.href}>
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
        {accountLinks.map((item) => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton onClick={() => go(item.path)} selected={pathname === item.path}>
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
        {!isAuthenticated && (
          <ListItem disablePadding>
            <ListItemButton onClick={() => go('/login')}>
              <ListItemText primary="Пријава" />
            </ListItemButton>
          </ListItem>
        )}
        {isAuthenticated && (
          <ListItem disablePadding>
            <ListItemButton onClick={handleLogout}>
              <ListItemText primary={isParent || isCoach || isAdmin ? 'Одјави се' : 'Одјава'} sx={{ color: '#B42318' }} />
            </ListItemButton>
          </ListItem>
        )}
        <ListItem>
          <Button fullWidth onClick={() => go(cta.path)} sx={greenButtonSx}>
            {cta.label}
          </Button>
        </ListItem>
      </List>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: '#F4F7FB' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: '#fff',
          color: INK,
          borderBottom: '1px solid #E6EDF4',
        }}
      >
        <Container maxWidth="lg" disableGutters sx={{ px: { xs: 1.5, md: 3 } }}>
          <Toolbar disableGutters sx={{ minHeight: { xs: 68, md: 78 } }}>
            <IconButton
              aria-label="отвори мени"
              edge="start"
              onClick={() => setMobileOpen(true)}
              sx={{ mr: 1, display: { lg: 'none' }, color: NAVY }}
            >
              <MenuIcon />
            </IconButton>
            <Box
              onClick={() => go('/')}
              sx={{ display: 'flex', alignItems: 'center', gap: 1.25, cursor: 'pointer', mr: 2 }}
            >
              <Box
                component="img"
                src="/logo.png"
                alt="Школа Фудбала 28. Јун"
                sx={{ width: { xs: 46, md: 54 }, height: { xs: 46, md: 54 }, objectFit: 'contain' }}
              />
              <Box sx={{ lineHeight: 1.1 }}>
                <Typography sx={{ fontWeight: 800, color: NAVY, fontSize: { xs: 14, md: 16 }, lineHeight: 1.15 }}>
                  Школа Фудбала
                </Typography>
                <Typography sx={{ fontWeight: 700, color: NAVY, fontSize: { xs: 12, md: 13 }, lineHeight: 1.15 }}>
                  28. Јун
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center', flexGrow: 1, justifyContent: 'center' }}>
              {publicLinks.map((item) => (
                <Button key={item.href} onClick={() => go(item.href)} sx={linkSx(item.href)}>
                  {item.label}
                </Button>
              ))}
            </Box>

            <Box sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center', gap: 1, ml: 'auto' }}>
              {!isAuthenticated ? (
                <Button onClick={() => go('/login')} sx={{ ...linkSx('/login'), color: '#5E6A7A' }}>
                  Пријава
                </Button>
              ) : isParent || isCoach || isAdmin ? (
                <Button
                  onClick={handleLogout}
                  variant="outlined"
                  sx={{
                    color: NAVY,
                    borderColor: '#D5DEE8',
                    fontWeight: 700,
                    textTransform: 'none',
                    borderRadius: '10px',
                    px: 2,
                    py: 1,
                    whiteSpace: 'nowrap',
                    '&:hover': { borderColor: NAVY, bgcolor: 'transparent' },
                  }}
                >
                  Одјави се
                </Button>
              ) : (
                <>
                  <Button
                    onClick={(event) => setAccountAnchor(event.currentTarget)}
                    endIcon={<KeyboardArrowDown />}
                    sx={{ color: NAVY, fontWeight: 700, textTransform: 'none' }}
                  >
                    Налог
                  </Button>
                  <Menu
                    anchorEl={accountAnchor}
                    open={Boolean(accountAnchor)}
                    onClose={() => setAccountAnchor(null)}
                  >
                    {accountLinks.map((item) => (
                      <MenuItem key={item.path} selected={pathname === item.path} onClick={() => go(item.path)}>
                        {item.label}
                      </MenuItem>
                    ))}
                    <MenuItem onClick={handleLogout}>Одјава</MenuItem>
                  </Menu>
                </>
              )}
              <Button onClick={() => go(cta.path)} sx={greenButtonSx}>
                {cta.label}
              </Button>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 280 },
        }}
      >
        {drawer}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1 }}>
        {isHome ? (
          children
        ) : (
          <Container
            sx={{
              py: { xs: 2, sm: 3, md: 4 },
              px: { xs: 1.5, sm: 2, md: 3 },
            }}
          >
            {children}
          </Container>
        )}
      </Box>

      <Box component="footer" id="kontakt" sx={{ bgcolor: NAVY, color: '#fff', mt: 'auto' }}>
        <Container maxWidth="lg" sx={{ py: { xs: 5, md: 6 } }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1.4fr 1fr 1fr 0.8fr' },
              gap: 4,
            }}
          >
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.5 }}>
                <Box component="img" src="/logo.png" alt="" sx={{ width: 48, height: 48, objectFit: 'contain' }} />
                <Box>
                  <Typography sx={{ fontWeight: 800, lineHeight: 1.15 }}>Школа Фудбала</Typography>
                  <Typography sx={{ fontWeight: 700, color: '#8FDBA8', lineHeight: 1.15 }}>28. Јун</Typography>
                </Box>
              </Box>
              <Typography sx={{ color: 'rgba(255,255,255,0.78)', maxWidth: 280, lineHeight: 1.6 }}>
                Спорт. Дружење. Развој. Школа фудбала за децу из Грачанице.
              </Typography>
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Брзи линкови</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.5 }}>
                {publicLinks.map((item) => (
                  <Button
                    key={item.href}
                    onClick={() => go(item.href)}
                    sx={{ color: 'rgba(255,255,255,0.82)', textTransform: 'none', px: 0, justifyContent: 'flex-start', minWidth: 0 }}
                  >
                    {item.label}
                  </Button>
                ))}
              </Box>
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Контакт</Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.82)', lineHeight: 1.7 }}>
                Спортски центар
                <br />
                Грачаница
              </Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.82)', lineHeight: 1.7, mt: 1 }}>
                Viber:{' '}
                <Box
                  component="a"
                  href={`viber://chat?number=${encodeURIComponent(VIBER_NUMBER)}`}
                  sx={{ color: '#fff', fontWeight: 700 }}
                >
                  {VIBER_NUMBER}
                </Box>
              </Typography>
              <Button
                onClick={() => go('/register')}
                sx={{ color: '#8FDBA8', textTransform: 'none', px: 0, mt: 1, fontWeight: 700 }}
              >
                Пријава детета
              </Button>
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Пратите нас</Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <IconButton
                  component="a"
                  href={FACEBOOK}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  sx={{ color: '#fff', border: '1px solid rgba(255,255,255,0.25)' }}
                >
                  <Facebook />
                </IconButton>
                <IconButton
                  component="a"
                  href={INSTAGRAM}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  sx={{ color: '#fff', border: '1px solid rgba(255,255,255,0.25)' }}
                >
                  <Instagram />
                </IconButton>
              </Box>
            </Box>
          </Box>
        </Container>
        <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.12)', py: 2 }}>
          <Container maxWidth="lg">
            <Typography sx={{ color: 'rgba(255,255,255,0.65)', fontSize: 13 }}>
              © {new Date().getFullYear()} Школа Фудбала 28. Јун · Грачаница
            </Typography>
          </Container>
        </Box>
      </Box>
    </Box>
  )
}

export default Layout

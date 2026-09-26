'use client'

import { useQuery } from '@tanstack/react-query'
import {
  Box,
  Typography,
  Button,
  Container,
  Grid,
  Chip,
  CircularProgress,
  Link,
  Avatar,
} from '@mui/material'
import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import {
  CalendarMonth,
  EmojiEvents,
  Facebook,
  Groups,
  Instagram,
  Place,
  Shield,
  SportsSoccer,
  TrendingUp,
} from '@mui/icons-material'
import { format } from 'date-fns'
import { newsApi } from '../api/news'
import { scheduleApi } from '../api/schedule'
import { supportersApi } from '../api/supporters'
import { DEFAULT_SCHEDULE, displaySchedule } from '../lib/schedule'
import { useAuth } from '../contexts/AuthContext'
import { landingPath } from '../lib/roles'
import { SupporterResponse } from '../types'

const NAVY = '#0C2E66'
const NAVY_DEEP = '#081E45'
const GREEN = '#1E9B45'
const INK = '#152033'
const MUTED = '#5E6A7A'

const FACEBOOK = 'https://www.facebook.com/28JunGracanica'
const INSTAGRAM = 'https://www.instagram.com/skolafudbala28jun/'

const fallbackImages = ['/images/youth-5.jpg', '/images/about.jpg', '/images/about-2.jpg']

const programs = [
  {
    title: 'Почетница',
    age: '6–8 година',
    mark: '28',
    image: '/images/about.jpg',
    text: 'Први кораци у фудбалу кроз игру. Основна кретања, контакт са лоптом и дружење у групи.',
  },
  {
    title: 'Млађи узрасти',
    age: '9–12 година',
    mark: '28',
    image: '/images/youth-5.jpg',
    text: 'Техника, координација и тимска игра. Селекције наступају на локалним и регионалним турнирима.',
  },
  {
    title: 'Такмичарске селекције',
    age: '13–16 година',
    mark: '28',
    image: '/images/about-2.jpg',
    text: 'Такмичарски рад, мини-макси лига у Косовској Митровици и турнири у земљи и иностранству.',
  },
]

const coaches = [
  {
    name: 'Љубомир Ђекић',
    role: 'Главни тренер',
    text: 'Оснивач школе. Ради са децом на основама фудбала, дисциплини и напретку ка сениорском фудбалу.',
    logo: true,
  },
  {
    name: 'Почетница',
    role: '6–8 година',
    text: 'Игра, основна техника и први контакт са екипом на тренинзима у Спортском центру.',
  },
  {
    name: 'Млађи узрасти',
    role: '9–12 година',
    text: 'Техника, координација и прва такмичења на локалним и регионалним турнирима.',
  },
  {
    name: 'Такмичарске селекције',
    role: '13–16 година',
    text: 'Лигашки и турнирски наступи, уз рад на такмичарским навикама.',
  },
]

const features = [
  {
    icon: <SportsSoccer />,
    title: 'Развој играча',
    text: 'Техника, физичка спрема и основе фудбала кроз тренинге прилагођене узрасту.',
  },
  {
    icon: <Groups />,
    title: 'Тимски дух',
    text: 'Дружење, заједништво и поштовање саиграча на терену и ван њега.',
  },
  {
    icon: <Shield />,
    title: 'Дисциплина и вредности',
    text: 'Редовност, одговорност и здраве навике као део сваког тренинга.',
  },
]

const greenButtonSx = {
  bgcolor: GREEN,
  color: '#fff',
  fontWeight: 800,
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
  borderRadius: '10px',
  px: 2.8,
  py: 1.25,
  boxShadow: 'none',
  '&:hover': { bgcolor: '#17853A', boxShadow: 'none' },
} as const

function Kicker({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <Typography
      sx={{
        color: light ? '#8FDBA8' : GREEN,
        fontWeight: 800,
        fontSize: 12,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        mb: 1,
      }}
    >
      {children}
    </Typography>
  )
}

function excerpt(text: string, max = 140) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max).trim()}…`
}

function categoryLabel(category?: string) {
  if (category === 'TURNIRI') return 'Турнири'
  if (category === 'POSETE') return 'Посете'
  return 'Вести'
}

const websiteHref = (website: string) =>
  website.startsWith('http://') || website.startsWith('https://') ? website : `https://${website}`

const Home = () => {
  const router = useRouter()
  const { user } = useAuth()
  const registerPath = user ? landingPath(user.role) : '/register'

  const { data: news, isLoading: newsLoading } = useQuery({
    queryKey: ['news'],
    queryFn: newsApi.getAll,
  })

  const { data: supporters } = useQuery({
    queryKey: ['supporters'],
    queryFn: supportersApi.getAll,
  })

  const scheduleQuery = useQuery({
    queryKey: ['schedule'],
    queryFn: scheduleApi.get,
    retry: 1,
  })

  const schedule = displaySchedule(scheduleQuery.data?.days ?? DEFAULT_SCHEDULE)

  const latestNews = (news || []).slice(0, 3)
  const donors = supporters?.filter((item) => item.type === 'DONATOR') || []
  const friends = supporters?.filter((item) => item.type === 'PRIJATELJ') || []

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <Box>
      <Box
        sx={{
          position: 'relative',
          color: '#fff',
          backgroundImage: `linear-gradient(90deg, rgba(8,24,56,0.94) 0%, rgba(8,24,56,0.86) 34%, rgba(8,24,56,0.45) 62%, rgba(8,24,56,0.2) 100%), url(/images/youth-5.jpg)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center right',
          pt: { xs: 7, md: 11 },
          pb: { xs: 14, md: 18 },
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 620 }}>
            <Typography sx={{ fontWeight: 700, letterSpacing: '0.12em', fontSize: 13, color: '#B7F0C8', mb: 2 }}>
              ШКОЛА ФУДБАЛА 28. ЈУН · ГРАЧАНИЦА
            </Typography>
            <Typography
              component="h1"
              sx={{
                fontWeight: 800,
                fontSize: { xs: '2.2rem', sm: '3.1rem', md: '3.7rem' },
                lineHeight: 1.05,
                letterSpacing: '-0.03em',
                mb: 2,
              }}
            >
              Више од фудбала.
              <br />
              Школа за будућност.
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.88)', fontSize: { xs: '1rem', md: '1.08rem' }, lineHeight: 1.7, mb: 3.5, maxWidth: 540 }}>
              Школа фудбала „28. јун“ из Грачанице ради са децом на спортском васпитању, физичком развоју и основама фудбала, кроз тренинге, турнире и такмичења.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 4 }}>
              <Button onClick={() => router.push(registerPath)} sx={greenButtonSx}>
                Пријави дете
              </Button>
              <Button
                variant="outlined"
                onClick={() => scrollTo('o-nama')}
                sx={{
                  color: '#fff',
                  borderColor: 'rgba(255,255,255,0.75)',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  borderRadius: '10px',
                  px: 2.8,
                  py: 1.25,
                  '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' },
                }}
              >
                Сазнај више
              </Button>
            </Box>
            <Box sx={{ display: 'flex', gap: { xs: 2.5, md: 4 }, flexWrap: 'wrap' }}>
              {[
                { icon: <SportsSoccer fontSize="small" />, title: 'Основе фудбала', text: 'Техника и игра' },
                { icon: <EmojiEvents fontSize="small" />, title: 'Турнири у региону', text: 'Лиге и гостовања' },
                { icon: <TrendingUp fontSize="small" />, title: 'Развој деце', text: 'Корак по корак' },
              ].map((item) => (
                <Box key={item.title} sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      bgcolor: 'rgba(255,255,255,0.12)',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    {item.icon}
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 800, fontSize: 14, lineHeight: 1.2 }}>{item.title}</Typography>
                    <Typography sx={{ fontSize: 12, color: 'rgba(255,255,255,0.72)' }}>{item.text}</Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: { xs: -7, md: -8 }, position: 'relative', zIndex: 2 }}>
        <Box
          sx={{
            bgcolor: '#fff',
            borderRadius: 3,
            boxShadow: '0 16px 40px rgba(12, 46, 102, 0.08)',
            border: '1px solid #E7EEF5',
            py: { xs: 2.5, md: 3 },
            px: { xs: 1, md: 2 },
          }}
        >
          <Grid container>
            {[
              { icon: <CalendarMonth />, value: '2017', label: 'Почетак рада' },
              { icon: <Groups />, value: '100+', label: 'Активних играча' },
              { icon: <SportsSoccer />, value: '6', label: 'Тренера' },
              { icon: <EmojiEvents />, value: '10+', label: 'Турнира годишње' },
            ].map((item, index) => (
              <Grid
                item
                xs={6}
                md={3}
                key={item.label}
                sx={{
                  textAlign: 'center',
                  py: 1,
                  borderRight: { md: index < 3 ? '1px solid #E7EEF5' : 'none' },
                  borderBottom: { xs: index < 2 ? '1px solid #E7EEF5' : 'none', md: 'none' },
                }}
              >
                <Box sx={{ color: GREEN, mb: 0.5 }}>{item.icon}</Box>
                <Typography sx={{ fontWeight: 800, fontSize: { xs: '1.7rem', md: '2rem' }, color: NAVY, lineHeight: 1 }}>
                  {item.value}
                </Typography>
                <Typography sx={{ color: MUTED, mt: 0.75, fontSize: 14 }}>{item.label}</Typography>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>

      <Box id="o-nama" sx={{ scrollMarginTop: '84px', py: { xs: 7, md: 10 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={5} alignItems="center">
            <Grid item xs={12} md={6}>
              <Kicker>О школи</Kicker>
              <Typography
                component="h2"
                sx={{ fontWeight: 800, color: NAVY, fontSize: { xs: '1.8rem', md: '2.35rem' }, lineHeight: 1.15, mb: 2 }}
              >
                Школа Фудбала 28. Јун Грачаница
              </Typography>
              <Typography sx={{ color: MUTED, lineHeight: 1.75, mb: 2 }}>
                Школа фудбала „28. јун“ из Грачанице ради са децом на спортском васпитању, физичком развоју и основама фудбала. Тренинзи се одржавају у Спортском центру у Грачаници. Селекције наступају на локалним, регионалним и међународним турнирима, као и у Мини-макси лиги у Косовској Митровици.
              </Typography>
              <Typography sx={{ color: MUTED, lineHeight: 1.75, mb: 3 }}>
                Оснивач и тренер школе је Љубомир Ђекић. Циљ рада је да се деца друже, буду физички активна и кроз утакмице у земљи и иностранству напредују ка сениорском фудбалу.
              </Typography>
              <Button onClick={() => scrollTo('programi')} sx={greenButtonSx}>
                Више о школи
              </Button>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ position: 'relative', minHeight: { xs: 320, md: 420 } }}>
                <Box
                  component="img"
                  src="/images/about.jpg"
                  alt="Тренинг најмлађих селекција"
                  sx={{
                    width: { xs: '100%', md: '82%' },
                    height: { xs: 240, md: 320 },
                    objectFit: 'cover',
                    borderRadius: 3,
                    display: 'block',
                    ml: { md: 'auto' },
                  }}
                />
                <Box
                  component="img"
                  src="/images/youth-5.jpg"
                  alt="Утакмица млађих селекција"
                  sx={{
                    position: 'absolute',
                    left: 0,
                    bottom: 0,
                    width: { xs: '58%', md: '52%' },
                    height: { xs: 130, md: 170 },
                    objectFit: 'cover',
                    borderRadius: 3,
                    border: '4px solid #F4F7FB',
                    boxShadow: '0 10px 24px rgba(12,46,102,0.15)',
                  }}
                />
                <Chip
                  label="Ш.Ф. 28. ЈУН"
                  sx={{
                    position: 'absolute',
                    top: 16,
                    left: { xs: 12, md: '22%' },
                    bgcolor: GREEN,
                    color: '#fff',
                    fontWeight: 800,
                  }}
                />
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 3 }}>
                {features.map((feature) => (
                  <Box key={feature.title} sx={{ display: 'flex', gap: 1.5 }}>
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        bgcolor: '#E8F6EC',
                        color: GREEN,
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {feature.icon}
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight: 800, color: NAVY }}>{feature.title}</Typography>
                      <Typography sx={{ color: MUTED, fontSize: 14, lineHeight: 1.55 }}>{feature.text}</Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Box
        id="programi"
        sx={{
          scrollMarginTop: '84px',
          bgcolor: NAVY,
          color: '#fff',
          py: { xs: 7, md: 10 },
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.14) 1px, transparent 0)',
          backgroundSize: '22px 22px',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 3, flexWrap: 'wrap', mb: 4 }}>
            <Box sx={{ maxWidth: 640 }}>
              <Kicker light>Програми</Kicker>
              <Typography component="h2" sx={{ fontWeight: 800, fontSize: { xs: '1.8rem', md: '2.35rem' }, lineHeight: 1.15 }}>
                Програми и узрасне групе
              </Typography>
            </Box>
            <Typography sx={{ color: 'rgba(255,255,255,0.75)', maxWidth: 320, alignSelf: 'flex-end' }}>
              Прилагођени програми за све узрасте, од првих корака до такмичарских селекција.
            </Typography>
          </Box>
          <Grid container spacing={3}>
            {programs.map((program) => (
              <Grid item xs={12} md={4} key={program.title}>
                <Box
                  sx={{
                    bgcolor: '#fff',
                    color: INK,
                    borderRadius: 3,
                    overflow: 'hidden',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 16px 40px rgba(0,0,0,0.18)',
                  }}
                >
                  <Box sx={{ position: 'relative' }}>
                    <Box
                      component="img"
                      src={program.image}
                      alt={program.title}
                      sx={{ width: '100%', height: 190, objectFit: 'cover', display: 'block' }}
                    />
                    <Typography
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 14,
                        fontWeight: 900,
                        fontSize: 56,
                        lineHeight: 1,
                        color: 'rgba(255,255,255,0.55)',
                      }}
                    >
                      {program.mark}
                    </Typography>
                    <Chip
                      label={program.age}
                      size="small"
                      sx={{ position: 'absolute', left: 14, bottom: 14, bgcolor: GREEN, color: '#fff', fontWeight: 700 }}
                    />
                  </Box>
                  <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                    <Typography sx={{ fontWeight: 800, color: NAVY, fontSize: '1.2rem', mb: 1 }}>{program.title}</Typography>
                    <Typography sx={{ color: MUTED, lineHeight: 1.6, mb: 2, flexGrow: 1 }}>{program.text}</Typography>
                    <Button
                      onClick={() => scrollTo('treninzi')}
                      sx={{ color: GREEN, fontWeight: 800, textTransform: 'none', px: 0, justifyContent: 'flex-start' }}
                    >
                      Сазнај више →
                    </Button>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      <Box id="treninzi" sx={{ scrollMarginTop: '84px', py: { xs: 7, md: 10 } }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 3, flexWrap: 'wrap', mb: 3, alignItems: 'flex-end' }}>
            <Box sx={{ maxWidth: 640 }}>
              <Kicker>Програм</Kicker>
              <Typography
                component="h2"
                sx={{ fontWeight: 800, color: NAVY, fontSize: { xs: '1.8rem', md: '2.35rem' }, lineHeight: 1.15, mb: 1 }}
              >
                Распоред тренинга
              </Typography>
              <Typography sx={{ color: MUTED, lineHeight: 1.6 }}>
                Тренинзи се одржавају у Спортском центру у Грачаници. Термин групе потврђује се приликом пријаве.
              </Typography>
            </Box>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                bgcolor: '#fff',
                border: '1px solid #E7EEF5',
                borderRadius: 3,
                p: 1.25,
                pr: 2,
              }}
            >
              <Box
                component="img"
                src="/images/hero.jpg"
                alt="Терен"
                sx={{ width: 72, height: 56, objectFit: 'cover', borderRadius: 2 }}
              />
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: GREEN }}>
                  <Place fontSize="small" />
                  <Typography sx={{ fontWeight: 800, color: NAVY, fontSize: 14 }}>Спортски центар</Typography>
                </Box>
                <Typography sx={{ color: MUTED, fontSize: 13 }}>Грачаница</Typography>
              </Box>
            </Box>
          </Box>

          <Box sx={{ overflowX: 'auto', bgcolor: '#fff', borderRadius: 3, border: '1px solid #E7EEF5' }}>
            {scheduleQuery.isLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
              </Box>
            ) : (
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(148px, 1fr))', minWidth: 1040 }}>
                {schedule.map((day) => (
                  <Box key={day.key} sx={{ p: 2, borderRight: '1px solid #E7EEF5', '&:last-child': { borderRight: 'none' } }}>
                    <Typography sx={{ fontWeight: 800, color: NAVY, mb: 1.5 }}>{day.day}</Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      {day.slots.map((slot) => (
                        <Box key={`${day.key}-${slot.time}-${slot.group}`}>
                          <Typography sx={{ color: GREEN, fontWeight: 800, fontSize: 13 }}>{slot.time}</Typography>
                          <Typography sx={{ color: MUTED, fontSize: 13 }}>{slot.group}</Typography>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        </Container>
      </Box>

      <Box id="treneri" sx={{ scrollMarginTop: '84px', bgcolor: '#fff', py: { xs: 7, md: 10 } }}>
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 640, mb: 4 }}>
            <Kicker>Наш тим</Kicker>
            <Typography
              component="h2"
              sx={{ fontWeight: 800, color: NAVY, fontSize: { xs: '1.8rem', md: '2.35rem' }, lineHeight: 1.15, mb: 1 }}
            >
              Наши тренери
            </Typography>
            <Typography sx={{ color: MUTED, lineHeight: 1.6 }}>
              Оснивач школе води рад са децом, од почетнице до такмичарских селекција.
            </Typography>
          </Box>
          <Grid container spacing={3}>
            {coaches.map((coach) => (
              <Grid item xs={12} sm={6} md={3} key={coach.name}>
                <Box
                  sx={{
                    height: '100%',
                    border: '1px solid #E7EEF5',
                    borderRadius: 3,
                    overflow: 'hidden',
                    bgcolor: '#fff',
                  }}
                >
                  <Box
                    sx={{
                      height: 180,
                      bgcolor: NAVY_DEEP,
                      display: 'grid',
                      placeItems: 'center',
                      backgroundImage: coach.logo
                        ? 'none'
                        : 'linear-gradient(160deg, #0C2E66 0%, #1A4A96 100%)',
                    }}
                  >
                    {coach.logo ? (
                      <Box component="img" src="/logo.png" alt="" sx={{ width: 110, height: 110, objectFit: 'contain' }} />
                    ) : (
                      <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: 40 }}>
                        {coach.name
                          .split(' ')
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join('')}
                      </Typography>
                    )}
                  </Box>
                  <Box sx={{ p: 2 }}>
                    <Typography sx={{ fontWeight: 800, color: NAVY }}>{coach.name}</Typography>
                    <Chip
                      label={coach.role}
                      size="small"
                      sx={{ mt: 1, mb: 1.25, bgcolor: '#E8F6EC', color: '#157A34', fontWeight: 700 }}
                    />
                    <Typography sx={{ color: MUTED, fontSize: 14, lineHeight: 1.55 }}>{coach.text}</Typography>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      <Box id="vesti" sx={{ scrollMarginTop: '84px', py: { xs: 7, md: 10 } }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 2, mb: 3, flexWrap: 'wrap' }}>
            <Box>
              <Kicker>Новости и турнири</Kicker>
              <Typography component="h2" sx={{ fontWeight: 800, color: NAVY, fontSize: { xs: '1.8rem', md: '2.35rem' }, lineHeight: 1.15 }}>
                Последње вести
              </Typography>
            </Box>
            <Button component={NextLink} href="/news" sx={{ color: GREEN, fontWeight: 800, textTransform: 'none' }}>
              Више вести →
            </Button>
          </Box>

          {newsLoading ? (
            <Box display="flex" justifyContent="center" py={6}>
              <CircularProgress sx={{ color: GREEN }} />
            </Box>
          ) : latestNews.length === 0 ? (
            <Box sx={{ bgcolor: '#fff', borderRadius: 3, border: '1px solid #E7EEF5', p: 4, textAlign: 'center' }}>
              <Typography sx={{ color: MUTED, mb: 2 }}>Тренутно нема објављених вести.</Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                <Button component="a" href={FACEBOOK} target="_blank" rel="noopener noreferrer" startIcon={<Facebook />} sx={greenButtonSx}>
                  Facebook
                </Button>
                <Button
                  component="a"
                  href={INSTAGRAM}
                  target="_blank"
                  rel="noopener noreferrer"
                  startIcon={<Instagram />}
                  variant="outlined"
                  sx={{ borderColor: NAVY, color: NAVY, fontWeight: 800, borderRadius: '10px' }}
                >
                  Instagram
                </Button>
              </Box>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {latestNews.map((item, index) => (
                <Grid item xs={12} md={4} key={item.id}>
                  <Box
                    sx={{
                      bgcolor: '#fff',
                      borderRadius: 3,
                      overflow: 'hidden',
                      border: '1px solid #E7EEF5',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <Box
                      component="img"
                      src={item.coverImageUrl || fallbackImages[index % fallbackImages.length]}
                      alt=""
                      sx={{ width: '100%', height: 190, objectFit: 'cover', display: 'block' }}
                    />
                    <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                      <Chip
                        label={categoryLabel(item.category)}
                        size="small"
                        sx={{ alignSelf: 'flex-start', mb: 1.25, bgcolor: '#E8F6EC', color: '#157A34', fontWeight: 700 }}
                      />
                      <Typography sx={{ fontWeight: 800, color: NAVY, mb: 1, lineHeight: 1.3 }}>{item.title}</Typography>
                      <Typography sx={{ color: MUTED, fontSize: 13, mb: 1 }}>
                        {format(new Date(item.createdAt), 'dd.MM.yyyy')}
                      </Typography>
                      <Typography sx={{ color: MUTED, lineHeight: 1.6, mb: 2, flexGrow: 1 }}>{excerpt(item.content)}</Typography>
                      <Link
                        component={NextLink}
                        href={`/news/${item.id}`}
                        underline="none"
                        sx={{ color: GREEN, fontWeight: 800 }}
                      >
                        Прочитај више →
                      </Link>
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>
          )}
        </Container>
      </Box>

      {(donors.length > 0 || friends.length > 0) && (
        <Box sx={{ bgcolor: '#fff', py: { xs: 6, md: 8 } }}>
          <Container maxWidth="lg">
            <Kicker>Подршка</Kicker>
            <Typography component="h2" sx={{ fontWeight: 800, color: NAVY, fontSize: { xs: '1.8rem', md: '2.2rem' }, mb: 3 }}>
              Донатори и пријатељи
            </Typography>
            {donors.length > 0 && <SupporterRow title="Донатори" items={donors} />}
            {friends.length > 0 && <SupporterRow title="Пријатељи" items={friends} />}
          </Container>
        </Box>
      )}

      <Box sx={{ pb: { xs: 7, md: 10 } }}>
        <Container maxWidth="lg">
          <Box
            sx={{
              bgcolor: NAVY,
              color: '#fff',
              borderRadius: 4,
              px: { xs: 3, md: 6 },
              py: { xs: 4, md: 5 },
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 3,
              flexWrap: 'wrap',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <SportsSoccer
              sx={{
                position: 'absolute',
                right: { xs: -20, md: 180 },
                bottom: -30,
                fontSize: 180,
                color: 'rgba(255,255,255,0.06)',
              }}
            />
            <Box sx={{ position: 'relative', maxWidth: 640 }}>
              <Typography component="h2" sx={{ fontWeight: 800, fontSize: { xs: '1.7rem', md: '2.2rem' }, mb: 1 }}>
                Спремни за први тренинг?
              </Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 }}>
                Пријавите дете и договорите термин у Спортском центру у Грачаници.
              </Typography>
            </Box>
            <Button onClick={() => router.push(registerPath)} sx={{ ...greenButtonSx, position: 'relative' }}>
              Пријави дете
            </Button>
          </Box>
        </Container>
      </Box>
    </Box>
  )
}

function SupporterRow({ title, items }: { title: string; items: SupporterResponse[] }) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography sx={{ fontWeight: 800, color: NAVY, mb: 1.5 }}>{title}</Typography>
      <Grid container spacing={2}>
        {items.map((item) => {
          const card = (
            <Box
              sx={{
                height: '100%',
                border: '1px solid #E7EEF5',
                borderRadius: 3,
                p: 2,
                textAlign: 'center',
                bgcolor: '#F8FAFC',
              }}
            >
              {item.logoUrl ? (
                <Box
                  component="img"
                  src={item.logoUrl}
                  alt={item.name}
                  sx={{ width: '100%', height: 64, objectFit: 'contain', mb: 1 }}
                />
              ) : (
                <Avatar sx={{ mx: 'auto', mb: 1, bgcolor: NAVY }}>{item.name.slice(0, 1)}</Avatar>
              )}
              <Typography sx={{ fontWeight: 800, color: NAVY }}>{item.name}</Typography>
              {item.description && (
                <Typography sx={{ color: MUTED, fontSize: 13, mt: 0.5 }}>{item.description}</Typography>
              )}
            </Box>
          )
          return (
            <Grid item xs={6} sm={4} md={3} key={item.id}>
              {item.website ? (
                <Link href={websiteHref(item.website)} target="_blank" rel="noopener noreferrer" underline="none">
                  {card}
                </Link>
              ) : (
                card
              )}
            </Grid>
          )
        })}
      </Grid>
    </Box>
  )
}

export default Home

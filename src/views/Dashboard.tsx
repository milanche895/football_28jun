'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Box, Typography, Grid, Card, CardContent, CircularProgress, Tabs, Tab, Divider } from '@mui/material'
import { playersApi } from '../api/players'
import { newsApi } from '../api/news'
import { feesApi } from '../api/fees'
import SupportersAdmin from './SupportersAdmin'
import ScheduleEditor from '../components/ScheduleEditor'
import InstallAppCard from '../components/InstallAppCard'
import Players from './Players'
import Fees from './Fees'
import NewsAdmin from './NewsAdmin'
import ParentAdmin from './ParentAdmin'
import SchoolStructure from './SchoolStructure'
import { format } from 'date-fns'

const Dashboard = () => {
  const currentMonth = format(new Date(), 'yyyy-MM')
  const [tabValue, setTabValue] = useState(0)

  const { data: players, isLoading: playersLoading } = useQuery({
    queryKey: ['players'],
    queryFn: playersApi.getAll,
  })

  const { data: news, isLoading: newsLoading } = useQuery({
    queryKey: ['news'],
    queryFn: newsApi.getAll,
  })

  const { data: feeSummary, isLoading: feesLoading } = useQuery({
    queryKey: ['feeSummary', currentMonth],
    queryFn: () => feesApi.getSummary(currentMonth),
  })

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
        Контролна табла
      </Typography>

      <InstallAppCard />

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Укупно играча
              </Typography>
              <Typography variant="h4">{players?.length || 0}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Укупно новости
              </Typography>
              <Typography variant="h4">{news?.length || 0}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Плаћене чланарине ({currentMonth})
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
                Неплаћене чланарине ({currentMonth})
              </Typography>
              <Typography variant="h4" color="error.main">
                {feeSummary?.unpaidCount || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Tabs
          value={tabValue}
          onChange={(_event, newValue) => setTabValue(newValue)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            '& .MuiTab-root': {
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              minWidth: { xs: 80, sm: 120 },
            },
          }}
        >
          <Tab label="Новости" />
          <Tab label="Играчи" />
          <Tab label="Чланарине" />
          <Tab label="Донатори и пријатељи" />
          <Tab label="Распоред" />
          <Tab label="Родитељи" />
          <Tab label="Структура" />
        </Tabs>

        <Divider sx={{ mb: 3 }} />

        {tabValue === 0 && <NewsAdmin />}
        {tabValue === 1 && <Players />}
        {tabValue === 2 && <Fees />}
        {tabValue === 3 && <SupportersAdmin />}
        {tabValue === 4 && <ScheduleEditor />}
        {tabValue === 5 && <ParentAdmin />}
        {tabValue === 6 && <SchoolStructure />}
      </Box>
    </Box>
  )
}

export default Dashboard

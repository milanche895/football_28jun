'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Box, Button, Card, CardContent, Chip, CircularProgress, Typography } from '@mui/material'
import FilterBar from '../components/FilterBar'
import { matchesSearch } from '../lib/search'
import { useRouter } from 'next/navigation'
import { playersApi } from '../api/players'
import { staffApi } from '../api/staff'
import { useAuth } from '../contexts/AuthContext'
import { isCoachingStaff, staffRoleLabel } from '../lib/roles'
import { STAFF_ROLES, type StaffRole } from '../types'

function groupRole(role: string): StaffRole {
  if (role === 'COACH') return 'TRENER'
  const match = STAFF_ROLES.find((item) => item.value === role)
  return match ? match.value : 'OSTALO'
}

const ClubHome = () => {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const { user } = useAuth()
  const showRoster = user?.role === 'ADMIN' || !isCoachingStaff(user?.role)
  const staffQuery = useQuery({ queryKey: ['staff'], queryFn: staffApi.getAll })
  const playersQuery = useQuery({
    queryKey: ['players'],
    queryFn: playersApi.getAll,
    enabled: showRoster,
  })

  const people = (staffQuery.data || []).filter((person) => person.active)
  const grouped = STAFF_ROLES.map((role) => ({
    ...role,
    people: people.filter((person) => groupRole(person.role) === role.value),
  })).filter((group) => group.people.length > 0)
  const players = (playersQuery.data || []).filter((player) => player.isActive)

  const visiblePlayers = players.filter((player) =>
    matchesSearch(search, player.firstName, player.lastName, player.position)
  )

  if (staffQuery.isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontSize: { xs: '1.6rem', sm: '2rem' } }}>
        Клуб
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {user?.fullName ? `${user.fullName} · ` : ''}
        {staffRoleLabel(user?.role)}
      </Typography>

      <Box display="flex" justifyContent="space-between" alignItems="center" gap={2} flexWrap="wrap" sx={{ mb: 2 }}>
        <Typography variant="h6">Структура школе</Typography>
        {user?.role === 'ADMIN' && (
          <Button variant="outlined" onClick={() => router.push('/struktura')}>
            Управљај налозима
          </Button>
        )}
      </Box>

      {grouped.length === 0 ? (
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          Администратор још није унео особље.
        </Typography>
      ) : (
        <Box display="flex" flexDirection="column" gap={3} sx={{ mb: 4 }}>
          {grouped.map((group) => (
            <Box key={group.value}>
              <Typography fontWeight={700} sx={{ mb: 1 }}>
                {group.label}
              </Typography>
              <Box display="flex" flexDirection="column" gap={1.5}>
                {group.people.map((person) => (
                  <Card key={person.id}>
                    <CardContent>
                      <Typography fontWeight={700}>{person.fullName}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {person.title || group.label}
                        {person.phone ? ` · ${person.phone}` : ''}
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            </Box>
          ))}
        </Box>
      )}

      {showRoster && (
        <Box>
          <Typography variant="h6" sx={{ mb: 1.5 }}>
            Играчи
          </Typography>
          {playersQuery.isLoading ? (
            <CircularProgress size={28} />
          ) : players.length === 0 ? (
            <Typography color="text.secondary">Нема активних играча.</Typography>
          ) : (
            <>
              <FilterBar
                search={search}
                onSearch={setSearch}
                placeholder="Име или позиција"
                shown={visiblePlayers.length}
                total={players.length}
              />
              {visiblePlayers.length === 0 && (
                <Typography color="text.secondary">Нема играча за овај приказ.</Typography>
              )}
              <Box display="flex" flexWrap="wrap" gap={1}>
                {visiblePlayers.map((player) => (
                  <Chip key={player.id} label={`${player.firstName} ${player.lastName}${player.position ? ` · ${player.position}` : ''}`} />
                ))}
              </Box>
            </>
          )}
        </Box>
      )}
    </Box>
  )
}

export default ClubHome

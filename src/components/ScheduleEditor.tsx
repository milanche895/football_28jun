'use client'

import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  TextField,
  Typography,
} from '@mui/material'
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material'
import { format } from 'date-fns'
import { scheduleApi } from '../api/schedule'
import { messageFromError } from '../lib/format'
import {
  DEFAULT_SCHEDULE,
  GROUP_SUGGESTIONS,
  normalizeSchedule,
  type ScheduleDay,
} from '../lib/schedule'

function errorText(error: unknown) {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    return messageFromError(error, 'Распоред није сачуван')
  }
  if (error instanceof Error && error.message) return error.message
  return 'Распоред није сачуван'
}

const ScheduleEditor = () => {
  const queryClient = useQueryClient()
  const [days, setDays] = useState<ScheduleDay[]>(DEFAULT_SCHEDULE)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const scheduleQuery = useQuery({
    queryKey: ['schedule'],
    queryFn: scheduleApi.get,
  })

  useEffect(() => {
    if (ready) return
    if (scheduleQuery.data) {
      setDays(scheduleQuery.data.days)
      setReady(true)
      return
    }
    if (scheduleQuery.isError) setReady(true)
  }, [scheduleQuery.data, scheduleQuery.isError, ready])

  const saveSchedule = useMutation({
    mutationFn: async (next: ScheduleDay[]) => {
      const parsed = normalizeSchedule({ days: next })
      if ('error' in parsed) throw new Error(parsed.error)
      return scheduleApi.save(parsed.days)
    },
    onSuccess: (data) => {
      setDays(data.days)
      setError('')
      setSuccess('Распоред је сачуван и видљив на почетној страници.')
      queryClient.setQueryData(['schedule'], data)
    },
    onError: (saveError) => {
      setSuccess('')
      setError(errorText(saveError))
    },
  })

  const updateSlot = (dayIndex: number, slotIndex: number, field: 'start' | 'end' | 'group', value: string) => {
    setSuccess('')
    setDays((current) =>
      current.map((day, index) => {
        if (index !== dayIndex) return day
        return {
          ...day,
          slots: day.slots.map((slot, currentIndex) =>
            currentIndex === slotIndex ? { ...slot, [field]: value } : slot
          ),
        }
      })
    )
  }

  const addSlot = (dayIndex: number) => {
    setSuccess('')
    setDays((current) =>
      current.map((day, index) =>
        index === dayIndex ? { ...day, slots: [...day.slots, { start: '17:00', end: '18:00', group: '' }] } : day
      )
    )
  }

  const removeSlot = (dayIndex: number, slotIndex: number) => {
    setSuccess('')
    setDays((current) =>
      current.map((day, index) =>
        index === dayIndex ? { ...day, slots: day.slots.filter((_, currentIndex) => currentIndex !== slotIndex) } : day
      )
    )
  }

  if (scheduleQuery.isLoading || !ready) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="240px">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
          mb: 2,
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
            Распоред тренинга
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Одреди време и групу за сваки дан. Сачувани распоред се приказује на почетној страници.
          </Typography>
          {scheduleQuery.data?.updatedAt && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Последња измена: {format(new Date(scheduleQuery.data.updatedAt), 'dd.MM.yyyy HH:mm')}
            </Typography>
          )}
        </Box>
        <Button
          variant="contained"
          onClick={() => saveSchedule.mutate(days)}
          disabled={saveSchedule.isPending}
          sx={{ alignSelf: { xs: 'stretch', sm: 'center' } }}
        >
          Сачувај распоред
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}
      {scheduleQuery.isError && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Тренутни распоред није учитан. Можеш да сачуваш нови.
        </Alert>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {days.map((day, dayIndex) => (
          <Card key={day.key} variant="outlined">
            <CardContent>
              <Typography sx={{ fontWeight: 700, mb: 1.5 }}>{day.label}</Typography>
              {day.slots.length === 0 && (
                <Typography color="text.secondary" sx={{ mb: 1.5 }}>
                  Слободан дан. Додај термин ако тада има тренинга.
                </Typography>
              )}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {day.slots.map((slot, slotIndex) => (
                  <Box
                    key={`${day.key}-${slotIndex}`}
                    sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}
                  >
                    <TextField
                      label="Од"
                      type="time"
                      value={slot.start}
                      onChange={(event) => updateSlot(dayIndex, slotIndex, 'start', event.target.value)}
                      InputLabelProps={{ shrink: true }}
                      inputProps={{ step: 300 }}
                      sx={{ width: { xs: 'calc(50% - 4px)', sm: 140 } }}
                    />
                    <TextField
                      label="До"
                      type="time"
                      value={slot.end}
                      onChange={(event) => updateSlot(dayIndex, slotIndex, 'end', event.target.value)}
                      InputLabelProps={{ shrink: true }}
                      inputProps={{ step: 300 }}
                      sx={{ width: { xs: 'calc(50% - 4px)', sm: 140 } }}
                    />
                    <Autocomplete
                      freeSolo
                      options={GROUP_SUGGESTIONS}
                      inputValue={slot.group}
                      onChange={(_event, value) =>
                        updateSlot(dayIndex, slotIndex, 'group', typeof value === 'string' ? value : '')
                      }
                      onInputChange={(_event, value, reason) => {
                        if (reason === 'reset') return
                        updateSlot(dayIndex, slotIndex, 'group', value)
                      }}
                      renderInput={(params) => <TextField {...params} label="Група" />}
                      sx={{ flex: '1 1 180px', minWidth: 180 }}
                    />
                    <IconButton aria-label="Обриши термин" onClick={() => removeSlot(dayIndex, slotIndex)}>
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                ))}
              </Box>
              <Button startIcon={<AddIcon />} onClick={() => addSlot(dayIndex)} sx={{ mt: 1.5 }}>
                Додај термин
              </Button>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  )
}

export default ScheduleEditor

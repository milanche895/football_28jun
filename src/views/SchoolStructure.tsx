'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
  Typography,
} from '@mui/material'
import FilterBar from '../components/FilterBar'
import { matchesSearch } from '../lib/search'
import { staffApi } from '../api/staff'
import { messageFromError } from '../lib/format'
import { staffAccessHint, staffRoleLabel } from '../lib/roles'
import { STAFF_ROLES, type StaffMember, type StaffRole } from '../types'

type FormState = {
  fullName: string
  email: string
  phone: string
  role: StaffRole
  title: string
  password: string
  active: boolean
}

const emptyForm = (): FormState => ({
  fullName: '',
  email: '',
  phone: '',
  role: 'TRENER',
  title: '',
  password: '',
  active: true,
})

function generatePassword() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'
  return Array.from({ length: 10 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('')
}

function asFormRole(role: string): StaffRole {
  if (role === 'COACH') return 'TRENER'
  const match = STAFF_ROLES.find((item) => item.value === role)
  return match ? match.value : 'TRENER'
}

const SchoolStructure = () => {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [activeFilter, setActiveFilter] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<StaffMember | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [formError, setFormError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null)
  const [credentials, setCredentials] = useState<{ fullName: string; email: string; password: string } | null>(null)
  const [copied, setCopied] = useState(false)

  const staffQuery = useQuery({ queryKey: ['staff'], queryFn: staffApi.getAll })

  const saveStaff = useMutation({
    mutationFn: () => {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: form.role,
        title: form.title.trim(),
        active: form.active,
        password: form.password,
      }
      return editing ? staffApi.update(editing.id, payload) : staffApi.create(payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] })
      const password = form.password
      const account = { fullName: form.fullName.trim(), email: form.email.trim(), password }
      setFormOpen(false)
      setEditing(null)
      setForm(emptyForm())
      setFormError('')
      if (password) setCredentials(account)
    },
    onError: (error: unknown) => setFormError(messageFromError(error, 'Налог није сачуван.')),
  })

  const removeStaff = useMutation({
    mutationFn: (id: string) => staffApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] })
      setDeleteTarget(null)
    },
  })

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm())
    setFormError('')
    setFormOpen(true)
  }

  const openEdit = (person: StaffMember) => {
    setEditing(person)
    setForm({
      fullName: person.fullName,
      email: person.email,
      phone: person.phone || '',
      role: asFormRole(person.role),
      title: person.title || '',
      password: '',
      active: person.active,
    })
    setFormError('')
    setFormOpen(true)
  }

  const people = staffQuery.data || []
  const visiblePeople = people.filter(
    (person) =>
      (!roleFilter || asFormRole(person.role) === roleFilter) &&
      (!activeFilter || (activeFilter === 'active') === person.active) &&
      matchesSearch(search, person.fullName, person.email, person.phone, person.title)
  )
  const grouped = STAFF_ROLES.map((role) => ({
    ...role,
    people: visiblePeople.filter((person) => asFormRole(person.role) === role.value),
  })).filter((group) => group.people.length > 0)

  if (staffQuery.isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={2} flexWrap="wrap" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontSize: { xs: '1.6rem', sm: '2rem' } }}>
            Структура школе
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 720 }}>
            Додајте тренере и остале људе из клуба и отворите им налог. Са тим имејлом и лозинком могу да се пријаве на
            платформу.
          </Typography>
        </Box>
        <Button variant="contained" onClick={openCreate}>
          Додај особу
        </Button>
      </Box>

      {staffQuery.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Списак особља није учитан.
        </Alert>
      )}

      {people.length > 0 && (
        <FilterBar
          search={search}
          onSearch={setSearch}
          placeholder="Име, имејл, телефон, функција"
          shown={visiblePeople.length}
          total={people.length}
          filters={[
            { label: 'Улога', value: roleFilter, onChange: setRoleFilter, options: STAFF_ROLES },
            {
              label: 'Налог',
              value: activeFilter,
              onChange: setActiveFilter,
              options: [
                { value: 'active', label: 'Активни' },
                { value: 'inactive', label: 'Деактивирани' },
              ],
            },
          ]}
        />
      )}

      {visiblePeople.length === 0 ? (
        <Typography color="text.secondary">
          {people.length ? 'Нема особа за овај приказ.' : 'Нема унетог особља. Додајте првог тренера или члана клуба.'}
        </Typography>
      ) : (
        <Box display="flex" flexDirection="column" gap={3}>
          {grouped.map((group) => (
            <Box key={group.value}>
              <Typography variant="h6" sx={{ mb: 1.5 }}>
                {group.label}
              </Typography>
              <Box display="flex" flexDirection="column" gap={1.5}>
                {group.people.map((person) => (
                  <Card key={person.id}>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" gap={2} flexWrap="wrap">
                        <Box>
                          <Typography fontWeight={700}>{person.fullName}</Typography>
                          {person.title && (
                            <Typography variant="body2" color="text.secondary">
                              {person.title}
                            </Typography>
                          )}
                          <Typography variant="body2" color="text.secondary">
                            {person.email}
                            {person.phone ? ` · ${person.phone}` : ''}
                          </Typography>
                        </Box>
                        <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                          <Chip
                            size="small"
                            label={person.active ? 'Активан' : 'Деактивиран'}
                            color={person.active ? 'success' : 'default'}
                          />
                          <Button size="small" onClick={() => openEdit(person)}>
                            Измени
                          </Button>
                          <Button size="small" color="error" onClick={() => setDeleteTarget(person)}>
                            Обриши
                          </Button>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            </Box>
          ))}
        </Box>
      )}

      <Dialog open={formOpen} onClose={() => setFormOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? 'Измена налога' : 'Нови налог'}</DialogTitle>
        <DialogContent>
          <Box
            component="form"
            id="staff-form"
            display="flex"
            flexDirection="column"
            gap={2}
            sx={{ mt: 1 }}
            onSubmit={(event) => {
              event.preventDefault()
              if (!editing && form.password.length < 6) {
                setFormError('Лозинка мора имати најмање 6 карактера')
                return
              }
              if (form.password && form.password.length < 6) {
                setFormError('Лозинка мора имати најмање 6 карактера')
                return
              }
              saveStaff.mutate()
            }}
          >
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField
              label="Име и презиме"
              value={form.fullName}
              onChange={(event) => setForm({ ...form, fullName: event.target.value })}
              required
            />
            <TextField
              label="Имејл за пријаву"
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
            />
            <TextField
              label="Телефон"
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
            />
            <FormControl required>
              <InputLabel>Улога</InputLabel>
              <Select
                label="Улога"
                value={form.role}
                onChange={(event) => setForm({ ...form, role: event.target.value as StaffRole })}
              >
                {STAFF_ROLES.map((role) => (
                  <MenuItem key={role.value} value={role.value}>
                    {role.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="body2" color="text.secondary">
              {staffAccessHint(form.role)}
            </Typography>
            <TextField
              label="Функција у школи"
              placeholder="нпр. тренер пионира"
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
            />
            <Box display="flex" gap={1} alignItems="flex-start">
              <TextField
                fullWidth
                label={editing ? 'Нова лозинка' : 'Лозинка'}
                type="text"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                required={!editing}
                helperText={editing ? 'Оставите празно ако се лозинка не мења.' : 'Ову лозинку пренесите особи.'}
              />
              <Button sx={{ mt: 1, flexShrink: 0 }} onClick={() => setForm({ ...form, password: generatePassword() })}>
                Генериши
              </Button>
            </Box>
            <FormControlLabel
              control={
                <Switch checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} />
              }
              label="Налог је активан и може да се пријави"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFormOpen(false)}>Откажи</Button>
          <Button type="submit" form="staff-form" variant="contained" disabled={saveStaff.isPending}>
            {editing ? 'Сачувај' : 'Отвори налог'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(credentials)} onClose={() => setCredentials(null)} fullWidth maxWidth="sm">
        <DialogTitle>Налог је спреман</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>
            {credentials?.fullName} може да се пријави на страници Пријава.
          </Typography>
          <Typography variant="body2">Имејл: {credentials?.email}</Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            Лозинка: {credentials?.password}
          </Typography>
          {copied && (
            <Alert severity="success" sx={{ mt: 2 }}>
              Подаци су копирани.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={async () => {
              if (!credentials) return
              try {
                await navigator.clipboard.writeText(`${credentials.email}\n${credentials.password}`)
                setCopied(true)
              } catch {
                setCopied(false)
              }
            }}
          >
            Копирај
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              setCredentials(null)
              setCopied(false)
            }}
          >
            У реду
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} fullWidth maxWidth="xs">
        <DialogTitle>Брисање налога</DialogTitle>
        <DialogContent>
          <Typography>
            Обрисати налог за {deleteTarget?.fullName}? {staffRoleLabel(deleteTarget?.role)} више неће моћи да се
            пријави.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Откажи</Button>
          <Button
            color="error"
            variant="contained"
            disabled={removeStaff.isPending}
            onClick={() => deleteTarget && removeStaff.mutate(deleteTarget.id)}
          >
            Обриши
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default SchoolStructure

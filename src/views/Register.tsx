'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  Container,
} from '@mui/material'
import { useAuth } from '../contexts/AuthContext'
import { authApi } from '../api/auth'
import { messageFromError } from '../lib/format'

const Register = () => {
  const router = useRouter()
  const { login } = useAuth()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Лозинке се не поклапају')
      return
    }

    if (password.length < 6) {
      setError('Лозинка мора имати најмање 6 карактера')
      return
    }

    setLoading(true)

    try {
      const response = await authApi.register({ email, password, fullName, phone })
      login(response.token, {
        id: response.id,
        email: response.email,
        fullName: response.fullName,
        role: response.role,
      })
      router.push('/roditelj')
    } catch (err: unknown) {
      setError(messageFromError(err, 'Регистрација није успела. Покушајте поново.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ p: { xs: 2, sm: 4 }, mt: { xs: 2, sm: 4 } }}>
        <Typography 
          variant="h4" 
          component="h1" 
          gutterBottom 
          align="center"
          sx={{ fontSize: { xs: '1.75rem', sm: '2.125rem' } }}
        >
          Регистрација родитеља
        </Typography>
        <Typography color="text.secondary" align="center" sx={{ mb: 2 }}>
          Направите налог да пријавите децу, пратите напредак, чланарине и обавештења тренера.
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Име и презиме"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            margin="normal"
            autoComplete="name"
          />
          <TextField
            fullWidth
            label="Имејл"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            margin="normal"
            autoComplete="email"
          />
          <TextField
            fullWidth
            label="Телефон"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            margin="normal"
            autoComplete="tel"
          />
          <TextField
            fullWidth
            label="Лозинка"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            margin="normal"
            autoComplete="new-password"
            helperText="Најмање 6 карактера"
          />
          <TextField
            fullWidth
            label="Потврда лозинке"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            margin="normal"
            autoComplete="new-password"
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={loading}
          >
            {loading ? 'Регистрација...' : 'Региструј се'}
          </Button>
          <Button fullWidth onClick={() => router.push('/login')}>
            Већ имате налог? Пријавите се
          </Button>
        </Box>
      </Paper>
    </Container>
  )
}

export default Register


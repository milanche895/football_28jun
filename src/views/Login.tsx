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
import { landingPath } from '../lib/roles'

const Login = () => {
  const router = useRouter()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await authApi.login({ email, password })
      // Create user object from response (now includes id)
      const userData = {
        id: response.id,
        email: response.email,
        fullName: response.fullName,
        role: response.role,
      }
      login(response.token, userData)
      router.push(landingPath(response.role))
    } catch (err: any) {
      setError(err.response?.data?.message || 'Пријава није успела. Проверите податке.')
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
          Пријава
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Box component="form" onSubmit={handleSubmit}>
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
            label="Лозинка"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            margin="normal"
            autoComplete="current-password"
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={loading}
          >
            {loading ? 'Пријављивање...' : 'Пријави се'}
          </Button>
          <Button fullWidth onClick={() => router.push('/register')}>
            Немате налог? Региструјте се као родитељ
          </Button>
        </Box>
      </Paper>
    </Container>
  )
}

export default Login


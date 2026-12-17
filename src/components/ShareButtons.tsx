'use client'

import { useState } from 'react'
import { Box, Button, Snackbar } from '@mui/material'
import { ContentCopy, Facebook } from '@mui/icons-material'

const ShareButtons = ({ path }: { path: string }) => {
  const [message, setMessage] = useState('')
  const url = `${window.location.origin}${path}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setMessage('Линк је копиран')
    } catch {
      setMessage(`Копирање није успело. Линк: ${url}`)
    }
  }

  return (
    <Box display="flex" gap={1} flexWrap="wrap" sx={{ mt: 4 }}>
      <Button variant="outlined" startIcon={<ContentCopy />} onClick={copy}>
        Копирај линк
      </Button>
      <Button
        variant="contained"
        startIcon={<Facebook />}
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        sx={{ bgcolor: '#1877F2', '&:hover': { bgcolor: '#1464CC' } }}
      >
        Подели на Facebook
      </Button>
      <Snackbar open={Boolean(message)} autoHideDuration={4000} onClose={() => setMessage('')} message={message} />
    </Box>
  )
}

export default ShareButtons

'use client'

import { ChangeEvent, useEffect, useRef, useState } from 'react'
import { Alert, Box, Button, CircularProgress } from '@mui/material'
import { CloudUpload as UploadIcon, Delete as DeleteIcon } from '@mui/icons-material'
import { isAxiosError } from 'axios'
import { uploadsApi, UploadFolder } from '../api/uploads'

const MAX_SIZE_MB = 10

interface ImageUploadProps {
  label: string
  value?: string
  folder: UploadFolder
  onChange: (url: string) => void
  onUploadingChange: (uploading: boolean) => void
}

const ImageUpload = ({ label, value, folder, onChange, onUploadingChange }: ImageUploadProps) => {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      // Ako se dijalog zatvori usred slanja, rezultat se odbacuje.
      mounted.current = false
      onUploadingChange(false)
    }
  }, [onUploadingChange])

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const file = input.files?.[0]
    input.value = ''
    if (!file) return

    setError('')
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`Слика је већа од ${MAX_SIZE_MB} MB`)
      return
    }

    setUploading(true)
    onUploadingChange(true)
    try {
      const url = await uploadsApi.uploadImage(file, folder)
      if (mounted.current) onChange(url)
    } catch (err) {
      if (!mounted.current) return
      const detail = isAxiosError(err) ? err.response?.data?.message : err instanceof Error ? err.message : ''
      setError(detail ? `Слање слике није успело: ${detail}` : 'Слање слике није успело')
    } finally {
      if (mounted.current) {
        setUploading(false)
        onUploadingChange(false)
      }
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {value && (
        <Box
          component="img"
          src={value}
          alt=""
          sx={{ maxWidth: '100%', maxHeight: 200, objectFit: 'contain', alignSelf: 'flex-start' }}
        />
      )}
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Button
          component="label"
          variant="outlined"
          disabled={uploading}
          startIcon={uploading ? <CircularProgress size={18} /> : <UploadIcon />}
        >
          {uploading ? 'Слање...' : label}
          <input type="file" hidden accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleFile} />
        </Button>
        {value && !uploading && (
          <Button color="error" startIcon={<DeleteIcon />} onClick={() => onChange('')}>
            Уклони слику
          </Button>
        )}
      </Box>
      {error && <Alert severity="error">{error}</Alert>}
    </Box>
  )
}

export default ImageUpload

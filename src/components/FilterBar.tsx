'use client'

import { Box, Button, InputAdornment, MenuItem, TextField, Typography } from '@mui/material'
import { Search as SearchIcon } from '@mui/icons-material'

export interface FilterDefinition {
  label: string
  value: string
  onChange: (value: string) => void
  options: readonly { value: string; label: string }[]
}

interface FilterBarProps {
  search: string
  onSearch: (value: string) => void
  placeholder?: string
  filters?: FilterDefinition[]
  shown: number
  total: number
}

const FilterBar = ({ search, onSearch, placeholder, filters = [], shown, total }: FilterBarProps) => {
  const active = Boolean(search.trim()) || filters.some((filter) => filter.value)

  const reset = () => {
    onSearch('')
    filters.forEach((filter) => filter.onChange(''))
  }

  return (
    <Box sx={{ mb: 2 }}>
      <Box display="flex" gap={2} flexWrap="wrap">
        <TextField
          size="small"
          label="Претрага"
          placeholder={placeholder}
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          // Трака зна да стоји унутар форме, па Enter не сме да је пошаље.
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.preventDefault()
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
          sx={{ flex: '2 1 220px' }}
        />
        {filters.map((filter) => (
          <TextField
            key={filter.label}
            select
            size="small"
            label={filter.label}
            value={filter.value}
            onChange={(event) => filter.onChange(event.target.value)}
            SelectProps={{ displayEmpty: true }}
            InputLabelProps={{ shrink: true }}
            sx={{ flex: '1 1 160px' }}
          >
            <MenuItem value="">Све</MenuItem>
            {filter.options.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        ))}
      </Box>
      {active && (
        <Box display="flex" alignItems="center" gap={1} sx={{ mt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Приказано {shown} од {total}
          </Typography>
          <Button size="small" onClick={reset}>
            Обриши филтере
          </Button>
        </Box>
      )}
    </Box>
  )
}

export default FilterBar

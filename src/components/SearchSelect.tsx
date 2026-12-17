'use client'

import { useMemo } from 'react'
import { Autocomplete, TextField } from '@mui/material'
import { matchesSearch } from '../lib/search'

interface Option {
  id: string
  label: string
}

interface SearchSelectProps {
  label: string
  value: string
  options: Option[]
  onChange: (id: string) => void
  required?: boolean
  disabled?: boolean
}

// Падајућа листа у коју може да се куца, за дугачке спискове играча и родитеља.
const SearchSelect = ({ label, value, options, onChange, required, disabled }: SearchSelectProps) => {
  // Родитељ прави нове опције при сваком цртању; изабрана мора да остане исти објекат да се укуцани текст не брише.
  const selectedLabel = options.find((option) => option.id === value)?.label
  const selected = useMemo(
    () => (selectedLabel === undefined ? null : { id: value, label: selectedLabel }),
    [value, selectedLabel]
  )

  return (
    <Autocomplete
      options={options}
      value={selected}
      onChange={(_event, option) => onChange(option?.id || '')}
      isOptionEqualToValue={(option, selected) => option.id === selected.id}
      filterOptions={(items, state) => items.filter((item) => matchesSearch(state.inputValue, item.label))}
      renderOption={(props, option) => (
        <li {...props} key={option.id}>
          {option.label}
        </li>
      )}
      disabled={disabled}
      noOptionsText="Нема резултата"
      renderInput={(params) => <TextField {...params} label={label} required={required} />}
    />
  )
}

export default SearchSelect

import { Box, Chip, FormControl, ListItemText, MenuItem, OutlinedInput, Select, TextField } from "@mui/material"
import React from 'react'

type MultiSelectWithSearchProps<T> = {
  label: string
  items: T[]
  selectedItems?: T[]
  getId: (item: T) => string
  getLabel: (item: T) => string
  onChange: (items: T[] | undefined) => void
}

export function MultiSelectWithSearch<T>({
  label,
  items,
  selectedItems,
  getId,
  getLabel,
  onChange
}: MultiSelectWithSearchProps<T>) {
  const [search, setSearch] = React.useState("")

  const selectedIds = (selectedItems ?? []).map(getId)

  return (
    <FormControl fullWidth size="small">
      {/* <InputLabel id="demo-simple-select-label">{label}</InputLabel> */}
      <Select
        label={label}
        labelId="demo-simple-select-label"
        multiple
        displayEmpty
        value={selectedIds}
        onChange={(e) => {
          const ids = e.target.value as string[]

          const selected = items.filter(item =>
            ids.includes(getId(item))
          )

          onChange(selected.length ? selected : undefined)
        }}
        input={<OutlinedInput />}
        renderValue={(selected) => {
          const ids = selected as string[]

          if (!ids.length) {
            return <span style={{ color: "#aaa" }}>{label}</span>
          }

          return (
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
              {ids.map((id) => {
                const item = items.find(i => getId(i) === id)

                return (
                  <Chip
                    key={id}
                    label={item ? getLabel(item) : id}
                    size="small"
                    onMouseDown={(e) => e.stopPropagation()}
                    onDelete={() => {
                      const updated = (selectedItems ?? [])
                        .filter(i => getId(i) !== id)

                      onChange(updated.length ? updated : undefined)
                    }}
                  />
                )
              })}
            </Box>
          )
        }}
        MenuProps={{
          autoFocus: false,
          disableAutoFocusItem: true,
          slotProps: {
            paper: {
              sx: { maxHeight: 400 }
            }
          }
        }}
        onClose={() => setSearch("")}
      >
        {/* busca */}
        <Box sx={{ p: 1 }}>
          <TextField
            size="small"
            placeholder="Buscar..."
            fullWidth
            value={search}
            autoFocus
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
          />
        </Box>

        {/* lista */}
        {items
          .filter(item =>
            getLabel(item).toLowerCase().includes(search.toLowerCase())
          )
          .map((item) => (
            <MenuItem key={getId(item)} value={getId(item)}>
              <ListItemText primary={getLabel(item)} />
            </MenuItem>
          ))}
      </Select>
    </FormControl>
  )
}

import type { Enum } from 'protobufjs'

import React         from 'react'

import { useField }  from '../form'

interface EnumFieldProps {
  field: Enum
  path: Array<string>
}

export const EnumField = ({ field, path }: EnumFieldProps) => {
  const [value, onChange] = useField(path)
  const selectedValue = typeof value === 'string' ? (field.values[value] ?? value) : value

  return (
    <div style={{ padding: '16px 16px' }}>
      <select
        value={
          typeof selectedValue === 'number' || typeof selectedValue === 'string'
            ? selectedValue
            : ''
        }
        onChange={(event) => {
          onChange(Number(event.currentTarget.value))
        }}
      >
        {Object.keys(field.values).map((label) => (
          <option key={label} value={field.values[label]}>
            {label}
          </option>
        ))}
      </select>
    </div>
  )
}

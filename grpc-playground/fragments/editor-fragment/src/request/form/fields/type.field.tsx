/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable react/jsx-no-useless-fragment */

import React                      from 'react'
import type { Field }             from 'protobufjs'

import { Type }                   from 'protobufjs'
import { Enum }                   from 'protobufjs'
import { MapField }               from 'protobufjs'

import { getDefaultRepeatedItem } from '@grpc-playground/data-registry'

import { SCALAR_TYPES }           from './constants'
import { EnumField }              from './enum.field'
import { GroupField }             from './group.field'
import { RepeatedField }          from './repeated.field'
import { ScalarField }            from './scalar.field'

export interface TypeFieldProps {
  field: Field
  path: Array<string>
  ancestors: Array<Type>
}

const RepeatedTypeField = ({ field, path, ancestors }: TypeFieldProps) => (
  <RepeatedField
    name={field.name}
    path={path}
    getDefaultItem={() =>
      field.parent instanceof Type ? getDefaultRepeatedItem(field.parent, field.name) : undefined
    }
  >
    {(childPath) =>
      field.resolvedType instanceof Type ? (
        <TypeFields
          key={childPath.join('.')}
          path={childPath}
          type={field.resolvedType}
          ancestors={ancestors}
        />
      ) : (
        <TypeField key={childPath.join('.')} field={field} path={childPath} ancestors={ancestors} />
      )
    }
  </RepeatedField>
)

export interface TypeFieldsProps {
  type: Type
  path?: Array<string>
  ancestors?: Array<Type>
}

export const TypeFields = ({ type, path = [], ancestors = [] }: TypeFieldsProps) => {
  const ancestry = [...ancestors, type]
  const nodes = type.fieldsArray.reduce<Array<React.ReactElement>>((result, field) => {
    field.resolve()

    if (field.resolvedType instanceof Type && ancestry.includes(field.resolvedType)) {
      return result
    }

    const fieldPath = [...path, field.name]
    const key = fieldPath.join('.')

    if (field.repeated) {
      result.push(
        <RepeatedTypeField key={key} field={field} path={fieldPath} ancestors={ancestry} />
      )
    } else {
      result.push(<TypeField key={key} field={field} path={fieldPath} ancestors={ancestry} />)
    }

    return result
  }, [])

  return <>{nodes}</>
}

const TypeField = ({ field, path, ancestors }: TypeFieldProps) => {
  const key = path.join('.')

  if (field instanceof MapField) {
    return <div style={{ padding: '16px 0px' }}>Not implemented</div>
  }

  if (field.resolvedType instanceof Type) {
    return (
      <GroupField key={key} name={field.name} path={path}>
        <TypeFields type={field.resolvedType} path={path} ancestors={ancestors} />
      </GroupField>
    )
  }

  if (field.resolvedType instanceof Enum) {
    return <EnumField key={key} field={field.resolvedType} path={path} />
  }

  if (SCALAR_TYPES.includes(field.type)) {
    return <ScalarField key={key} field={field} path={path} />
  }

  return null
}

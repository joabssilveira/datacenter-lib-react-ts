import { Box, Chip, ListItemText } from '@mui/material'
import axios, { AxiosResponse } from 'axios'
import { CommonUtils } from 'fwork-jsts-common'
import { AutocompleteClientComponent } from 'fwork-react-mui-ext'
import { buildQueryParams, GQLGetResponse, GQLWhere, Nested } from 'goqlite-client'
import { ApiRoutesNames, IGeographicRegion, RegionType, RegionTypeOptions } from 'datacenter-lib-common-ts'

import { browserLang } from 'fwork-jsts-browser'
import React, { FC, useCallback } from 'react'
import { useCommonSettings } from '../../providers/commonSettingsProvider'
import { SelectPropsBase } from './common'

export type SelectGeographicRegionProps = {
  types?: RegionType[]
} & SelectPropsBase<IGeographicRegion>

export const SelectGeographicRegionComponent: FC<SelectGeographicRegionProps> = ({
  label,
  error,
  helperText,
  onGetNested,
  where: additionalWhere,
  types,
  ...props
}) => {
  const settings = useCommonSettings()
  const showTypeChip = (types?.length ?? 0) > 1

  const handleOnGetData = async (filter: string, key: boolean) => {
    let where: GQLWhere<IGeographicRegion> | undefined

    if (!CommonUtils.isNullOrEmpty(filter)) {
      where = key
        ? {
          uuid: filter
        }
        : {
          name: {
            $ilike: filter
          }
        }
    }

    if (types != null && types.length > 0) {
      const typeWhere: GQLWhere<IGeographicRegion> = {
        type: {
          $in: types as any
        }
      }

      where = where
        ? {
          $and: [
            where,
            typeWhere
          ]
        }
        : typeWhere
    }

    if (additionalWhere) {
      where = where
        ? {
          $and: [
            additionalWhere,
            where
          ]
        }
        : additionalWhere
    }

    const _defaultNested: Nested<IGeographicRegion> = {
      parent: {
        nested: {
          parent: {
            nested: {
              parent: true
            }
          }
        }
      }
    }

    const response: AxiosResponse<GQLGetResponse<IGeographicRegion>> =
      await axios.get(
        `${settings.DC_APIURL}${ApiRoutesNames.geographicRegions}`,
        {
          params: buildQueryParams<IGeographicRegion>({
            where,
            nested: onGetNested?.(_defaultNested) ?? _defaultNested,
            limit: 20
          })
        }
      )

    if (response.status === 200 && response.data.payload)
      response.data.payload.sort((a, b) => a.name.localeCompare(b.name, browserLang, { sensitivity: 'base' }))

    return response.data?.payload
  }

  const renderOption = useCallback(
    (
      optionProps: React.HTMLAttributes<HTMLLIElement> & { key: any },
      option: IGeographicRegion,
    ) => selectGeographicRegionComponentRenderOption(optionProps, option, showTypeChip),
    [showTypeChip]
  )

  return (
    <AutocompleteClientComponent
      {...props}
      getAllOnOpen={
        props.getAllOnOpen != null
          ? props.getAllOnOpen
          : false
      }
      inputValueKeyName="name"
      onGetData={handleOnGetData}
      textFieldProps={{ label: label ?? 'Região', error, helperText }}
      renderOption={renderOption}
    />
  )
}

export const selectGeographicRegionComponentRenderOption = (
  props: React.HTMLAttributes<HTMLLIElement> & { key: any },
  option: IGeographicRegion,
  showTypeChip: boolean = false,
) => {
  const { key, ...optionProps } = props

  return <Box
    key={option.uuid}
    component="li"
    {...optionProps}
  >
    <ListItemText
      primary={
        <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} >
          <label>{getGeographicRegionPath(option)}</label>
          {showTypeChip && (
            <Chip
              size="small"
              variant="outlined"
              label={RegionTypeOptions[option.type]?.desc ?? option.type}
              sx={{ flexShrink: 0, mt: 0.5 }}
            />
          )}
        </span>
      }
      secondary={
        <span style={{ display: 'flex', justifyContent: 'space-between' }} >
          <label>
            {option.br_ibge_full_code ?? option.br_ibge_code}
          </label>
        </span>
      }
    />
  </Box>
}

export const getGeographicRegionPath = (region: IGeographicRegion): string => {
  let result = region.name
  if (region.parent)
    result = `${result}, ${getGeographicRegionPath(region.parent)}`
  return result
}

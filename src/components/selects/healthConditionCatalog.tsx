import { Box, ListItemText } from '@mui/material'
import axios, { AxiosResponse } from 'axios'
import { CommonUtils } from 'fwork-jsts-common'
import { AutocompleteClientComponent } from 'fwork-react-mui-ext'
import { GQLGetResponse, buildQueryParams, GQLWhere } from 'goqlite-client'
import { ApiRoutesNames, HealthConditionCatalogUtils, HealthConditionTypeOptions, IHealthConditionCatalog } from 'datacenter-lib-common-ts'
import React, { FC } from 'react'
import { browserLang } from 'fwork-jsts-browser'
import { useCommonSettings } from '../../providers/commonSettingsProvider'
import { SelectPropsBase } from './common'

export const SelectHealthConditionCatalogsComponent: FC<
  SelectPropsBase<IHealthConditionCatalog>
> = ({
  label,
  error,
  helperText,
  onGetNested,
  where: additionalWhere,
  ...props
}) => {
    const settings = useCommonSettings()

    const handleOnGetData = async (filter: string, key: boolean) => {
      let where: GQLWhere<IHealthConditionCatalog> | undefined

      if (!CommonUtils.isNullOrEmpty(filter)) {
        where = key
          ? { uuid: filter }
          : HealthConditionCatalogUtils.getFullTextSearchWhere(filter)
      }

      if (additionalWhere) {
        where = {
          $and: [
            additionalWhere,
            {
              ...where,
            },
          ],
        }
      }

      const response: AxiosResponse<
        GQLGetResponse<IHealthConditionCatalog>
      > = await axios.get(
        `${settings.DC_APIURL}${ApiRoutesNames.healthConditionCatalogs}`,
        {
          params: buildQueryParams({
            where,
            limit: 20,
          }),
        }
      )

      if (response.status === 200 && response.data.payload) {
        HealthConditionCatalogUtils.sort({
          data: response.data.payload,
          lang: browserLang,
        })
      }

      return response.data.payload
    }

    return (
      <AutocompleteClientComponent
        {...props}

        getAllOnOpen={props.getAllOnOpen != null ? props.getAllOnOpen : true}
        inputValueKeyName="name"
        onGetData={handleOnGetData}
        textFieldProps={{
          label: label ?? 'Condições de Saúde',
          error,
          helperText,
        }}
        renderOption={selectHealthConditionCatalogRenderOption}
      />
    )
  }

export const selectHealthConditionCatalogRenderOption = (
  props: React.HTMLAttributes<HTMLLIElement> & { key: any },
  option: IHealthConditionCatalog,
) => {
  const { key, ...optionProps } = props

  return (
    <Box
      key={option.uuid}
      component="li"
      {...optionProps}
    >
      <ListItemText
        primary={option.name}
        secondary={HealthConditionTypeOptions[option.type]?.desc}
      />
    </Box>
  )
}

import { Box, ListItemText, Typography } from '@mui/material'
import axios, { AxiosResponse } from 'axios'
import { CommonUtils } from 'fwork-jsts-common'
import { AutocompleteClientComponent } from 'fwork-react-mui-ext'
import { GQLGetResponse, buildQueryParams, GQLWhere } from 'goqlite-client'
import { ApiRoutesNames, IdentityDocumentIssuerUtils, IIdentityDocumentIssuer } from 'datacenter-lib-common-ts'
import React, { FC } from 'react'
import { browserLang } from 'fwork-jsts-browser'
import { SelectPropsBase } from './common'
import { useCommonSettings } from '../../providers/commonSettingsProvider'

export const SelectIdentityDocumentIssuerComponent: FC<SelectPropsBase<IIdentityDocumentIssuer>> = ({
  label,
  error,
  helperText,
  onGetNested,
  where: additionalWhere,
  ...props
}) => {
  const settings = useCommonSettings()

  const handleOnGetData = async (filter: string, key: boolean) => {
    let where: GQLWhere<IIdentityDocumentIssuer> | undefined

    if (!CommonUtils.isNullOrEmpty(filter)) {
      where = key ? {
        uuid: filter
      } : IdentityDocumentIssuerUtils.getFullTextSearchWhere(filter)
    }
    if (additionalWhere)
      where = {
        $and: [
          additionalWhere,
          {
            ...where
          }
        ]
      }

    const response: AxiosResponse<GQLGetResponse<IIdentityDocumentIssuer>> = await axios.get(
      `${settings.DC_APIURL}${ApiRoutesNames.identityDocumentIssuers}`,
      {
        params: buildQueryParams<IIdentityDocumentIssuer>({
          where,
          limit: 20
        })
      }
    )

    if (response.status == 200 && response.data.payload) {
      IdentityDocumentIssuerUtils.sort({ data: response.data.payload, lang: browserLang })
    }

    return response.data?.payload
  }

  return <>
    <AutocompleteClientComponent
      {...props}

      getAllOnOpen={props.getAllOnOpen != null ? props.getAllOnOpen : false}
      inputValueKeyName="name"
      onGetData={handleOnGetData}
      textFieldProps={{
        label: label ?? 'Órgãos Emissores',
        error,
        helperText,
      }}
      renderOption={selectIdentityDocumentIssuerRenderOption}
    />
  </>
}

export const selectIdentityDocumentIssuerRenderOption = (
  props: React.HTMLAttributes<HTMLLIElement> & { key: any },
  option: IIdentityDocumentIssuer,
) => {
  const { key, ...optionProps } = props

  return (
    <Box
      key={option.uuid}
      component="li"
      {...optionProps}
    >
      <ListItemText
        primary={
          <span
            style={{
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <label>{option.name}</label>

            {option.code && (
              <Typography variant="caption">
                {option.code}
              </Typography>
            )}
          </span>
        }
      />
    </Box>
  )
}

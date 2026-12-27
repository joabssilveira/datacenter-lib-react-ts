import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import { Box, Chip, IconButton, ListItemText, Typography } from '@mui/material'
import { format } from '@react-input/mask'
import axios, { AxiosResponse } from 'axios'
import { browserLang } from 'fwork-jsts-browser'
import { CommonUtils } from 'fwork-jsts-common'
import { AutocompleteClientComponent, resolveReplacement } from 'fwork-react-mui-ext'
import { buildQueryParams, GQLGetResponse, GQLWhere, Nested } from 'goqlite-client'
import { ApiRoutesNames, ILegalPerson, LegalPersonTypeOptions, LegalPersonUtils } from 'datacenter-lib-common-ts'
import React, { FC, useState } from 'react'
import { useCommonSettings } from '../../providers/commonSettingsProvider'
import { LegalPersonDataModalComponent } from '../legalPerson/modal/modal'
import { SelectPropsBase } from './common'

export const SelectLegalPersonComponent: FC<SelectPropsBase<ILegalPerson> & {
  infoTitle: string
}> = ({
  label,
  error,
  helperText,
  onGetNested,
  where: additionalWhere,

  // 
  infoTitle,
  // 

  ...props
}) => {
    const settings = useCommonSettings()
    const [selected, setSelected] = useState<ILegalPerson | null>()

    const handleOnGetData = async (filter: string, key: boolean) => {
      let where: GQLWhere<ILegalPerson> | undefined

      if (!CommonUtils.isNullOrEmpty(filter)) {
        where = key
          ? { uuid: filter }
          : {
            $or: [
              { name: { $ilike: filter } },
              { nationalId: { $ilike: filter } },
              { email: { $ilike: filter } },
            ],
          }
      }

      if (additionalWhere) {
        where = {
          $and: [
            additionalWhere,
            {
              ...(where ?? {}),
            },
          ],
        }
      }

      const _defaultNested: Nested<ILegalPerson> = {
        ...LegalPersonUtils.fullNested(),
      }

      const response: AxiosResponse<GQLGetResponse<ILegalPerson>> =
        await axios.get(
          `${settings.DC_APIURL}${ApiRoutesNames.legalPersons}`,
          {
            params: buildQueryParams<ILegalPerson>({
              where,
              nested: onGetNested?.(_defaultNested) ?? _defaultNested,
              limit: 20,
            }),
          }
        )

      if (response.status === 200 && response.data.payload) {
        response.data.payload.sort((a, b) =>
          (a.name ?? '').localeCompare(
            b.name ?? '',
            browserLang
          )
        )
      }

      return response.data?.payload
    }

    return <>
      {selected != null && <LegalPersonDataModalComponent
        legalPerson={selected}
        title={infoTitle}
        open={!!selected}
        onClose={() => {
          setSelected(null)
        }}
      />}

      <AutocompleteClientComponent
        {...props}
        getAllOnOpen={
          props.getAllOnOpen != null
            ? props.getAllOnOpen
            : true
        }
        inputValueKeyName="name"
        onGetData={handleOnGetData}
        textFieldProps={{
          label: label ?? 'Pessoa',
          error,
          helperText,
        }}
        renderOption={(
          props: React.HTMLAttributes<HTMLLIElement> & { key: React.Key },
          option: ILegalPerson,
        ) => {
          return selectLegalPersonComponentRenderOption(
            (option) => {
              setSelected(option)
            },
            props,
            option,
          )
        }}
      />
    </>
  }

export const SelectLegalPersonComponentItem = (props: {
  onInfoClick: (option: ILegalPerson) => void,
  props: React.HTMLAttributes<HTMLLIElement> & { key: React.Key },
  option: ILegalPerson,
}) => {
  const { option, props: p, onInfoClick, } = props
  const { key, ...optionProps } = p

  return <>
    <Box
      key={option.uuid}
      component="li"
      {...optionProps}
    >
      <ListItemText
        slotProps={{
          primary: { component: 'div' },
          secondary: { component: 'div' },
        }}
        primary={
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Typography variant="body2">
              {option.name}
            </Typography>

            <Chip
              size="small"
              variant="outlined"
              label={LegalPersonTypeOptions[option.type]?.desc ?? '—'}
            />
          </Box>
        }
        secondary={
          <Box
            sx={{
              marginTop: 1,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'end',
              gap: 2,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Typography variant="caption">
                {option?.nationalIdIdentityDocument?.mask && option.nationalIdIdentityDocument?.replacement
                  ? format(option.nationalId, {
                    mask: option?.nationalIdIdentityDocument?.mask,
                    replacement: resolveReplacement({
                      replacement: option.nationalIdIdentityDocument?.replacement,
                    }),
                  })
                  : option?.nationalId}
              </Typography>

              <Typography variant="caption">
                {option.email ?? ''}
              </Typography>

            </Box>
            <IconButton
              onClick={(e) => {
                e.stopPropagation()
                onInfoClick(option)
              }}
            >
              <InfoOutlinedIcon
                fontSize="small"
                color="action"
              />
            </IconButton>
          </Box>
        }
      />
    </Box>
  </>
}

export const selectLegalPersonComponentRenderOption = (
  onInfoClick: (option: ILegalPerson) => void,
  props: React.HTMLAttributes<HTMLLIElement> & { key: React.Key },
  option: ILegalPerson,
) => {

  const { key } = props
  return <SelectLegalPersonComponentItem key={key} option={option} props={props} onInfoClick={onInfoClick} />
}

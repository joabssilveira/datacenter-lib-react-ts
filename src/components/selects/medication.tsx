import axios, { AxiosResponse } from 'axios'
import { CommonUtils } from 'fwork-jsts-common'
import { AutocompleteClientComponent } from 'fwork-react-mui-ext'
import { GQLGetResponse, buildQueryParams, GQLWhere } from 'goqlite-client'
import { ApiRoutesNames, IMedication, MedicationUtils } from 'datacenter-lib-common-ts'
import React, { FC } from 'react'
import { browserLang } from 'fwork-jsts-browser'
import { useCommonSettings } from '../../providers/commonSettingsProvider'
import { SelectPropsBase } from './common'

export const SelectMedicationComponent: FC<
  SelectPropsBase<IMedication>
> = ({
  label,
  error,
  helperText,
  where: additionalWhere,
  ...props
}) => {
    const settings = useCommonSettings()

    const handleOnGetData = async (filter: string, key: boolean) => {
      let where: GQLWhere<IMedication> | undefined

      if (!CommonUtils.isNullOrEmpty(filter)) {
        where = key
          ? { uuid: filter }
          : MedicationUtils.getFullTextSearchWhere(filter)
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
        GQLGetResponse<IMedication>
      > = await axios.get(
        `${settings.DC_APIURL}${ApiRoutesNames.medications}`,
        {
          params: buildQueryParams({
            where,
            limit: 20,
          }),
        }
      )

      if (response.status === 200 && response.data.payload) {
        MedicationUtils.sort({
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
          label: label ?? 'Medicamentos',
          error,
          helperText,
        }}
      />
    )
  }

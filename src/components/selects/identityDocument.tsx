import axios, { AxiosResponse } from 'axios'
import { ApiRoutesNames, IIdentityDocument } from 'datacenter-lib-common-ts'
import { browserLang } from 'fwork-jsts-browser'
import { CommonUtils } from 'fwork-jsts-common'
import {
  AutocompleteClientComponentExt, AutocompleteClientExtOptionType,
  IAutocompleteClientExtOption,
} from 'fwork-react-mui-ext'
import { buildQueryParams, GQLGetResponse, GQLWhere } from 'goqlite-client'
import React, {
  FC,
  useRef,
} from 'react'
import { useCommonSettings } from '../../providers/commonSettingsProvider'
import { IdentityDocumentComponent } from '../identityDocument'
import { SelectPropsBaseExt } from './common'

export type SelectIdentityDocumentComponentProps = SelectPropsBaseExt<IIdentityDocument> & {
  // exibe a opcao de cadastrar um novo tipo de documento. Precisa do Provider do redux no app
  createOption?: {
    // grupo de trabalho do novo documento. Se nao for informado o usuario escolhe
    workgroupUuid?: string,
  }
}

export const SelectIdentityDocumentComponent: FC<SelectIdentityDocumentComponentProps> = ({
  label,
  error,
  helperText,
  onGetNested,
  where: additionalWhere,
  createOption,
  ...props
}) => {
  const settings = useCommonSettings()
  const addOptionCloseRef = useRef<() => void>(() => { })
  const updateOptionsWithValueRef = useRef<(value: IAutocompleteClientExtOption<IIdentityDocument>) => void>(() => { })

  const handleOnGetData = async (filter: string, key: boolean) => {
    let where: GQLWhere<IIdentityDocument> | undefined

    if (!CommonUtils.isNullOrEmpty(filter)) {
      where = key ? {
        uuid: filter
      } : {
        name: { $ilike: filter }
      }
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

    const response: AxiosResponse<GQLGetResponse<IIdentityDocument>> = await axios.get(
      `${settings.DC_APIURL}${ApiRoutesNames.identityDocuments}`,
      {
        params: buildQueryParams<IIdentityDocument>({
          where,
          nested: onGetNested?.(undefined),
          limit: 20
        })
      }
    )

    if (response.status == 200) {
      response.data.payload?.sort((a, b) => a.name.localeCompare(b.name, browserLang))
    }

    return response.data?.payload?.map(p => ({
      id: p.uuid,
      data: p,
      type: AutocompleteClientExtOptionType.item
    }))
  }

  return <AutocompleteClientComponentExt<IIdentityDocument>
    {...props}

    getAllOnOpen={props.getAllOnOpen != null ? props.getAllOnOpen : true}
    inputValueKeyName="data.name"
    onGetData={handleOnGetData}
    textFieldProps={{
      label: label ?? 'Tipo do Documento',
      error,
      helperText,
    }}

    addOption={createOption ? {
      el: <IdentityDocumentComponent
        showInDialog
        workgroupUuid={createOption.workgroupUuid}
        onSaveSuccess={(data) => {
          const option: IAutocompleteClientExtOption<IIdentityDocument> = {
            id: data.uuid,
            data,
            type: AutocompleteClientExtOptionType.item,
          }

          addOptionCloseRef.current()
          updateOptionsWithValueRef.current(option)
          props.onChangeItem?.(option)
        }}
        onCancel={() => addOptionCloseRef.current()}
      />,
      closeRef: addOptionCloseRef,
    } : undefined}
    updateOptionsWithValueRef={createOption ? updateOptionsWithValueRef : props.updateOptionsWithValueRef}
  />
}

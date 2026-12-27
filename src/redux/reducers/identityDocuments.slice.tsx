import { createAsyncThunk, createSlice, PayloadAction, Slice } from '@reduxjs/toolkit'
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios'
import { ApiRoutesNames, IIdentityDocument } from 'datacenter-lib-common-ts'
import { browserLang } from 'fwork-jsts-browser'
import { ApiClientUtils, StrictOmit } from 'fwork-jsts-common'
import { buildQueryParams, GQLGetRequestParams, GQLGetResponse, GQLWhere } from 'goqlite-client'
import { CrudType, EntityCreated, EntityUpdated, hubUpdateValue } from './updates.slice'

export type IdentityDocumentsFilter = {
  searchText?: string,
  workgroupUuid: string,
}

export type IdentityDocumentsOptions = {
  where?: IdentityDocumentsFilter,
} & StrictOmit<GQLGetRequestParams<IIdentityDocument>, 'where'>

export interface IIdentityDocumentsState {
  payload?: IIdentityDocument[],
  loading?: boolean,
  where?: GQLWhere<IIdentityDocument>,

  options?: IdentityDocumentsOptions
}

// chave em que o app deve registrar o reducer no store
export type IdentityDocumentsRootState = {
  identityDocumentsState: IIdentityDocumentsState
}

const initState: IIdentityDocumentsState = {}

export const identityDocumentsStateLoadFromApi = createAsyncThunk(
  'identityDocumentsStateLoadFromApi',
  async (args: {
    baseApiUrl: string,
    config?: AxiosRequestConfig<IIdentityDocument> | undefined
    onSuccess?: (apiRes: AxiosResponse<GQLGetResponse<IIdentityDocument>> | undefined) => void,
    onError?: (msg?: string) => void,
    onFinally?: (apiRes: AxiosResponse<GQLGetResponse<IIdentityDocument>> | undefined) => void
  }, { getState }) => {
    const { baseApiUrl, config, onSuccess, onError, onFinally } = args

    let apiRes: AxiosResponse<GQLGetResponse<IIdentityDocument>> | undefined
    try {
      const state = (getState() as IdentityDocumentsRootState).identityDocumentsState

      apiRes = await axios.get(
        `${baseApiUrl}${ApiRoutesNames.identityDocuments}`,
        {
          ...config,
          params: {
            ...config?.params,
            ...state.options ? buildQueryParams<IIdentityDocument>({
              ...state.options,
              where: state.where,
              nested: {
                workgroup: true
              }
            }) : undefined
          }
        }
      )

      if (apiRes?.status == 200) {
        apiRes.data.payload?.sort((a, b) => a.name.localeCompare(b.name, browserLang))
        onSuccess?.(apiRes)
      }
      else
        onError?.(apiRes?.statusText)

      // apenas o payload: o AxiosResponse completo nao é serializavel e gera alerta no redux
      return apiRes?.data.payload
    } catch (error) {
      onError?.(ApiClientUtils.getErrorMessage(error))
      return undefined
    } finally {
      onFinally?.(apiRes)
    }
  }
)

export const identityDocumentsSliceName = 'identityDocumentsSlice'
// tipo explicito: o inferido e grande demais para o tsc gerar as declaracoes
export const identityDocumentsSlice: Slice<IIdentityDocumentsState, {
  clear: (state: IIdentityDocumentsState) => void,
  setOptions: (state: IIdentityDocumentsState, action: PayloadAction<IdentityDocumentsOptions>) => void,
}> = createSlice({
  name: identityDocumentsSliceName,
  initialState: initState,
  reducers: {
    clear: (state) => {
      state.payload = []
    },
    setOptions: (state, action: PayloadAction<IdentityDocumentsOptions>) => {
      state.where = {
        workgroupUuid: action.payload.where?.workgroupUuid
      }
      if (action.payload.where?.searchText)
        state.where.name = { $ilike: action.payload.where.searchText }

      state.options = action.payload
    },
  },
  extraReducers: (builder) => {
    builder.addCase(identityDocumentsStateLoadFromApi.pending, (state) => {
      if (!state.options)
        state.options = {}
      state.loading = true
    })
    builder.addCase(identityDocumentsStateLoadFromApi.fulfilled, (state, response) => {
      state.loading = false
      state.payload = response.payload
    })
    builder.addCase(identityDocumentsStateLoadFromApi.rejected, (state) => {
      state.loading = false
    })
    // reflete na lista o que foi salvo na tela de detalhes
    builder.addCase(hubUpdateValue, (state, action) => {
      if (action.payload.updatedEntityName != 'identityDocuments') return

      Object.entries(action.payload.value).forEach(([uuid, update]) => {
        if (update.type == CrudType.delete) {
          state.payload = state.payload?.filter(i => i.uuid != uuid)
          return
        }

        const entity: IIdentityDocument = (update as EntityCreated | EntityUpdated).entity
        // a lista exibe apenas um grupo de trabalho
        const inList = entity.workgroupUuid == state.options?.where?.workgroupUuid
        const index = state.payload?.findIndex(i => i.uuid == uuid) ?? -1

        if (!inList)
          state.payload = state.payload?.filter(i => i.uuid != uuid)
        else if (index >= 0)
          // mantem as relacoes ja carregadas na lista (workgroup)
          state.payload![index] = { ...state.payload![index], ...entity }
        else if (update.type == CrudType.create)
          state.payload?.unshift(entity)
      })
    })
  }
})

export const {
  clear: clearIdentityDocumentsPersistor,
  setOptions: identityDocumentsSetOptions
} = identityDocumentsSlice.actions

export default identityDocumentsSlice.reducer

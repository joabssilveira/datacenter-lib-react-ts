import { createAsyncThunk, createSlice, PayloadAction, Slice } from '@reduxjs/toolkit'
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios'
import { ApiRoutesNames, IMedication } from 'datacenter-lib-common-ts'
import { browserLang } from 'fwork-jsts-browser'
import { ApiClientUtils, StrictOmit } from 'fwork-jsts-common'
import { buildQueryParams, GQLGetRequestParams, GQLGetResponse, GQLWhere } from 'goqlite-client'
import { CrudType, EntityCreated, EntityUpdated, hubUpdateValue } from './updates.slice'

export type MedicationsFilter = {
  searchText?: string,
  workgroupUuid: string,
}

export type MedicationsOptions = {
  where?: MedicationsFilter,
} & StrictOmit<GQLGetRequestParams<IMedication>, 'where'>

export interface IMedicationsState {
  payload?: IMedication[],
  loading?: boolean,
  where?: GQLWhere<IMedication>,

  options?: MedicationsOptions
}

// chave em que o app deve registrar o reducer no store
export type MedicationsRootState = {
  medicationsState: IMedicationsState
}

const initState: IMedicationsState = {}

export const medicationsStateLoadFromApi = createAsyncThunk(
  'medicationsStateLoadFromApi',
  async (args: {
    baseApiUrl: string,
    config?: AxiosRequestConfig<IMedication> | undefined
    onSuccess?: (apiRes: AxiosResponse<GQLGetResponse<IMedication>> | undefined) => void,
    onError?: (msg?: string) => void,
    onFinally?: (apiRes: AxiosResponse<GQLGetResponse<IMedication>> | undefined) => void
  }, { getState }) => {
    const { baseApiUrl, config, onSuccess, onError, onFinally } = args

    let apiRes: AxiosResponse<GQLGetResponse<IMedication>> | undefined
    try {
      const state = (getState() as MedicationsRootState).medicationsState

      apiRes = await axios.get(
        `${baseApiUrl}${ApiRoutesNames.medications}`,
        {
          ...config,
          params: {
            ...config?.params,
            ...state.options ? buildQueryParams<IMedication>({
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

export const medicationsSliceName = 'medicationsSlice'
// tipo explicito: o inferido e grande demais para o tsc gerar as declaracoes
export const medicationsSlice: Slice<IMedicationsState, {
  clear: (state: IMedicationsState) => void,
  setOptions: (state: IMedicationsState, action: PayloadAction<MedicationsOptions>) => void,
}> = createSlice({
  name: medicationsSliceName,
  initialState: initState,
  reducers: {
    clear: (state) => {
      state.payload = []
    },
    setOptions: (state, action: PayloadAction<MedicationsOptions>) => {
      state.where = {
        workgroupUuid: action.payload.where?.workgroupUuid
      }
      if (action.payload.where?.searchText)
        state.where.name = { $ilike: action.payload.where.searchText }

      state.options = action.payload
    },
  },
  extraReducers: (builder) => {
    builder.addCase(medicationsStateLoadFromApi.pending, (state) => {
      if (!state.options)
        state.options = {}
      state.loading = true
    })
    builder.addCase(medicationsStateLoadFromApi.fulfilled, (state, response) => {
      state.loading = false
      state.payload = response.payload
    })
    builder.addCase(medicationsStateLoadFromApi.rejected, (state) => {
      state.loading = false
    })
    // reflete na lista o que foi salvo na tela de detalhes
    builder.addCase(hubUpdateValue, (state, action) => {
      if (action.payload.updatedEntityName != 'medications') return

      Object.entries(action.payload.value).forEach(([uuid, update]) => {
        if (update.type == CrudType.delete) {
          state.payload = state.payload?.filter(i => i.uuid != uuid)
          return
        }

        const entity: IMedication = (update as EntityCreated | EntityUpdated).entity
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
  clear: clearMedicationsPersistor,
  setOptions: medicationsSetOptions
} = medicationsSlice.actions

export default medicationsSlice.reducer

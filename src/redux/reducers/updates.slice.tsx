// import { createSlice, PayloadAction } from '@reduxjs/toolkit'

// valor da chave (pk)
export type EntityKeyValue = any

// data da atualizacao
export type DateTimeUnix = number

export enum CrudType {
  create,
  update,
  delete,
}

export interface EntityCrud {
  type: CrudType
  key: EntityKeyValue,
  datetimeunix: DateTimeUnix
}

// instancia criada
export interface EntityCreated extends EntityCrud {
  type: typeof CrudType.create,
  entity: any,
}

// instancia atualizada
export interface EntityUpdated extends EntityCrud {
  type: typeof CrudType.update,
  entity: any,
}

// nao precisa de instancia. a chave ja resolve
export interface EntityDeleted extends EntityCrud {
  type: typeof CrudType.delete,
}

export type UpdatedList = Record<EntityKeyValue, EntityCrud>

// export type HubUpdateValueAction = { updatedEntityName: keyof typeof initState, value: UpdatedList }

export type HubUpdatesState = {
  // identityDocuments?: UpdatedList,
  // medications?: UpdatedList,
  // healthConditionCatalog?: UpdatedList,
}

// const initState: HubUpdatesState = {

// }

// export const hubUpdatesSlice = createSlice({
//   name: 'hubUpdatesSlice',
//   initialState: initState,
//   reducers: {
//     updateValue: (state, action: PayloadAction<HubUpdateValueAction>) => {
//       state[action.payload.updatedEntityName] = action.payload.value
//     },
//   },
// })

// export const {
//   updateValue: hubUpdateValue,
// } = hubUpdatesSlice.actions

// export default hubUpdatesSlice.reducer
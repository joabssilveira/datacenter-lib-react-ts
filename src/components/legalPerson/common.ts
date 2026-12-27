import { CrudModelStatus, CrudModelStatusType } from '../../types'

type Item = { uuid?: string }

export const isItemDeleted = <T extends Item>(item: T) =>
  (item as CrudModelStatus<T>)._status == CrudModelStatusType.deleted

// altera um item da lista. Os que ja existem no servidor passam a ser sinalizados como alterados
export const updateItem = <T extends Item>(items: T[], uuid: string | undefined, changes: Partial<T>): T[] =>
  items.map(item => item.uuid == uuid ? {
    ...item,
    ...changes,
    _status: (item as CrudModelStatus<T>)._status ?? CrudModelStatusType.updated,
  } : item)

// remove um item da lista. Os que ja existem no servidor sao mantidos e sinalizados como removidos
export const removeItem = <T extends Item>(items: T[], uuid: string | undefined): T[] =>
  items
    .filter(item => item.uuid != uuid || (item as CrudModelStatus<T>)._status != CrudModelStatusType.created)
    .map(item => item.uuid == uuid ? {
      ...item,
      _status: CrudModelStatusType.deleted,
    } : item)

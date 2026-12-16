import { NestedKeys } from "goqlite-client"

export type SortSettings<T> = {
  field: NestedKeys<T>,
  type: 'asc' | 'desc'
}
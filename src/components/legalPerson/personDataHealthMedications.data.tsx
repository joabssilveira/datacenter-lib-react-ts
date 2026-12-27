import { alpha, Button, IconButton, Tooltip, useTheme } from '@mui/material'
import { IPersonMedication } from 'datacenter-lib-common-ts'
import React, { FC, useState } from 'react'
import { FaTrash } from 'react-icons/fa'
import { IoIosAdd } from 'react-icons/io'
import { uuidv7 } from 'uuidv7'
import { CrudModelStatus, CrudModelStatusType } from '../../types'
import { OutlinedInput } from '../common/inputs'
import { OutlinedSelectMedicationComponent } from '../common/inputs/selects'
import { DetailsGridComponent } from '../details'
import { isItemDeleted, removeItem, updateItem } from './common'
import style from './style.module.scss'

export type PersonDataMedicationsComponentProps = {
  // fk
  legalPersonUuid: string,
  // grupo de trabalho usado pra filtrar as opcoes
  workgroupUuid: string | undefined,
  // initdata[]
  initData: Partial<IPersonMedication>[] | undefined
  // onchangedata
  onChangeData: (data: Partial<IPersonMedication>[]) => void | undefined,
  // showerrors
  showErrors?: boolean,
  // disabled
  disabled?: boolean,
}

export const PersonDataMedicationsComponent: FC<PersonDataMedicationsComponentProps> = ({
  legalPersonUuid,
  workgroupUuid,
  initData,
  onChangeData,
  showErrors,
  disabled,
  // ...props
}) => {
  const theme = useTheme()
  const [selectedIdx, setSelectedIdx] = useState<number | undefined>()

  return <>
    <div style={{ display: 'flex', gap: 20, justifyContent: 'flex-end', alignItems: 'center', textAlign: 'right' }}>
      <Button
        disabled={disabled}
        style={{ marginBottom: 20 }}
        endIcon={<IoIosAdd size={30} />}
        variant="outlined"
        onClick={() => {
          const tmp: CrudModelStatus<Partial<IPersonMedication>>[] = [...(initData ?? [])]

          const newSelectedIdx =
            selectedIdx != null
              ? selectedIdx + 1
              : tmp.length

          tmp.splice(newSelectedIdx, 0, {
            uuid: uuidv7(),
            personUuid: legalPersonUuid,
            _status: CrudModelStatusType.created,
          })

          setSelectedIdx(newSelectedIdx)
          onChangeData?.(tmp)
        }}
      >
        Adicionar Medicação
      </Button>
    </div>

    {initData?.length ? <>
      <DetailsGridComponent
        items={[
          ...initData.map((item, idx) => {
            const deleted = isItemDeleted(item)
            const itemDisabled = disabled || deleted
            const showItemErrors = showErrors && !deleted

            return {
              itemProps: {
                size: {
                  md: 12
                }
              },
              child: <>
                <div
                  className={`${deleted ? style['deleted'] : ''}`}
                  style={{
                    padding: 10,
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: 10,
                    background: alpha(theme.palette.divider, selectedIdx == idx ? .1 : .04),
                    display: 'flex',
                    gap: 10,
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                  onClick={() => setSelectedIdx(idx)}
                >
                  <DetailsGridComponent
                    style={{ width: '100%' }}
                    items={[
                      {
                        itemProps: {
                          size: { md: 4 }
                        },
                        child: <OutlinedSelectMedicationComponent
                          where={{ workgroupUuid }}
                          disabled={itemDisabled || !workgroupUuid}
                          initOption={item.medication}
                          style={{ width: '100%' }}
                          wrapperProps={{ style: { height: '100%' } }}
                          value={item.medicationUuid ?? ''}
                          label={"Medicação *"}
                          onChangeItem={(data) => onChangeData?.(updateItem(initData, item.uuid, {
                            medicationUuid: data?.uuid,
                            medication: data ?? undefined
                          }))}
                          error={showItemErrors && !item.medicationUuid}
                          helperText={showItemErrors && !item.medicationUuid ? 'A medicação é obrigatória.' : null}
                        />
                      },
                      {
                        itemProps: {
                          size: { md: 8 }
                        },
                        child: <OutlinedInput
                          disabled={itemDisabled}
                          style={{ width: '100%' }}
                          wrapperProps={{ style: { height: '100%' } }}
                          value={item.note ?? ''}
                          label={"Observação"}
                          onChange={(e) => onChangeData?.(updateItem(initData, item.uuid, {
                            note: e.target.value
                          }))}
                        />
                      },
                    ]}
                  />

                  {!itemDisabled && <Tooltip title='Remover medicação'>
                    <IconButton
                      disabled={itemDisabled}
                      style={{ width: 36, height: 36 }}
                      onClick={(e) => {
                        e.stopPropagation()
                        onChangeData?.(removeItem(initData, item.uuid))
                      }}>
                      <FaTrash size={20} color="#FC4338" />
                    </IconButton>
                  </Tooltip>}
                </div>
              </>
            }
          })
        ]}
      />
    </> : <label>Clique no botão "Adicionar Medicação" para adicionar uma medicação!</label>}
  </>
}

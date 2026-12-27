import { alpha, Button, IconButton, Tooltip, useTheme } from '@mui/material'
import { ILegalPersonAddress, RegionType } from 'datacenter-lib-common-ts'
import React, { FC, useState } from 'react'
import { FaTrash } from 'react-icons/fa'
import { IoIosAdd } from 'react-icons/io'
import { uuidv7 } from 'uuidv7'
import { CrudModelStatus, CrudModelStatusType } from '../../types'
import { OutlinedInput } from '../common/inputs'
import { OutlinedSelectGeographicRegionComponent } from '../common/inputs/selects'
import { DetailsGridComponent } from '../details'
import { isItemDeleted, removeItem, updateItem } from './common'
import style from './style.module.scss'

export type LegalPersonDataAddressesComponentProps = {
  // fk
  legalPersonUuid: string,
  // initdata[]
  initData: Partial<ILegalPersonAddress>[] | undefined
  // onchangedata
  onChangeData: (data: Partial<ILegalPersonAddress>[]) => void | undefined,
  // showerrors
  showErrors?: boolean,
  // disabled
  disabled?: boolean,
}

export const LegalPersonDataAddressesComponent: FC<LegalPersonDataAddressesComponentProps> = ({
  legalPersonUuid,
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
          const tmp: CrudModelStatus<Partial<ILegalPersonAddress>>[] = [...(initData ?? [])]

          const newSelectedIdx =
            selectedIdx != null
              ? selectedIdx + 1
              : tmp.length

          tmp.splice(newSelectedIdx, 0, {
            uuid: uuidv7(),
            legalPersonUuid: legalPersonUuid,
            _status: CrudModelStatusType.created,
          })

          setSelectedIdx(newSelectedIdx)
          onChangeData?.(tmp)
        }}
      >
        Adicionar Endereço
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
                          size: { md: 6 }
                        },
                        child: <OutlinedInput
                          disabled={itemDisabled}
                          style={{ width: '100%' }}
                          wrapperProps={{ style: { height: '100%' } }}
                          value={item.street ?? ''}
                          label={"Endereço/Logradouro *"}
                          onChange={(e) => onChangeData?.(updateItem(initData, item.uuid, {
                            street: e.target.value
                          }))}
                          error={showItemErrors && !item.street}
                          helperText={showItemErrors && !item.street ? 'O endereço/logradouro é obrigatório.' : null}
                        />
                      },
                      {
                        itemProps: {
                          size: { md: 2 }
                        },
                        child: <OutlinedInput
                          disabled={itemDisabled}
                          style={{ width: '100%' }}
                          wrapperProps={{ style: { height: '100%' } }}
                          value={item.number ?? ''}
                          label={"Número *"}
                          onChange={(e) => onChangeData?.(updateItem(initData, item.uuid, {
                            number: e.target.value
                          }))}
                          error={showItemErrors && !item.number}
                          helperText={showItemErrors && !item.number ? 'O número é obrigatório. Informe S/N se o endereço não tem número.' : null}
                        />
                      },
                      {
                        itemProps: {
                          size: { md: 4 }
                        },
                        child: <>
                          <OutlinedSelectGeographicRegionComponent
                            disabled={itemDisabled}
                            types={[RegionType.regionTypeCity, RegionType.regionTypeDistrict]}
                            initOption={item.geographic_region}
                            label="Cidade *"
                            value={item.geographic_region_uuid ?? ''}
                            error={
                              showItemErrors &&
                              !item.geographic_region_uuid
                            }
                            helperText={
                              showItemErrors && !item.geographic_region_uuid
                                ? 'A cidade é obrigatória.'
                                : undefined
                            }
                            onChangeItem={(geographicRegion) => {
                              onChangeData?.(updateItem(initData, item.uuid, {
                                geographic_region_uuid:
                                  geographicRegion?.uuid,
                                geographic_region:
                                  geographicRegion ?? undefined
                              }))
                            }}
                          />
                        </>
                      },
                      {
                        itemProps: {
                          size: { md: 2 }
                        },
                        child: <OutlinedInput
                          disabled={itemDisabled}
                          style={{ width: '100%' }}
                          wrapperProps={{ style: { height: '100%' } }}
                          value={item.neighborhood ?? ''}
                          label={"Bairro *"}
                          onChange={(e) => onChangeData?.(updateItem(initData, item.uuid, {
                            neighborhood: e.target.value
                          }))}
                          error={showItemErrors && !item.neighborhood}
                          helperText={showItemErrors && !item.neighborhood ? 'O bairro é obrigatório.' : null}
                        />
                      },
                      {
                        itemProps: {
                          size: { md: 4 }
                        },
                        child: <OutlinedInput
                          disabled={itemDisabled}
                          style={{ width: '100%' }}
                          wrapperProps={{ style: { height: '100%' } }}
                          value={item.complement ?? ''}
                          label={"Complemento"}
                          onChange={(e) => onChangeData?.(updateItem(initData, item.uuid, {
                            complement: e.target.value
                          }))}
                        />
                      },
                      {
                        itemProps: {
                          size: { md: 4 }
                        },
                        child: <OutlinedInput
                          disabled={itemDisabled}
                          style={{ width: '100%' }}
                          wrapperProps={{ style: { height: '100%' } }}
                          value={item.reference ?? ''}
                          label={"Ponto de Referência"}
                          onChange={(e) => onChangeData?.(updateItem(initData, item.uuid, {
                            reference: e.target.value
                          }))}
                        />
                      },
                      {
                        itemProps: {
                          size: { md: 2 }
                        },
                        child: <OutlinedInput
                          disabled={itemDisabled}
                          style={{ width: '100%' }}
                          wrapperProps={{ style: { height: '100%' } }}
                          value={item.postalCode ?? ''}
                          label={"CEP *"}
                          onChange={(e) => onChangeData?.(updateItem(initData, item.uuid, {
                            postalCode: e.target.value
                          }))}
                          error={showItemErrors && !item.postalCode}
                          helperText={showItemErrors && !item.postalCode ? 'O CEP é obrigatório.' : null}
                        />
                      },
                    ]}
                  />

                  {!itemDisabled && <Tooltip title='Remover endereço'>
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
    </> : <label>Clique no botão "Adicionar Endereço" para adicionar um endereço!</label>}
  </>
}

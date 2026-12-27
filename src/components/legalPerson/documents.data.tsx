import { alpha, Button, IconButton, Tooltip, useTheme } from '@mui/material'
import axios, { AxiosResponse } from 'axios'
import { ApiClientUtils, StringUtils } from 'fwork-jsts-common'
import { useSnackbarExt } from 'fwork-react-mui-ext'
import { buildQueryParams, GQLGetResponse } from 'goqlite-client'
import { ApiRoutesNames, ILegalPersonIdentityDocument, IIdentityDocument } from 'datacenter-lib-common-ts'
import moment from 'moment'
import React, { FC, useEffect, useRef, useState } from 'react'
import { FaTrash } from 'react-icons/fa'
import { IoIosAdd } from 'react-icons/io'
import { uuidv7 } from 'uuidv7'
import { useCommonSettings } from '../../providers/commonSettingsProvider'
import { CrudModelStatus, CrudModelStatusType } from '../../types'
import { OutlinedSelect } from '../common/inputs'
import { OutlinedDatePickerComponent } from '../common/inputs/dates'
import { getInputValidation } from '../common/inputs/error'
import { OutlinedInputMask } from '../common/inputs/mask'
import { OutlinedSelectIdentityDocumentIssuerComponent } from '../common/inputs/selects'
import { DetailsGridComponent } from '../details'
import { IdentityDocumentComponent } from '../identityDocument'
import { isItemDeleted, removeItem, updateItem } from './common'
import style from './style.module.scss'
import { browserLang } from 'fwork-jsts-browser'

export type LegalPersonDataDocumentsComponentProps = {
  // fk
  legalPersonUuid: string,
  // grupo de trabalho usado pra filtrar as opcoes
  workgroupUuid: string | undefined,
  // initdata[]
  initData: Partial<ILegalPersonIdentityDocument>[] | undefined
  // onchangedata
  onChangeData: (data: Partial<ILegalPersonIdentityDocument>[]) => void | undefined,
  // showerrors
  showErrors?: boolean,
  // disabled
  disabled?: boolean,
}

export const LegalPersonDataDocumentsComponent: FC<LegalPersonDataDocumentsComponentProps> = ({
  legalPersonUuid,
  workgroupUuid,
  initData,
  onChangeData,
  showErrors,
  disabled,
  // ...props
}) => {
  const theme = useTheme()
  const settings = useCommonSettings()
  const { enqueueSnackbarPersistedError } = useSnackbarExt()

  const [selectedIdx, setSelectedIdx] = useState<number | undefined>()
  const [initIdentityDocuments, setInitIdentityDocuments] = useState<IIdentityDocument[]>()
  const identityDocumentsAddOptionCloseRef = useRef<() => void>(() => { });

  const getInitIdentityDocuments = async () => {
    if (!workgroupUuid) {
      setInitIdentityDocuments(undefined)
      return
    }

    try {
      const response: AxiosResponse<GQLGetResponse<IIdentityDocument>> = await axios.get(
        `${settings.DC_APIURL}${ApiRoutesNames.identityDocuments}`,
        {
          params: buildQueryParams<IIdentityDocument>({
            where: { workgroupUuid }
          })
        }
      )

      if (response.status == 200) {
        response.data.payload?.sort((a, b) => a.name.localeCompare(b.name, browserLang))
      }

      setInitIdentityDocuments(response.data.payload)
    } catch (error) {
      enqueueSnackbarPersistedError(ApiClientUtils.getErrorMessage(error))
    }
  }

  useEffect(() => {
    getInitIdentityDocuments()
  }, [workgroupUuid])

  return <>
    <div style={{ display: 'flex', gap: 20, justifyContent: 'flex-end', alignItems: 'center', textAlign: 'right' }}>
      <Button
        disabled={disabled}
        style={{ marginBottom: 20 }}
        endIcon={<IoIosAdd size={30} />}
        variant="outlined"
        onClick={() => {
          const tmp: CrudModelStatus<Partial<ILegalPersonIdentityDocument>>[] = [...(initData ?? [])]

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
        Adicionar Documento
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
                        child: <OutlinedSelect
                          disabled={itemDisabled}
                          wrapperProps={{ style: { height: '100%' } }}
                          label='Tipo do Documento *'
                          value={item.identityDocumentUuid ?? ''}
                          onChange={(value) => {

                            onChangeData?.(updateItem(initData, item.uuid, {
                              value: undefined,
                              identityDocumentUuid: value,
                              identityDocument: initIdentityDocuments?.find(s => s.uuid == value),
                            }))
                          }}
                          addOption={{
                            el: <IdentityDocumentComponent
                              showInDialog={true}
                              workgroupUuid={workgroupUuid}
                              onSaveSuccess={(data) => {
                                getInitIdentityDocuments()
                                identityDocumentsAddOptionCloseRef.current()

                                onChangeData?.(updateItem(initData, item.uuid, {
                                  value: undefined,
                                  identityDocumentUuid: data.uuid,
                                  identityDocument: data,
                                }))
                              }}
                              onCancel={() => {
                                identityDocumentsAddOptionCloseRef.current()
                              }}
                            />,
                            closeRef: identityDocumentsAddOptionCloseRef
                          }}
                          options={initIdentityDocuments?.map(doc => ({
                            label: doc.name,
                            value: doc.uuid,
                          }))}
                          error={showItemErrors && !item.identityDocumentUuid}
                          helperText={showItemErrors && !item.identityDocumentUuid ? 'O tipo do documento é obrigatório.' : null}
                        />
                      },
                      {
                        child: <>
                          <OutlinedInputMask
                            key={item.identityDocument?.uuid}
                            mask={item.identityDocument?.mask}
                            replacement={item.identityDocument?.replacement}
                            disabled={itemDisabled || !item.identityDocumentUuid}
                            style={{ width: '100%' }}
                            wrapperProps={{ style: { height: '100%' } }}
                            value={item.value ?? ''}
                            label={"Número/Matrícula do Documento *"}
                            onChange={(value) => onChangeData?.(updateItem(initData, item.uuid, {
                              value
                            }))}

                            {...getInputValidation({
                              value: item?.value,
                              requiredSettings: {
                                active: showItemErrors,
                                helperText: `O número do documento ${item.identityDocument?.name ?? ''} é obrigatório.`,
                              },
                              invalidSettings: !StringUtils.isEmpty(item.identityDocument?.validationRegex) ? {
                                active: true,
                                helperText: `O número do documento ${item.identityDocument?.name ?? ''} está inválido.`,
                                regexPattern: item.identityDocument?.validationRegex!,
                              } : undefined
                            })}
                          />
                        </>
                      },
                      {
                        child:
                          <OutlinedSelectIdentityDocumentIssuerComponent
                            disabled={itemDisabled}
                            initOption={item.identityDocumentIssuer}
                            label={'Órgão Emissor *'}
                            value={item.identityDocumentIssuerUuid ?? ''}
                            error={showItemErrors && !item.identityDocumentIssuerUuid}
                            helperText={showItemErrors && !item.identityDocumentIssuerUuid ? 'O órgão emissor é obrigatório.' : null}
                            onChangeItem={(issuer) => {
                              onChangeData?.(updateItem(initData, item.uuid, {
                                identityDocumentIssuerUuid: issuer?.uuid,
                                identityDocumentIssuer: issuer ?? undefined,
                              }))
                            }}
                          />
                      },
                      {
                        child:
                          <OutlinedDatePickerComponent
                            disabled={itemDisabled}
                            slotProps={{
                              textField: {
                                style: {
                                  width: '100%'
                                }
                              }
                            }}
                            label="Data Emissão"
                            value={item.issuedAt ? moment(item.issuedAt) : null}
                            onChange={(value) => {
                              onChangeData?.(updateItem(initData, item.uuid, {
                                issuedAt: value ? moment(value).toDate() : undefined,
                              }))
                            }}
                          />
                      },
                      {
                        child:
                          <OutlinedDatePickerComponent
                            disabled={itemDisabled}
                            label="Data Expiração"
                            slotProps={{
                              textField: {
                                style: {
                                  width: '100%'
                                }
                              }
                            }}
                            value={item.expiresAt ? moment(item.expiresAt) : null}
                            onChange={(value) => {
                              onChangeData?.(updateItem(initData, item.uuid, {
                                expiresAt: value ? moment(value).toDate() : undefined,
                              }))
                            }}
                          />
                      }

                    ]}
                  />

                  {!itemDisabled && <Tooltip title='Remover documento'>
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
    </> : <label>Clique no botão "Adicionar Documento" para adicionar um documento!</label>
    }
  </>
}

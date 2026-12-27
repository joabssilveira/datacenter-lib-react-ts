import { Button, Card, FormControl, FormControlLabel, Radio, RadioGroup, TextField, useTheme } from "@mui/material"
import axios, { AxiosResponse } from 'axios'
import { ApiRoutesNames, IIdentityDocument, LegalPersonTypes } from "datacenter-lib-common-ts"
import { ApiClientUtils, StringUtils } from "fwork-jsts-common"
import { useLoadingBar, useSnackbarExt } from 'fwork-react-mui-ext'
import { buildQueryParams, GQLGetResponse } from 'goqlite-client'
import moment from "moment"
import React, { useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import { uuidv7 } from 'uuidv7'
import isEmpty from "validator/lib/isEmpty"
import { useCommonSettings } from "../../providers/commonSettingsProvider"
import { CrudType, EntityCreated, EntityUpdated, hubUpdateValue } from "../../redux/reducers/updates.slice"
import { CrudOp } from "../../types"
import { DetailsComponent, DetailsGridComponent } from "../details"
import { SelectWorkgroupComponent } from "../selects/workgroup"

export interface IIdentityDocumentComponentProps extends React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement> {
  uuid?: string,
  onSaveSuccess?: (data: IIdentityDocument) => void,
  onCancel?: () => void,
  showInDialog?: boolean,
  // grupo de trabalho do novo registro. Quando informado o grupo nao pode ser escolhido pelo usuario
  workgroupUuid?: string,
}

export const IdentityDocumentComponent: React.FC<IIdentityDocumentComponentProps> = ({ uuid, onSaveSuccess, onCancel, showInDialog, workgroupUuid, ...props }) => {
  const { enqueueSnackbarPersistedError, enqueueSnackbarSuccess } = useSnackbarExt()
  const theme = useTheme()
  const loadingBar = useLoadingBar()
  const settings = useCommonSettings()
  const dispatch = useDispatch()

  const [data, setData] = useState<Partial<IIdentityDocument>>({ workgroupUuid })
  const [showErrors, setShowErros] = useState<boolean | undefined>()
  const [op, setOp] = useState<CrudOp>('create')
  const [replacementText, setReplacementText] = useState<string>("")
  const [validationError, setValidationError] = useState<Record<'replacement', boolean> | undefined>(undefined);

  const getData = async () => {
    try {
      loadingBar.show()
      const apiRes: AxiosResponse<GQLGetResponse<IIdentityDocument>> = await axios.get(
        `${settings.DC_APIURL}${ApiRoutesNames.identityDocuments}`,
        {
          params: buildQueryParams<IIdentityDocument>({
            where: {
              uuid
            }
          })
        }
      )

      if (apiRes.status == 200) {
        if (apiRes.data.payload?.length) {
          const item = apiRes.data.payload?.[0]

          setData(item)
          setReplacementText(item.replacement ? JSON.stringify(item.replacement) : "")

          setOp('update')
        } else {
          setOp('create')
        }
      }
    } catch (error) {
      enqueueSnackbarPersistedError(ApiClientUtils.getErrorMessage(error))
    } finally {
      loadingBar.hide()
    }
  }

  const validate = () => {
    return data?.name && data.workgroupUuid &&
      !Object.keys(validationError ?? {}).some(e => (validationError as any)?.[e] == true)
  }

  const [saving, setSaving] = useState<boolean>(false)
  const save = async () => {
    if (saving) return
    setSaving(true)
    setShowErros(true)
    try {
      if (!validate()) return
      if (data) {
        const response: AxiosResponse<IIdentityDocument> =
          // assinatura no axios
          // axios.put|post<TResponse = any, TAxiosResponse = AxiosResponse<TResponse>, TRequest = any>
          op == 'update' ? await axios.put<IIdentityDocument, AxiosResponse<IIdentityDocument>, IIdentityDocument>(
            `${settings.DC_APIURL}${ApiRoutesNames.identityDocumentsId.replaceAll(':id', data.uuid ?? '')}`,
            data as IIdentityDocument,
          ) : await axios.post<IIdentityDocument, AxiosResponse<IIdentityDocument>, IIdentityDocument>(
            `${settings.DC_APIURL}${ApiRoutesNames.identityDocuments}`,
            {
              ...data,
              uuid: uuidv7(),
            } as IIdentityDocument,
          )

        if ([200, 201].includes(response.status)) {
          if (response.data) {
            if (!data.uuid)
              setData(old => ({
                ...old,
                uuid: response.data.uuid
              }))
          }

          const saved = {
            ...data,
            uuid: response.data?.uuid ?? data.uuid,
          }
          dispatch(hubUpdateValue({
            updatedEntityName: 'identityDocuments',
            value: {
              [`${saved.uuid}`]: {
                key: saved.uuid,
                type: op == 'create' ? CrudType.create : CrudType.update,
                datetimeunix: moment().unix(),
                entity: saved,
              } as EntityCreated | EntityUpdated
            }
          }))

          setOp('update')
          setShowErros(false)

          if (!showInDialog)
            enqueueSnackbarSuccess('Alterações salvas com sucesso.')
          onSaveSuccess?.(response.data)
        }
        else
          enqueueSnackbarPersistedError(response.statusText || 'Erro ao salvar alterações.')
      }
    } catch (error) {
      enqueueSnackbarPersistedError(ApiClientUtils.getErrorMessage(error))
    }
    finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    if (uuid && uuid != 'new')
      getData()
  }, [])

  return <DetailsComponent
    {...props}

    onKeyDown={(e) => {
      // *Event Bubbling (Borbulhamento de Eventos)*
      // Bloqueia a propagação dos eventos de teclado para componentes pai,
      // evitando interferências de handlers de teclado que possam capturar
      // as teclas digitadas e causar perda de foco ou comportamentos inesperados.
      if (showInDialog)
        e.stopPropagation()
      props.onKeyDown?.(e)
    }}

    id='IdentityDocumentComponent'
    headerProps={{
      title: op == 'update' ? `Tipo de Documento ${data?.name ?? ''}` : 'Novo Tipo de Documento',
    }}

    floatBtnProps={{
      hide: showInDialog,
      progress: saving,
      confirmProps: {
        onClick: save
      },
      addProps: {
        onClick: () => {
          setData({ workgroupUuid })
          setReplacementText('')
          setValidationError(undefined)
          setShowErros(false)
          setOp('create')
        }
      },
      cancelProps: onCancel ? {
        onClick: onCancel,
      } : undefined
    }}
  >
    <Card {...theme.palette.custom.card}>
      <DetailsGridComponent
        items={[
          {
            child: <TextField
              style={{ width: '100%' }}
              value={data?.name ?? ''}
              label={"Nome *"}
              onChange={(e) => setData({
                ...data,
                name: e.target.value,
              } satisfies Partial<IIdentityDocument>)}
              error={showErrors && !data?.name}
              helperText={showErrors && !data?.name ? 'O nome é obrigatório.' : null}
            />,
          },
          {
            child: <TextField
              style={{ width: '100%' }}
              value={data?.validationRegex ?? ''}
              label={"Texto de validação"}
              onChange={(e) => setData({
                ...data,
                validationRegex: e.target.value
              } satisfies Partial<IIdentityDocument>)}
            />,
          },
          {
            child: <TextField
              style={{ width: '100%' }}
              value={data?.mask || ''}
              label={"Mask"}
              onChange={(e) => setData({
                ...data,
                mask: e.target.value
              } satisfies Partial<IIdentityDocument>)}
            />,
          },
          {
            child: <TextField
              style={{ width: '100%' }}
              value={replacementText ?? ""}
              label={"Valor de substituição"}
              onChange={(e) => {
                const tmp = e.target.value

                setReplacementText(tmp)

                if (isEmpty(tmp)) {
                  setValidationError({
                    ...validationError,
                    replacement: false,
                  })
                  setData({
                    ...data,
                    replacement: undefined
                  } satisfies Partial<IIdentityDocument>)
                  return
                }

                try {
                  const parsed = (tmp && tmp.length) ? JSON.parse(tmp) : undefined
                  if (typeof parsed != 'object') {
                    setValidationError({
                      ...validationError,
                      replacement: true
                    });
                    return
                  }

                  setData({
                    ...data,
                    replacement: parsed
                  } satisfies Partial<IIdentityDocument>);

                  setValidationError(undefined)
                } catch (error) {
                  setValidationError({
                    ...validationError,
                    replacement: true
                  });
                }
              }}
              error={validationError?.replacement}
              helperText={
                validationError?.replacement
                  ? 'Valor inválido. Use o formato {"chave": "valor"}'
                  : undefined
              }
            />,
          },
          {
            child: <>
              <SelectWorkgroupComponent
                disabled={!!workgroupUuid}
                initKeyValue={data.workgroupUuid}
                value={data.workgroupUuid ?? ''}
                isOptionEqualToValue={(option, value) => {
                  return option?.uuid == value
                }}
                onChangeItem={(value) => {
                  setData({
                    ...data,
                    workgroupUuid: value?.uuid,
                    workgroup: value ?? undefined
                  })
                }}
                error={showErrors && !data?.workgroupUuid}
                helperText={showErrors && !data?.workgroupUuid ? 'O grupo de trabalho é obrigatório.' : null}
              />
            </>
          },
          {
            itemProps: {
              size: {
                md: 12
              }
            },
            child: <FormControl>
              <RadioGroup
                row
                aria-labelledby={'entity-type-label'}
                value={data?.legalPersonType ?? ''}
                name="radio-buttons-group"
                onChange={(e) => setData({
                  ...data,
                  legalPersonType: StringUtils.isEmpty(e.target.value) ? undefined : e.target.value as LegalPersonTypes
                } satisfies Partial<IIdentityDocument>)}
              >
                <FormControlLabel value={LegalPersonTypes.person} control={<Radio />} label="Apenas Pessoa Física" />
                <FormControlLabel value={LegalPersonTypes.company} control={<Radio />} label="Apenas Pessoa Jurídica" />
                <FormControlLabel value={''} control={<Radio />} label="Ambos" />
              </RadioGroup>
            </FormControl>
          },
        ]} />
    </Card>

    {showInDialog && <div style={{ display: 'flex', gap: 20, justifyContent: 'end' }}>
      <Button variant="contained" onClick={save}>Confirmar</Button><Button onClick={() => onCancel?.()} variant="contained" color="error">Cancelar</Button>
    </div>}
  </DetailsComponent>
}

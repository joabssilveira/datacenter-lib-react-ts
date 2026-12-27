import { Button, Card, FormControl, FormHelperText, InputLabel, MenuItem, Select, TextField, useTheme } from "@mui/material"
import axios, { AxiosResponse } from 'axios'
import { ApiClientUtils } from "fwork-jsts-common"
import { useSnackbarExt } from 'fwork-react-mui-ext'
import { buildQueryParams, GQLGetResponse } from 'goqlite-client'
import { ApiRoutesNames, HealthConditionType, HealthConditionTypeOptions, IHealthConditionCatalog } from 'datacenter-lib-common-ts'
import moment from "moment"
import React, { useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import { uuidv7 } from 'uuidv7'
import { useCommonSettings } from "../../providers/commonSettingsProvider"
import { CrudType, EntityCreated, EntityUpdated, hubUpdateValue } from "../../redux/reducers/updates.slice"
import { CrudOp } from "../../types"
import { DetailsComponent, DetailsGridComponent } from "../details"
import { SelectWorkgroupComponent } from "../selects/workgroup"

export interface IHealthConditionCatalogComponentProps extends React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement> {
  uuid?: string,
  onSaveSuccess?: (data: IHealthConditionCatalog) => void,
  onCancel?: () => void,
  showInDialog?: boolean,
  // grupo de trabalho do novo registro. Quando informado o grupo nao pode ser escolhido pelo usuario
  workgroupUuid?: string,
}

export const HealthConditionCatalogComponent: React.FC<IHealthConditionCatalogComponentProps> = ({ uuid, onSaveSuccess, onCancel, showInDialog, workgroupUuid, ...props }) => {
  const { enqueueSnackbarPersistedError, enqueueSnackbarSuccess } = useSnackbarExt()
  const settings = useCommonSettings()
  const theme = useTheme()
  const dispatch = useDispatch()

  const [data, setData] = useState<Partial<IHealthConditionCatalog>>({ workgroupUuid })
  const [showErrors, setShowErros] = useState<boolean | undefined>()

  const [op, setOp] = useState<CrudOp>('create')

  const getData = async () => {
    try {
      const apiRes: AxiosResponse<GQLGetResponse<IHealthConditionCatalog>> = await axios.get(
        `${settings.DC_APIURL}${ApiRoutesNames.healthConditionCatalogs}`,
        {
          params: buildQueryParams<IHealthConditionCatalog>({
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
          setOp('update')
        }
      }
    } catch (error) {
      enqueueSnackbarPersistedError(ApiClientUtils.getErrorMessage(error))
    } finally {
    }
  }

  const validate = () => {
    return data?.name && data.workgroupUuid && data.type
  }

  const [saving, setSaving] = useState<boolean>(false)
  const save = async () => {
    if (saving) return
    setSaving(true)
    setShowErros(true)
    try {
      if (!validate()) return
      if (data) {
        const response: AxiosResponse<IHealthConditionCatalog> =
          // assinatura no axios
          // axios.put|post<TResponse = any, TAxiosResponse = AxiosResponse<TResponse>, TRequest = any>
          op == 'update' ? await axios.put<IHealthConditionCatalog, AxiosResponse<IHealthConditionCatalog>, IHealthConditionCatalog>(
            `${settings.DC_APIURL}${ApiRoutesNames.healthConditionCatalogsId.replaceAll(':id', data.uuid ?? '')}`,
            data as IHealthConditionCatalog,
          ) : await axios.post<IHealthConditionCatalog, AxiosResponse<IHealthConditionCatalog>, IHealthConditionCatalog>(
            `${settings.DC_APIURL}${ApiRoutesNames.healthConditionCatalogs}`,
            {
              ...data,
              uuid: uuidv7(),
            } as IHealthConditionCatalog,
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
            updatedEntityName: 'healthConditionCatalogs',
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

    id='HealthConditionCatalogComponent'
    headerProps={{
      title: data?.uuid ? `Condição Médica ${data?.name ?? ''}` : 'Nova Condição Médica',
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
              value={data?.name || ''}
              label={"Nome *"}
              onChange={(e) => setData({
                ...data,
                name: e.target.value
              } as Partial<IHealthConditionCatalog>)}
              error={showErrors && !data?.name}
              helperText={showErrors && !data?.name ? 'O nome é obrigatório.' : null}
            />,
          },
          {
            child: <TextField
              style={{ width: '100%' }}
              value={data?.description || ''}
              label={"Descrição"}
              onChange={(e) => setData({
                ...data,
                description: e.target.value
              } as Partial<IHealthConditionCatalog>)}
            />,
          },
          {
            child: <FormControl fullWidth error={showErrors && !data?.type}>
              <InputLabel id="select-health-condition-type-label">Tipo *</InputLabel>
              <Select
                labelId="select-health-condition-type-label"
                id="select-health-condition-type"
                value={data?.type ?? ''}
                label="Tipo *"
                onChange={(e) => {
                  setData({
                    ...data,
                    type: e.target.value as HealthConditionType
                  })
                }}
              >
                {Object.keys(HealthConditionType).map(k => {
                  return <MenuItem key={k} value={HealthConditionType[k as keyof typeof HealthConditionType]}>
                    {HealthConditionTypeOptions[k as keyof typeof HealthConditionTypeOptions]?.desc}
                  </MenuItem>
                })}
              </Select>
              {showErrors && !data?.type && <FormHelperText>O tipo é obrigatório.</FormHelperText>}
            </FormControl>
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
        ]} />
    </Card>

    {showInDialog && <div style={{ display: 'flex', gap: 20, justifyContent: 'end' }}>
      <Button variant="contained" onClick={save}>Confirmar</Button><Button onClick={() => onCancel?.()} variant="contained" color="error">Cancelar</Button>
    </div>}
  </DetailsComponent>
}

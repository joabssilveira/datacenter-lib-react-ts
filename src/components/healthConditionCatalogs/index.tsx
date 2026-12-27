import { Typography, useTheme } from '@mui/material'
import { HealthConditionTypeOptions, IHealthConditionCatalog } from 'datacenter-lib-common-ts'
import { ApiClientUtils, StringUtils } from 'fwork-jsts-common'
import { StyledListItemText, StyledTableCell, TableComponent, TableComponentSetCurrPageProps, useLoadingBar, useSnackbarExt } from 'fwork-react-mui-ext'
import * as React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useCommonSettings } from '../../providers/commonSettingsProvider'
import { healthConditionCatalogsSetOptions, HealthConditionCatalogsRootState, healthConditionCatalogsStateLoadFromApi, IHealthConditionCatalogsState } from '../../redux/reducers/healthConditionCatalogs.slice'
import { HeaderComponent } from '../header'
import { SearchInputComponent } from '../searchInput'
import { SelectWorkgroupComponent } from '../selects/workgroup'
import styles from './style.module.scss'

export type HealthConditionCatalogsComponentProps = {
  // rota da tela de detalhes com o parametro :id. No cadastro o :id é substituido por 'new'
  detailsRouteName: string,
} & React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>

export const HealthConditionCatalogsComponent: React.FC<HealthConditionCatalogsComponentProps> = ({ detailsRouteName, ...props }) => {
  const navigate = useNavigate()
  const tableComponentSetCurrPageRef = React.useRef<TableComponentSetCurrPageProps>(() => { });
  const { enqueueSnackbarPersistedError } = useSnackbarExt()
  const theme = useTheme()
  const dispatch = useDispatch<any>()
  const loadingBar = useLoadingBar()
  const settings = useCommonSettings()

  const state: IHealthConditionCatalogsState = useSelector((state: HealthConditionCatalogsRootState) => state.healthConditionCatalogsState)
  const data = [...state.payload || []]
  const [showErrors, setShowErrors] = React.useState(false)

  const loadData = async () => {
    if (!state.options?.where?.workgroupUuid) {
      setShowErrors(true)
      return
    }

    loadingBar.show()

    await dispatch(healthConditionCatalogsStateLoadFromApi({
      baseApiUrl: settings.DC_APIURL,
      onFinally: () => {
        loadingBar.hide()
      },
      onError: (msg: any) => {
        enqueueSnackbarPersistedError(ApiClientUtils.getErrorMessage(msg))
      }
    }))
  }

  React.useEffect(() => {
    if (state.options?.where?.workgroupUuid)
      loadData()
  }, [state.options?.where?.workgroupUuid])

  return <div {...props} id='HealthConditionCatalogsComponent' className={styles.root}>
    <HeaderComponent
      className={styles.header}
      title='Condições Médicas'
      onRefreshClick={loadData}
      onAddClick={() => navigate(detailsRouteName.replaceAll(':id', 'new'))}
      toolTipRefresh='Atualizar'
      toolTipAdd='Criar Nova Condição Médica'
    />

    <SelectWorkgroupComponent
      initKeyValue={state.options?.where?.workgroupUuid}
      value={state.options?.where?.workgroupUuid ?? ''}
      onChangeItem={(item) => {
        dispatch(healthConditionCatalogsSetOptions({
          where: item ? {
            ...state.options?.where,
            workgroupUuid: item?.uuid,
          } : undefined
        }))
      }}
      error={showErrors && !state.options?.where?.workgroupUuid}
      helperText={showErrors && !state.options?.where?.workgroupUuid && 'Escolha um grupo de trabalho...'}
    />

    {StringUtils.isNotEmpty(state.options?.where?.workgroupUuid) && <SearchInputComponent
      style={{
        width: '100%',
      }}
      value={state.options?.where?.searchText ?? ''}
      label='Pesquisar'
      onChange={e => {
        dispatch(healthConditionCatalogsSetOptions({
          where: {
            ...state.options!.where!,
            searchText: e.target.value,
          }
        }))
      }}
      onKeyUp={e => { if (e.key === "Enter") loadData() }}
      onIconClick={loadData}
    />}

    {data.length ? <TableComponent
      {...theme.palette.custom.table}
      bodyProps={{ style: { background: theme.palette.background.paper } }}
      wrapperProps={{ className: styles.table }}
      setCurrPageRef={tableComponentSetCurrPageRef}
      bodyList={data}
      bodyRowBuilder={(item: IHealthConditionCatalog) => {
        return <StyledTableCell>
          <StyledListItemText
            primary={<span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 20 }}>
              <span>{item.name}</span>
              <Typography variant='caption'>{HealthConditionTypeOptions[item.type]?.desc}</Typography>
            </span>}
            secondary={`Em ${item.workgroup?.name}`}
          />
        </StyledTableCell>
      }}
      rowProps={{
        odd: false,
        onClick: (_event: React.MouseEvent<HTMLTableRowElement, MouseEvent>, item: IHealthConditionCatalog) => {
          navigate(detailsRouteName.replaceAll(':id', item?.uuid.toString()))
        }
      }}
    /> : <>Nenhuma condição médica para exibir na consulta atual</>}
  </div>
}

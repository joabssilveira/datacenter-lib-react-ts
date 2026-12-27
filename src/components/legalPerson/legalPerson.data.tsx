import { alpha, FormControl, FormControlLabel, Radio, RadioGroup, TextField, useTheme } from "@mui/material";
import axios, { AxiosResponse } from 'axios'
import { ApiClientUtils } from "fwork-jsts-common";
import { AccordionGroup, AccordionGroupItem, AccordionGroupProps, AutocompleteClientExtOptionType, IAutocompleteClientExtOption, useLoadingBar, useSnackbarExt } from "fwork-react-mui-ext";
import { buildQueryParams, GQLGetResponse } from "goqlite-client";
import { ApiRoutesNames, formatPhone, ICompany, IIdentityDocument, ILegalPerson, ILegalPersonAddress, ILegalPersonIdentityDocument, IPerson, IWorkgroup, LegalPersonTypes, LegalPersonUtils } from 'datacenter-lib-common-ts'
import React, { FC, useEffect, useRef, useState } from "react";
import { uuidv7 } from "uuidv7";
import { isEmail } from "validator";
import { useCommonSettings } from "../../providers/commonSettingsProvider";
import { ConfirmDialogComponent } from "../common/dialogComponent/confirm";
import { getInputValidation } from "../common/inputs/error";
import { InputMask } from "../common/inputs/mask";
import { DetailsGridComponent, DetailsGridComponentItem } from "../details";
import { SelectIdentityDocumentComponent } from "../selects/identityDocument";
import { LegalPersonDataAddressesComponent } from "./addresses.data";
import { CompanyDataComponent } from "./companyData.data";
import { LegalPersonDataDocumentsComponent } from "./documents.data";
import { PersonDataComponent, OptionalPersonDataType } from "./personData.data";
import { PersonDataHealthComponent } from "./personDataHealth.data";

export type ExpandedTypes = 'adddata' | 'identityDocument' | 'address' | 'health'
export type OptionalLegalPersonDataType = 'identityDocument' | 'address' | 'health'

export type LegalPersonDataComponentProps = {
  // grupo de trabalho da pessoa. Filtra os documentos e a busca de cadastros existentes
  workgroupUuid: string | undefined,
  // initdata{}
  initData: ILegalPerson | undefined,
  // onchangedata
  onChangeData: (data: Partial<ILegalPerson>, legalPersonExists: boolean) => void | undefined,
  // showerrors
  showErrors?: boolean,
  // disabled
  disabled?: boolean,

  optionalDataTypes: OptionalLegalPersonDataType[],
  optionalPersonDataTypes: OptionalPersonDataType[],
  additionalItemsBefore?: DetailsGridComponentItem[],
  additionalItemsAfter?: DetailsGridComponentItem[],
  additionalGroupedContentBefore?: AccordionGroupItem[],
  additionalGroupedContentAfter?: AccordionGroupItem[],
  groupProps?: Omit<AccordionGroupProps, 'items'>,
  allowedTypes: LegalPersonTypes[]
} & React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>

type LegalPersonChanges = Partial<Omit<ILegalPerson, 'personData' | 'companyData'>> & {
  personData?: Partial<IPerson>,
  companyData?: Partial<ICompany>,
}

export const LegalPersonDataComponent: FC<LegalPersonDataComponentProps> = ({
  workgroupUuid,
  initData: pInitData,
  onChangeData,
  showErrors,
  disabled,
  optionalDataTypes,
  optionalPersonDataTypes,
  additionalItemsBefore,
  additionalItemsAfter,
  additionalGroupedContentBefore,
  additionalGroupedContentAfter,
  groupProps,
  allowedTypes,
  ...props
}) => {
  const initData: Partial<ILegalPerson> | undefined = pInitData
  const theme = useTheme()
  const loadingBar = useLoadingBar()
  const { enqueueSnackbarPersistedError } = useSnackbarExt()
  const [openConfirm, setOpenConfirm] = useState<boolean>()
  const settings = useCommonSettings()

  const nationalIdInputRef = React.useRef<HTMLInputElement | null>(null)
  const pendingLegalPersonRef = useRef<Partial<ILegalPerson> | null | undefined>(null)

  // usados pelas consultas assincronas
  const initDataRef = useRef(initData)
  initDataRef.current = initData
  const onChangeDataRef = useRef(onChangeData)
  onChangeDataRef.current = onChangeData

  const documentType = initData?.type ?? (allowedTypes.length == 1 ? allowedTypes[0] : undefined)

  const emit = (changes: LegalPersonChanges) => onChangeData?.({
    ...initData,
    uuid: initData?.uuid ?? uuidv7(),
    type: documentType,
    workgroupUuid,
    ...changes,
  } as Partial<ILegalPerson>, !!pendingLegalPersonRef.current)

  // procura no grupo de trabalho um cadastro com o mesmo documento
  const getData = async () => {
    if (!workgroupUuid) return

    try {
      loadingBar.show()

      const apiRes: AxiosResponse<GQLGetResponse<ILegalPerson>> = await axios.get(
        `${settings.DC_APIURL}${ApiRoutesNames.legalPersons}`,
        {
          params: buildQueryParams<ILegalPerson>({
            where: {
              nationalId: initData?.nationalId,
              workgroupUuid,
            },
            nested: LegalPersonUtils.fullNested()
          })
        }
      )

      if (apiRes.status === 200) {
        pendingLegalPersonRef.current = apiRes.data.payload?.[0]
        if (pendingLegalPersonRef.current && pendingLegalPersonRef.current.uuid != initData?.uuid) {
          setOpenConfirm(true)
        }
      }
    } catch (error) {
      enqueueSnackbarPersistedError(ApiClientUtils.getErrorMessage(error))
    } finally {
      loadingBar.hide()
    }
  }

  // documento padrao configurado no grupo de trabalho para o tipo escolhido
  const loadDefaultDocument = async () => {
    try {
      const apiRes: AxiosResponse<GQLGetResponse<IWorkgroup>> = await axios.get(
        `${settings.DC_APIURL}${ApiRoutesNames.workgroups}`,
        {
          params: buildQueryParams<IWorkgroup>({
            where: {
              uuid: workgroupUuid
            },
            nested: {
              nationalIdDefaultIdentityDocumentPerson: true,
              nationalIdDefaultIdentityDocumentCompany: true,
            }
          })
        }
      )
      if (apiRes.status != 200) return

      // o usuario pode ter alterado os dados enquanto a consulta era feita
      const current = initDataRef.current
      if (current?.type != initData?.type || current?.nationalIdIdentityDocumentUuid) return

      const workgroup = apiRes.data.payload?.[0]
      const defaultDocument = current?.type == LegalPersonTypes.person
        ? workgroup?.nationalIdDefaultIdentityDocumentPerson
        : workgroup?.nationalIdDefaultIdentityDocumentCompany
      if (!defaultDocument) return

      onChangeDataRef.current({
        ...current,
        workgroupUuid,
        nationalIdIdentityDocumentUuid: defaultDocument.uuid,
        nationalIdIdentityDocument: defaultDocument,
      }, !!pendingLegalPersonRef.current)
    } catch (error) {
      enqueueSnackbarPersistedError(ApiClientUtils.getErrorMessage(error))
    }
  }

  useEffect(() => {
    if (!disabled && workgroupUuid && initData?.type && !initData.nationalIdIdentityDocumentUuid)
      loadDefaultDocument()
  }, [initData?.type, workgroupUuid])

  const groupItems: AccordionGroupItem[] = [
    ...(additionalGroupedContentBefore ?? []),
    ...(initData?.uuid && (initData.type == LegalPersonTypes.company || initData.type == LegalPersonTypes.person && optionalPersonDataTypes.length > 0) ? [{
      id: 'LegalPersonDataComponent-adddata',
      title: 'Dados Adicionais',
      content: <>
        <DetailsGridComponent
          items={[

            {
              itemProps: {
                size: {
                  md: 12
                }
              },
              hide: !initData?.uuid || initData?.type != LegalPersonTypes.person,
              child: <PersonDataComponent
                optionalDataTypes={optionalPersonDataTypes}
                style={{ width: '100%' }}
                legalPersonUuid={initData.uuid}
                workgroupUuid={workgroupUuid}
                initData={initData?.personData}
                showErrors={showErrors}
                disabled={disabled}
                onChangeData={function (data: Partial<IPerson>): void | undefined {
                  emit({
                    personData: data,
                  })
                }}
              />
            },
            {
              itemProps: {
                size: {
                  md: 12
                }
              },
              hide: !initData?.uuid || initData?.type != LegalPersonTypes.company,
              child: <CompanyDataComponent
                style={{ width: '100%' }}
                legalPersonUuid={initData.uuid}
                initData={initData?.companyData}
                showErrors={showErrors}
                disabled={disabled}
                onChangeData={function (data: Partial<ICompany>): void | undefined {
                  emit({
                    companyData: data,
                  })
                }}
              />
            },
          ]}
        />
      </>
    }] : []),
    ...(optionalDataTypes.includes('identityDocument') && initData?.uuid && (!disabled || initData?.identityDocuments?.length) ? [{
      id: 'LegalPersonDataComponent-doc',
      title: 'Documentos',
      content: <LegalPersonDataDocumentsComponent
        disabled={disabled}
        legalPersonUuid={initData.uuid}
        workgroupUuid={workgroupUuid}
        initData={initData?.identityDocuments}
        onChangeData={(documents) => emit({
          identityDocuments: documents as ILegalPersonIdentityDocument[]
        })}
        showErrors={showErrors}
      />
    }] : []),
    ...(optionalDataTypes.includes('address') && initData?.uuid && (!disabled || initData?.addresses?.length) ? [{
      id: 'LegalPersonDataComponent-address',
      title: 'Endereços',
      content: <LegalPersonDataAddressesComponent
        disabled={disabled}
        legalPersonUuid={initData.uuid}
        initData={initData?.addresses}
        onChangeData={(addresses) => emit({
          addresses: addresses as ILegalPersonAddress[]
        })}
        showErrors={showErrors}
      />
    }] : []),
    ...(initData?.uuid && initData.type == LegalPersonTypes.person && optionalDataTypes.includes('health') ? [{
      id: 'LegalPersonDataComponent-health',
      title: 'Saúde',
      content: <PersonDataHealthComponent
        style={{ width: '100%' }}
        legalPersonUuid={initData.uuid}
        workgroupUuid={workgroupUuid}
        initData={initData?.personData}
        showErrors={showErrors}
        disabled={disabled}
        onChangeData={function (data: Partial<IPerson>): void | undefined {
          emit({
            personData: data,
          })
        }}
      />
    } as AccordionGroupItem] : []),
    ...(additionalGroupedContentAfter ?? []),
  ]

  return <>
    <ConfirmDialogComponent
      open={!!openConfirm}
      title="Registro já existente encontrado"
      text={
        pendingLegalPersonRef.current
          ? `Já existe um cadastro para "${pendingLegalPersonRef.current.name} (${pendingLegalPersonRef.current.nationalId})". 
          Deseja carregar os dados existentes e continuar a partir deles?`
          : ""
      }

      onConfirm={() => {
        if (pendingLegalPersonRef.current) {
          onChangeData?.({ ...pendingLegalPersonRef.current }, true)
        }

        setOpenConfirm(false)

        requestAnimationFrame(() => {
          nationalIdInputRef.current?.focus()
        })
      }}
      onCancel={() => {
        pendingLegalPersonRef.current = null

        onChangeData?.({
          ...initData,
          nationalId: undefined,
        }, false)

        setOpenConfirm(false)

        requestAnimationFrame(() => {
          nationalIdInputRef.current?.focus()
        })
      }}
    />
    <div {...props} style={{ display: 'flex', flexDirection: 'column', gap: 20, ...props.style }}>
      <DetailsGridComponent
        items={[
          ...(additionalItemsBefore ?? []),
          {
            itemProps: {
              size: {
                md: 6
              }
            },
            child: <TextField
              disabled={disabled}
              style={{ width: '100%' }}
              value={initData?.name || ''}
              label={"Nome *"}
              onChange={(e) => emit({
                name: e.target.value,
              })}
              error={showErrors && !initData?.name}
              helperText={showErrors && !initData?.name ? 'O nome é obrigatório.' : null}
            />,
          },
          {
            hide: !(allowedTypes.length > 1),
            itemProps: {
              size: {
                md: 6
              },

            },
            child: <FormControl>
              <RadioGroup
                row
                aria-labelledby={'entity-type-label'}
                value={initData?.type ?? null}
                name="radio-buttons-group"
                onChange={(e) => emit({
                  type: e.target.value as LegalPersonTypes,
                  nationalIdIdentityDocumentUuid: undefined,
                  nationalIdIdentityDocument: undefined,
                  nationalId: undefined,
                })}
              >
                <FormControlLabel value={LegalPersonTypes.person} control={<Radio />} label="Pessoa Física" />
                <FormControlLabel value={LegalPersonTypes.company} control={<Radio />} label="Pessoa Jurídica" />
              </RadioGroup>
            </FormControl>
          },
          {
            child: <SelectIdentityDocumentComponent
              getAllOnOpen
              // sem o grupo de trabalho nao da pra saber quais documentos podem ser usados
              disabled={disabled || !workgroupUuid}
              style={{ width: '100%' }}
              label={'Tipo do Documento Principal *'}
              value={initData?.nationalIdIdentityDocumentUuid ?? ''}
              isOptionEqualToValue={(option, value: any /*o valor ta sendo passado como string em value*/) => {
                return option.data?.uuid == value
              }}
              initOption={initData?.nationalIdIdentityDocument ? {
                id: initData?.nationalIdIdentityDocument.uuid,
                data: initData?.nationalIdIdentityDocument,
                type: AutocompleteClientExtOptionType.item
              } as IAutocompleteClientExtOption<IIdentityDocument> : undefined}
              onChangeItem={(item?: IAutocompleteClientExtOption<IIdentityDocument> | null) => {
                emit({
                  type: item?.data?.legalPersonType ?? documentType,
                  nationalIdIdentityDocumentUuid: item?.data?.uuid,
                  nationalIdIdentityDocument: item?.data,
                })
              }}
              where={{
                workgroupUuid,
                ...(documentType ? {
                  $or: [
                    { legalPersonType: documentType },
                    { legalPersonType: { $null: true } },
                  ]
                } : undefined)
              }}
              createOption={{ workgroupUuid }}
              error={showErrors && !initData?.nationalIdIdentityDocumentUuid}
              helperText={showErrors && !initData?.nationalIdIdentityDocumentUuid ? 'O tipo do documento principal é obrigatório.' : null}
            />
          },
          {
            child: <>
              <InputMask
                key={initData?.nationalIdIdentityDocument?.uuid}
                mask={initData?.nationalIdIdentityDocument?.mask}
                replacement={initData?.nationalIdIdentityDocument?.replacement}

                ref={(el) => {
                  nationalIdInputRef.current = el;
                }}
                disabled={disabled}
                style={{ width: '100%' }}
                value={initData?.nationalId ?? ''}
                label={`${initData?.nationalIdIdentityDocument?.name ?? 'Documento Principal'} *`}
                onChange={(e) => {
                  emit({
                    nationalId: e,
                  })
                }}
                onBlur={initData?.nationalId ? () => {
                  if (initData?.nationalId != pendingLegalPersonRef.current?.nationalId)
                    getData()
                } : undefined}
                {...getInputValidation({
                  value: initData?.nationalId,
                  requiredSettings: {
                    active: showErrors,
                    helperText: `O ${initData?.nationalIdIdentityDocument?.name ?? 'documento principal'} é obrigatório`,
                  },
                  invalidSettings: initData?.nationalIdIdentityDocument?.validationRegex ? {
                    active: true,
                    helperText: `${initData?.nationalIdIdentityDocument?.name ?? 'Documento principal'} inválido`,
                    regexPattern: initData?.nationalIdIdentityDocument?.validationRegex,
                  } : undefined
                })}
              />
            </>
          },
          {
            child: <TextField
              disabled={disabled}
              style={{ width: '100%' }}
              value={initData?.phone1 ?? ''}
              label={"Telefone Principal *"}
              onChange={(e) => emit({
                phone1: formatPhone(e.target.value),
              })}
              error={showErrors && !initData?.phone1}
              helperText={showErrors && !initData?.phone1 ? 'O telefone é obrigatório.' : null}
            />,
          },
          {
            child: <TextField
              disabled={disabled}
              style={{ width: '100%' }}
              value={initData?.phone2 ?? ''}
              label={"Telefone Secundário"}
              onChange={(e) => emit({
                phone2: formatPhone(e.target.value),
              })}
            />,
          },
          {
            child: <TextField
              disabled={disabled}
              style={{ width: '100%' }}
              value={initData?.email || ''}
              label={"Email"}
              onChange={(e) => emit({
                email: e.target.value,
              })}
              error={!!(showErrors && initData?.email && !isEmail(initData.email))}
              helperText={(showErrors && initData?.email && !isEmail(initData.email)) ? 'Email inválido.' : null}
            />
          },
          ...(additionalItemsAfter ?? [])
        ]}
      />

      {groupItems.length > 0 &&
        <AccordionGroup
          {...groupProps}

          gap={groupProps?.gap ?? '20px'}
          accordionProps={{
            ...groupProps?.accordionProps,
            style: {
              ...groupProps?.accordionProps?.style,
              background: groupProps?.accordionProps?.style?.background ?? alpha(theme.palette.divider, .05),
            },
            elevation: groupProps?.accordionProps?.elevation ?? 0,
          }}
          items={groupItems}
        />}
    </div>

  </>
}

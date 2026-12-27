import { alpha, FormControl, InputLabel, MenuItem, Select, TextField, useTheme } from "@mui/material";
import { AccordionGroup, AccordionGroupProps, DatePickerExtComponent } from "fwork-react-mui-ext";
import { Gender, GenderOptions, Handedness, HandednessOptions, ILegalPerson, IPerson, LegalPersonTypes, MaritalStatus, MaritalStatusOptions } from 'datacenter-lib-common-ts'
import moment from "moment";
import React, { FC } from "react";
import { uuidv7 } from "uuidv7";
import { DetailsGridComponent, DetailsGridComponentProps } from "../details";
import { LegalPersonDataComponent } from "./legalPerson.data";

export type OptionalPersonDataType = 'father' | 'mother' | 'genre' | 'dateOfBirth' | 'birthCity' | 'occupation' | 'maritalStatus' | 'handedness'

export type PersonDataComponentProps = {
  // fk
  legalPersonUuid: string,
  // grupo de trabalho do pai e da mae
  workgroupUuid: string | undefined,
  // initdata[]
  initData: Partial<IPerson> | undefined
  // onchangedata
  onChangeData: (data: Partial<IPerson>) => void | undefined,
  // showerrors
  showErrors?: boolean,
  // disabled
  disabled?: boolean,

  groupProps?: Omit<AccordionGroupProps, 'items'>,
  optionalDataTypes: OptionalPersonDataType[]
} & Omit<DetailsGridComponentProps, 'items'>

export const PersonDataComponent: FC<PersonDataComponentProps> = ({
  legalPersonUuid,
  workgroupUuid,
  initData,
  onChangeData,
  showErrors,
  disabled,
  groupProps,
  optionalDataTypes: dataTypes,
  ...props
}) => {
  const theme = useTheme()
  return <DetailsGridComponent {...props} items={[
    {
      hide: !(dataTypes.includes('dateOfBirth')),
      child: <DatePickerExtComponent
        wrapperProps={{
          style: {
            width: '100%'
          }
        }}
        label={'Data de Nascimento'}
        disabled={disabled}
        value={initData?.dateOfBirth && moment(initData?.dateOfBirth, moment.ISO_8601, true).isValid()
          ? moment(initData?.dateOfBirth)
          : null}
        onChange={(value) => {
          onChangeData?.({
            ...initData,
            legalPersonUuid: legalPersonUuid,
            dateOfBirth: value?.isValid() ? value.toDate() : undefined
          })
        }}
      />
    },
    {
      hide: !(dataTypes.includes('birthCity')),
      child: <TextField
        disabled={disabled}
        value={initData?.birthCity ?? ''}
        label={'Naturalidade'}
        style={{ width: '100%' }}
        onChange={(e) => {
          onChangeData?.({
            ...initData,
            legalPersonUuid: legalPersonUuid,
            birthCity: e.target.value
          })
        }}
      />
    },
    {
      hide: !(dataTypes.includes('occupation')),
      child: <TextField
        disabled={disabled}
        value={initData?.occupation ?? ''}
        label={'Profissão'}
        style={{ width: '100%' }}
        onChange={(e) => {
          onChangeData?.({
            ...initData,
            legalPersonUuid: legalPersonUuid,
            occupation: e.target.value
          })
        }}
      />
    },
    {
      hide: !(dataTypes.includes('genre')),
      child: <FormControl fullWidth>
        <InputLabel id="select-gender-label">Gênero</InputLabel>
        <Select
          disabled={disabled}
          labelId="select-gender-label"
          id="select-gender"
          value={initData?.gender ?? ''}
          label="Gênero"
          onChange={(e) => {
            onChangeData?.({
              ...initData,
              legalPersonUuid: legalPersonUuid,
              gender: e.target.value as Gender
            })
          }}
        >
          {Object.keys(Gender).map(k => {
            return <MenuItem key={k} value={Gender[k as keyof typeof Gender]}>
              {GenderOptions[k as keyof typeof GenderOptions]?.desc}
            </MenuItem>
          })}
        </Select>
      </FormControl>
    },
    {
      hide: !(dataTypes.includes('handedness')),
      child: <FormControl fullWidth>
        <InputLabel id="select-handedness-label">Tipo de Escrita</InputLabel>
        <Select
          disabled={disabled}
          labelId="select-handedness-label"
          id="select-handedness"
          value={initData?.handedness ?? ''}
          label="Tipo de Escrita"
          onChange={(e) => {
            onChangeData?.({
              ...initData,
              legalPersonUuid: legalPersonUuid,
              handedness: e.target.value as Handedness
            })
          }}
        >
          {Object.keys(Handedness).map(k => {
            return <MenuItem key={k} value={Handedness[k as keyof typeof Handedness]}>
              {HandednessOptions[k as keyof typeof HandednessOptions]?.desc}
            </MenuItem>
          })}
        </Select>
      </FormControl>
    },
    {
      hide: !(dataTypes.includes('maritalStatus')),
      child: <FormControl fullWidth>
        <InputLabel id="select-marital-status-label">Estado Civil</InputLabel>
        <Select
          disabled={disabled}
          labelId="select-marital-status-label"
          id="select-marital-status"
          value={initData?.maritalStatus ?? ''}
          label="Estado Civil"
          onChange={(e) => {
            onChangeData?.({
              ...initData,
              legalPersonUuid: legalPersonUuid,
              maritalStatus: e.target.value as MaritalStatus
            })
          }}
        >
          {Object.keys(MaritalStatus).map(k => {
            return <MenuItem key={k} value={MaritalStatus[k as keyof typeof MaritalStatus]}>
              {MaritalStatusOptions[k as keyof typeof MaritalStatusOptions]?.desc}
            </MenuItem>
          })}
        </Select>
      </FormControl>
    },
    {
      hide: !dataTypes.includes('father') && !dataTypes.includes('mother'),
      itemProps: {
        size: {
          md: 12
        }
      },
      child: <>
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

          items={[
            ...(dataTypes.includes('father') ? [{
              id: 'PersonDataComponent-father',
              title: 'Pai',
              onTitleClick: () => {
                if (initData?.fatherLegalPersonUuid) return

                const fatherUuid = uuidv7()

                onChangeData?.({
                  ...initData,
                  legalPersonUuid: legalPersonUuid,
                  fatherLegalPersonUuid: fatherUuid,
                  father: {
                    uuid: fatherUuid,
                    type: LegalPersonTypes.person,
                    workgroupUuid,
                  } as Partial<ILegalPerson>,
                } as Partial<IPerson>)
              },
              content: <LegalPersonDataComponent
                workgroupUuid={workgroupUuid}
                disabled={disabled}
                initData={initData?.father}
                showErrors={showErrors && !!initData?.father}
                onChangeData={(data) => {
                  onChangeData?.({
                    ...initData,
                    legalPersonUuid: legalPersonUuid,
                    fatherLegalPersonUuid: data.uuid,
                    father: data,
                  } as Partial<IPerson>)
                }}
                optionalDataTypes={['identityDocument', 'address']}
                optionalPersonDataTypes={[]}
                allowedTypes={[LegalPersonTypes.person]} />
            },] : []),
            ...(dataTypes.includes('mother') ? [{
              id: 'PersonDataComponent-mother',
              title: 'Mãe',
              onTitleClick: () => {
                if (initData?.motherLegalPersonUuid) return

                const motherUuid = uuidv7()

                onChangeData?.({
                  ...initData,
                  legalPersonUuid: legalPersonUuid,
                  motherLegalPersonUuid: motherUuid,
                  mother: {
                    uuid: motherUuid,
                    type: LegalPersonTypes.person,
                    workgroupUuid,
                  } as Partial<ILegalPerson>,
                } as Partial<IPerson>)
              },
              content: <LegalPersonDataComponent
                workgroupUuid={workgroupUuid}
                disabled={disabled}
                initData={initData?.mother}
                showErrors={showErrors && !!initData?.mother}
                onChangeData={(data) => {
                  onChangeData?.({
                    ...initData,
                    legalPersonUuid: legalPersonUuid,
                    motherLegalPersonUuid: data.uuid,
                    mother: data,
                  } as Partial<IPerson>)
                }}
                optionalDataTypes={['identityDocument', 'address']}
                optionalPersonDataTypes={[]}
                allowedTypes={[LegalPersonTypes.person]} />
            },] : []),
          ]}
        />
      </>
    }
  ]} />
}

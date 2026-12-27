import { alpha, FormControl, InputLabel, MenuItem, Select, TextField, useTheme } from "@mui/material";
import { BloodType, BloodTypeOptions, IPerson } from "datacenter-lib-common-ts";
import React, { FC } from "react";
import { DetailsGridComponent, DetailsGridComponentProps } from "../details";
import { PersonDataHealthConditionsComponent } from "./personDataHealthConditions.data";
import { PersonDataMedicationsComponent } from "./personDataHealthMedications.data";
import { AccordionGroup, AccordionGroupProps } from "fwork-react-mui-ext";

export type PersonDataHealthComponentProps = {
  // fk
  legalPersonUuid: string,
  // grupo de trabalho usado pra filtrar as opcoes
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
} & Omit<DetailsGridComponentProps, 'items'>

export const PersonDataHealthComponent: FC<PersonDataHealthComponentProps> = ({
  legalPersonUuid,
  workgroupUuid,
  initData,
  onChangeData,
  showErrors,
  disabled,
  groupProps,
  ...props
}) => {
  const theme = useTheme()

  return <DetailsGridComponent {...props} items={[
    {
      itemProps: {
        size: {
          md: 2
        }
      },
      child: <FormControl fullWidth>
        <InputLabel id="select-blood_type-label">Tipo Sanguíneo</InputLabel>
        <Select
          disabled={disabled}
          labelId="select-blood_type-label"
          id="select-bloodType"
          value={initData?.bloodType ?? ''}
          label="Tipo Sanguíneo"
          onChange={(e) => {
            onChangeData?.({
              ...initData,
              legalPersonUuid: legalPersonUuid,
              bloodType: e.target.value as BloodType
            })
          }}
        >
          {Object.keys(BloodType).map(k => {
            return <MenuItem key={k} value={BloodType[k as keyof typeof BloodType]}>
              {BloodTypeOptions[k as keyof typeof BloodTypeOptions]?.desc}
            </MenuItem>
          })}
        </Select>
      </FormControl>
    },
    {
      itemProps: {
        size: {
          md: 2
        }
      },
      child: <TextField
        disabled={disabled}
        value={initData?.healthInsuranceName ?? ''}
        label={'Nome do Plano de Saúde'}
        style={{ width: '100%' }}
        onChange={(e) => {
          onChangeData?.({
            ...initData,
            legalPersonUuid: legalPersonUuid,
            healthInsuranceName: e.target.value
          })
        }}
      />
    },
    {
      itemProps: {
        size: {
          md: 2
        }
      },
      child: <TextField
        disabled={disabled}
        value={initData?.healthInsuranceNumber ?? ''}
        label={'Número no Plano de Saúde'}
        style={{ width: '100%' }}
        onChange={(e) => {
          onChangeData?.({
            ...initData,
            legalPersonUuid: legalPersonUuid,
            healthInsuranceNumber: e.target.value
          })
        }}
      />
    },
    {
      itemProps: {
        size: {
          md: 12
        },
      },
      child: <TextField
        disabled={disabled}
        value={initData?.emergencyInstructions ?? ''}
        multiline
        label={'Instruções em Caso de Emergência'}
        style={{ width: '100%' }}
        onChange={(e) => {
          onChangeData?.({
            ...initData,
            legalPersonUuid: legalPersonUuid,
            emergencyInstructions: e.target.value
          })
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            padding: .2,
          },

          '& .MuiInputBase-input': {
            padding: 0,
          },
        }}
      />
    },

    {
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
            {
              id: 'PersonDataHealthComponent-health-conditions',
              title: 'Condições Médicas',
              content: <PersonDataHealthConditionsComponent
                legalPersonUuid={legalPersonUuid}
                workgroupUuid={workgroupUuid}
                disabled={disabled}
                initData={initData?.healthConditions}
                showErrors={showErrors}
                onChangeData={(data) => {
                  onChangeData?.({
                    ...initData,
                    legalPersonUuid: legalPersonUuid,
                    healthConditions: data,
                  } as Partial<IPerson>);
                }}
              />
            },
            {
              id: 'PersonDataHealthComponent-medications',
              title: 'Medicamentos',
              content: <PersonDataMedicationsComponent
                legalPersonUuid={legalPersonUuid}
                workgroupUuid={workgroupUuid}
                disabled={disabled}
                initData={initData?.medications}
                showErrors={showErrors}
                onChangeData={(data) => {
                  onChangeData?.({
                    ...initData,
                    legalPersonUuid: legalPersonUuid,
                    medications: data,
                  } as Partial<IPerson>);
                }}
              />
            },
          ]}
        />
      </>
    }
  ]} />
}

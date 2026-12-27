import { TextField } from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { ICompany } from "datacenter-lib-common-ts";
import moment from "moment";
import React, { FC } from "react";
import { DetailsGridComponent, DetailsGridComponentProps } from "../details";

export type CompanyDataComponentProps = {
  // fk
  legalPersonUuid: string,
  // initdata[]
  initData: Partial<ICompany> | undefined
  // onchangedata
  onChangeData: (data: Partial<ICompany>) => void | undefined,
  // showerrors
  showErrors?: boolean,
  // disabled
  disabled?: boolean,
} & Omit<DetailsGridComponentProps, 'items'>

export const CompanyDataComponent: FC<CompanyDataComponentProps> = ({
  legalPersonUuid,
  initData,
  onChangeData,
  showErrors,
  disabled,
  ...props
}) => {
  return <DetailsGridComponent {...props} items={[
    {
      itemProps: {
        size: {
          md: 6
        }
      },
      child:
        <TextField
          disabled={disabled}
          value={initData?.tradeName ?? ''}
          label={'Nome Fantasia'}
          style={{ width: '100%' }}
          onChange={(e) => {
            onChangeData?.({
              ...initData,
              legalPersonUuid: legalPersonUuid,
              tradeName: e.target.value
            })
          }}
        />
    },
    {
      child: <LocalizationProvider dateAdapter={AdapterMoment}><DatePicker
        slotProps={{
          textField: {
            style: {
              width: '100%'
            }
          }
        }}
        label={'Data de Abertura'}
        disabled={disabled}
        value={initData?.registrationDate && moment(initData?.registrationDate, moment.ISO_8601, true).isValid()
          ? moment(initData?.registrationDate)
          : null}
        onChange={(value) => {
          onChangeData?.({
            ...initData,
            legalPersonUuid: legalPersonUuid,
            registrationDate: value?.isValid() ? value.toDate() : undefined
          })
        }}
      /></LocalizationProvider>
    }
  ]} />
}

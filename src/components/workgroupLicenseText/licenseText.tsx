import { Typography, TypographyProps, useTheme } from "@mui/material";
import { IWorkgroup, licenseSubscriptionStatusActive, licenseSubscriptionStatusOptions } from "datacenter-lib-common-ts";
import { StrictOmit } from "fwork-jsts-common";
import React from "react";

export const WorkgroupLicenseTextComponent = (props: {
  workgroup?: IWorkgroup
} & StrictOmit<TypographyProps, 'children'>) => {
  const { workgroup, ...rest } = props
  const theme = useTheme()

  return <>
    <Typography
      {...rest}
      variant='caption'
      style={{
        flex: 1,
        textAlign: 'right',
        color: (() => {
          if (!workgroup?.licenseData?.licenseSubscriptionStatus)
            return undefined

          return licenseSubscriptionStatusActive.includes(workgroup.licenseData.licenseSubscriptionStatus as any) ? theme.palette.success.main : theme.palette.error.main
        })()
      }}
    >
      {`Licença: ${licenseSubscriptionStatusOptions[workgroup?.licenseData?.licenseSubscriptionStatus as keyof typeof licenseSubscriptionStatusOptions]?.desc ?? 'não definida'}`}
    </Typography>
  </>
}
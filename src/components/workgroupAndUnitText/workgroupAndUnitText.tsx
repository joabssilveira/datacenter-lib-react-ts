import { useTheme } from "@mui/material";
import { IWorkgroup, IWorkgroupUnit } from "datacenter-lib-common-ts";
import React from "react";
import { WorkgroupLicenseTextComponent } from "../workgroupLicenseText/licenseText";

export const WorkgroupAndUnitTextComponent = (props: {
  workgroup?: IWorkgroup,
  workgroupUnit?: IWorkgroupUnit,
  showLicense?: boolean,
}) => {
  const { workgroup, workgroupUnit, showLicense } = props
  const theme = useTheme()

  let groupStr = workgroup?.name
  if (groupStr?.toLocaleLowerCase().startsWith('grupo'))
    groupStr = groupStr.replace(/grupo/i, 'grupo ')
  else
    groupStr = `grupo ${groupStr ?? 'desconhecido'}`

  let unidadeStr = workgroupUnit?.legalPerson?.name
  if (unidadeStr) {
    if (unidadeStr?.toLocaleLowerCase().startsWith('unidade'))
      unidadeStr = unidadeStr.replace(/unidade/i, 'unidade ')
    else
      unidadeStr = `unidade ${unidadeStr}`
  }

  return <span style={{ display: 'flex', gap: 5 }}>
    <span
      style={{
        color: !!workgroup?.deleted_at ? theme.palette.error.main : undefined,
        textDecoration: !!workgroup?.deleted_at ? 'line-through' : undefined,
      }}
    >{`Em ${groupStr}`}</span>
    {workgroupUnit?.legalPerson?.workgroup != null && <span
      style={{
        color: !!workgroupUnit?.deleted_at ? theme.palette.error.main : undefined,
        textDecoration: !!workgroupUnit?.deleted_at ? 'line-through' : undefined,
      }}
    >{` e ${unidadeStr}`}</span>}

    {showLicense && <WorkgroupLicenseTextComponent style={{ flex: 1, }} workgroup={workgroup} />}
  </span>
}
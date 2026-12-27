import InfoIcon from '@mui/icons-material/Info'
import { IconButton, Tooltip } from "@mui/material"
import { ILegalPerson } from "datacenter-lib-common-ts"
import React, { useState } from "react"
import { LegalPersonDataModalComponent } from './modal'

export const LegalPersonDataModalButtonComponent = (props: {
  title: string,
  legalPerson: ILegalPerson
}) => {
  const { title, legalPerson } = props
  const [showLegalPerson, setShowLegalPerson] = useState(false)

  return <>
    <LegalPersonDataModalComponent
      legalPerson={legalPerson}
      title={title}
      open={showLegalPerson}
      onClose={() => {
        setShowLegalPerson(false)
      }}
    />

    <Tooltip title="Informações">
      <IconButton
        style={{ width: 36, height: 36, flexShrink: 0 }}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()

          setShowLegalPerson(true)
        }}
      >
        <InfoIcon
          sx={{ fontSize: 20 }}
          color="action"
        />
      </IconButton>
    </Tooltip>
  </>
}

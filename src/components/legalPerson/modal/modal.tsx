import AccountCircleIcon from '@mui/icons-material/AccountCircle'
import CloseIcon from '@mui/icons-material/Close'
import {
  Box,
  IconButton,
  Modal,
  ModalProps,
  Typography,
} from '@mui/material'
import { StrictOmit } from 'fwork-jsts-common'
import { ModalBoxStyledComponent } from 'fwork-react-mui-ext'
import { LegalPersonTypes, ILegalPerson } from 'datacenter-lib-common-ts'
import React, { FC } from 'react'
import { FlexGrowComponent } from '../../common/flexGrow'
import { LegalPersonDataComponent } from '../legalPerson.data'

export type LegalPersonDataModalComponentProps = {
  title: string,
  legalPerson: ILegalPerson,
  onClose?: () => void
} & StrictOmit<ModalProps, 'title' | 'onClose' | 'children'>

export const LegalPersonDataModalComponent: FC<LegalPersonDataModalComponentProps> = ({
  title,
  legalPerson,
  onClose,
  ...props
}) => {
  return (
    <Modal
      {...props}
      onClose={onClose}
      style={{ padding: 20, ...props.style }}
    >
      <ModalBoxStyledComponent
        style={{
          maxWidth: 'initial',
          minHeight: 'initial',
          height: '80%',
          flexDirection: 'column',
        }}
      >
        {/* header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '20px'
          }}
        >
          <AccountCircleIcon
            color="primary"
            sx={{ fontSize: 40 }}
          />

          <Typography
            variant="h6"
          >
            {title}
          </Typography>

          <FlexGrowComponent />

          <IconButton
            onClick={onClose}
            size="small"
            aria-label="Fechar"
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* content */}
        <div style={{ overflow: 'auto', paddingTop: 20 }}>
          <LegalPersonDataComponent
            style={{ flex: 1, minHeight: 0 }}
            workgroupUuid={legalPerson.workgroupUuid}
            initData={legalPerson}
            onChangeData={() => undefined}
            optionalDataTypes={['identityDocument', 'address']}
            optionalPersonDataTypes={[]}
            allowedTypes={[LegalPersonTypes.person, LegalPersonTypes.company]}
            disabled
          />
        </div>
      </ModalBoxStyledComponent>
    </Modal>
  )
}

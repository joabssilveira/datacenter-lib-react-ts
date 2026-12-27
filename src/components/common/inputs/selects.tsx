import { IGeographicRegion, IHealthConditionCatalog, IIdentityDocumentIssuer, IMedication, RegionType } from 'datacenter-lib-common-ts'
import React, { FC } from "react";
import { OutlinedInputPropsBase } from ".";
import { SelectPropsBase } from "../../selects/common";
import { SelectGeographicRegionComponent } from "../../selects/geographicRegion";
import { SelectHealthConditionCatalogsComponent } from "../../selects/healthConditionCatalog";
import { SelectIdentityDocumentIssuerComponent } from "../../selects/identityDocumentIssuer";
import { SelectMedicationComponent } from "../../selects/medication";
import styles from './style.module.scss';

// TODO-ESSE COMPONENTE NAO TEM GANHO DE PERFORMANCE, DEVE SER SUBSTITUIDO POR UM SELECT COM BUSCA MAS SEM O MATERIAL
export const OutlinedSelectGeographicRegionComponent: FC<OutlinedInputPropsBase & Omit<SelectPropsBase<IGeographicRegion> & {
  types: RegionType[]
}, 'label' | 'error' | 'helperText'>> = ({
  label,
  labelProps,
  error,
  helperText,
  wrapperProps,
  types,
  ...props
}) => {
    return <span {...wrapperProps} className={styles['wrapper']}>
      {label != null && <label {...labelProps} className={`${styles['label']} ${error ? styles['error'] : ''} ${labelProps?.className}`}>{label}</label>}
      <SelectGeographicRegionComponent types={types} {...props} label={''} error={error ?? undefined} />
      {helperText != null && <span {...labelProps} className={`${styles['label']} ${error ? styles['error'] : ''} ${labelProps?.className}`}>{helperText}</span>}
    </span>;
  }

export const OutlinedSelectIdentityDocumentIssuerComponent: FC<OutlinedInputPropsBase & Omit<SelectPropsBase<IIdentityDocumentIssuer>, 'label' | 'error' | 'helperText'>> = ({
  label,
  labelProps,
  error,
  helperText,
  wrapperProps,
  ...props
}) => {
  return <span {...wrapperProps} className={styles['wrapper']}>
    {label != null && <label {...labelProps} className={`${styles['label']} ${error ? styles['error'] : ''} ${labelProps?.className}`}>{label}</label>}
    <SelectIdentityDocumentIssuerComponent {...props} label={''} error={error ?? undefined} />
    {helperText != null && <span {...labelProps} className={`${styles['label']} ${error ? styles['error'] : ''} ${labelProps?.className}`}>{helperText}</span>}
  </span>;
}

export const OutlinedSelectHealthConditionsCatalogComponent: FC<OutlinedInputPropsBase & Omit<SelectPropsBase<IHealthConditionCatalog>, 'label' | 'error' | 'helperText'>> = ({
  label,
  labelProps,
  error,
  helperText,
  wrapperProps,
  ...props
}) => {
  return <span {...wrapperProps} className={styles['wrapper']}>
    {label != null && <label {...labelProps} className={`${styles['label']} ${error ? styles['error'] : ''} ${labelProps?.className}`}>{label}</label>}
    <SelectHealthConditionCatalogsComponent {...props} label={''} error={error ?? undefined} />
    {helperText != null && <span {...labelProps} className={`${styles['label']} ${error ? styles['error'] : ''} ${labelProps?.className}`}>{helperText}</span>}
  </span>;
}

export const OutlinedSelectMedicationComponent: FC<OutlinedInputPropsBase & Omit<SelectPropsBase<IMedication>, 'label' | 'error' | 'helperText'>> = ({
  label,
  labelProps,
  error,
  helperText,
  wrapperProps,
  ...props
}) => {
  return <span {...wrapperProps} className={styles['wrapper']}>
    {label != null && <label {...labelProps} className={`${styles['label']} ${error ? styles['error'] : ''} ${labelProps?.className}`}>{label}</label>}
    <SelectMedicationComponent {...props} label={''} error={error ?? undefined} />
    {helperText != null && <span {...labelProps} className={`${styles['label']} ${error ? styles['error'] : ''} ${labelProps?.className}`}>{helperText}</span>}
  </span>;
}

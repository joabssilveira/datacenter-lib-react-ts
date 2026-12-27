import {
  AuthCheckComponent as AuthCheckComponentV2,
  IAuthCheckComponentProps as IAuthCheckComponentPropsV2
} from './authv2/authCheck'
import {
  AuthContextType as AuthContextTypeV2,
  AuthContext as AuthContextV2,
} from './authv2/authContext'
import {
  useAuth as useAuthV2,
} from './authv2/authHook'
import {
  AuthProvider as AuthProviderV2,
  IAuthenticationExt as IAuthenticationExtV2
} from './authv2/authProvider'
import {
  AuthRequiredComponent as AuthRequiredComponentV2,
  IAuthRequiredComponentProps as IAuthRequiredComponentPropsV2
} from './authv2/authRequired'
import {
  UserDropdownMenu as UserDropdownMenuV2,
} from './authv2/userDropdownMenu'
import {
  IUserOptionsComponentProps as IUserOptionsComponentPropsV2,
  UserOptionsComponent as UserOptionsComponentV2,
} from './authv2/userOptions'

// auth common
import {
  AuthUtils,
  authCookieName,
} from './common'

// components
import {
  FlexGrowComponent,
} from './components/common/flexGrow'
import {
  OutlinedInput,
  OutlinedInputProps,
  OutlinedInputPropsBase,
  OutlinedObjectInput,
  OutlinedObjectInputProps,
  OutlinedSelect,
  OutlinedTextarea,
} from './components/common/inputs'
import {
  OutlinedDatePickerComponent,
  OutlinedDatePickerComponentProps,
} from './components/common/inputs/dates'
import {
  getInputValidation,
} from './components/common/inputs/error'
import {
  InputMask,
  InputMaskProps,
  OutlinedInputMask,
  OutlinedInputMaskProps,
} from './components/common/inputs/mask'
import {
  DetailsComponent,
  DetailsGridComponent,
  DetailsGridComponentItem,
  DetailsGridComponentProps,
  IDetailsComponentProps,
} from './components/details/'
import {
  StepContentStyled,
  StepInputStyled,
  StepTitleStyled,
} from './components/details/common'
import {
  HeaderComponent,
  IHeaderComponentActions,
  IHeaderComponentProps,
} from './components/header/'
import {
  SearchInputComponent,
} from './components/searchInput'
import {
  SelectPropsBase,
  SelectPropsBaseExt,
} from './components/selects/common'
import {
  SelectIdentityDocumentComponent,
  SelectIdentityDocumentComponentProps,
} from './components/selects/identityDocument'
import {
  SelectWorkgroupComponent,
} from './components/selects/workgroup'
import {
  SelectWorkgroupUnitComponent,
} from './components/selects/workgroupUnit'
import {
  StepperFinishConfirmComponent,
} from './components/stepper/finishConfirm'
import {
  WorkgroupAndUnitTextComponent,
} from './components/workgroupAndUnitText/workgroupAndUnitText'
import {
  WorkgroupLicenseTextComponent,
} from './components/workgroupLicenseText/licenseText'

// providers
import {
  CommonSettingsProvider,
  ICommonSettings,
  useCommonSettings,
} from './providers/commonSettingsProvider'

// redux
import {
  CrudType,
  type DateTimeUnix,
  type EntityCreated,
  type EntityCrud,
  type EntityDeleted,
  type EntityKeyValue,
  type EntityUpdated,
  type HubUpdatesState,
  type HubUpdateValueAction,
  type UpdatedList,
  hubUpdatesSlice,
  hubUpdateValue,
} from './redux/reducers/updates.slice'

import {
  type SortSettings,
} from './redux/common'

// style
import {
  themeDark,
  themeLight,
} from './style/theme/'

import {
  themeInput,
} from './style/theme/input'

// types
import {
  CrudModelStatus,
  CrudModelStatusType,
  CrudOp,
  DetailsStatus,
  ExtendedDescription,
  Selectable,
} from './types'
import {
  EditController,
  EditWizardController,
  NewController,
  NewWizardController,
} from './types/controller'

// cadastros: pessoas, documentos, medicacoes e condicoes medicas
import {
  DialogComponent,
} from './components/common/dialogComponent'
import {
  ConfirmDialogComponent,
  DialogConfirmProps,
} from './components/common/dialogComponent/confirm'
import {
  OutlinedSelectGeographicRegionComponent,
  OutlinedSelectHealthConditionsCatalogComponent,
  OutlinedSelectIdentityDocumentIssuerComponent,
  OutlinedSelectMedicationComponent,
} from './components/common/inputs/selects'
import {
  HealthConditionCatalogComponent,
  IHealthConditionCatalogComponentProps,
} from './components/healthConditionCatalog'
import {
  HealthConditionCatalogsComponent,
  HealthConditionCatalogsComponentProps,
} from './components/healthConditionCatalogs'
import {
  IdentityDocumentComponent,
  IIdentityDocumentComponentProps,
} from './components/identityDocument'
import {
  IdentityDocumentsComponent,
  IdentityDocumentsComponentProps,
} from './components/identityDocuments'
import {
  LegalPersonDataAddressesComponent,
  LegalPersonDataAddressesComponentProps,
} from './components/legalPerson/addresses.data'
import {
  CompanyDataComponent,
  CompanyDataComponentProps,
} from './components/legalPerson/companyData.data'
import {
  LegalPersonDataDocumentsComponent,
  LegalPersonDataDocumentsComponentProps,
} from './components/legalPerson/documents.data'
import {
  LegalPersonDataComponent,
  LegalPersonDataComponentProps,
  OptionalLegalPersonDataType,
} from './components/legalPerson/legalPerson.data'
import {
  LegalPersonDataModalButtonComponent,
} from './components/legalPerson/modal/button'
import {
  LegalPersonDataModalComponent,
  LegalPersonDataModalComponentProps,
} from './components/legalPerson/modal/modal'
import {
  OptionalPersonDataType,
  PersonDataComponent,
  PersonDataComponentProps,
} from './components/legalPerson/personData.data'
import {
  PersonDataHealthComponent,
  PersonDataHealthComponentProps,
} from './components/legalPerson/personDataHealth.data'
import {
  PersonDataHealthConditionsComponent,
  PersonDataHealthConditionsComponentProps,
} from './components/legalPerson/personDataHealthConditions.data'
import {
  PersonDataMedicationsComponent,
  PersonDataMedicationsComponentProps,
} from './components/legalPerson/personDataHealthMedications.data'
import {
  IMedicationComponentProps,
  MedicationComponent,
} from './components/medication'
import {
  MedicationsComponent,
  MedicationsComponentProps,
} from './components/medications'
import {
  getGeographicRegionPath,
  SelectGeographicRegionComponent,
  selectGeographicRegionComponentRenderOption,
  SelectGeographicRegionProps,
} from './components/selects/geographicRegion'
import {
  selectHealthConditionCatalogRenderOption,
  SelectHealthConditionCatalogsComponent,
} from './components/selects/healthConditionCatalog'
import {
  SelectIdentityDocumentIssuerComponent,
  selectIdentityDocumentIssuerRenderOption,
} from './components/selects/identityDocumentIssuer'
import {
  SelectLegalPersonComponent,
  SelectLegalPersonComponentItem,
  selectLegalPersonComponentRenderOption,
} from './components/selects/legalPerson'
import {
  SelectMedicationComponent,
} from './components/selects/medication'
import {
  MultiSelectWithSearch,
} from './components/selects/multiSelect'
import {
  clearHealthConditionCatalogsPersistor,
  HealthConditionCatalogsFilter,
  HealthConditionCatalogsOptions,
  HealthConditionCatalogsRootState,
  healthConditionCatalogsSetOptions,
  healthConditionCatalogsSlice,
  healthConditionCatalogsSliceName,
  healthConditionCatalogsStateLoadFromApi,
  IHealthConditionCatalogsState,
} from './redux/reducers/healthConditionCatalogs.slice'
import {
  clearIdentityDocumentsPersistor,
  IdentityDocumentsFilter,
  IdentityDocumentsOptions,
  IdentityDocumentsRootState,
  identityDocumentsSetOptions,
  identityDocumentsSlice,
  identityDocumentsSliceName,
  identityDocumentsStateLoadFromApi,
  IIdentityDocumentsState,
} from './redux/reducers/identityDocuments.slice'
import {
  clearMedicationsPersistor,
  MedicationsFilter,
  MedicationsOptions,
  MedicationsRootState,
  medicationsSetOptions,
  medicationsSlice,
  medicationsSliceName,
  medicationsStateLoadFromApi,
  IMedicationsState,
} from './redux/reducers/medications.slice'

// auth v2
export {
  AuthCheckComponentV2,
  AuthContextTypeV2,
  AuthContextV2,
  AuthProviderV2,
  AuthRequiredComponentV2,
  IAuthCheckComponentPropsV2,
  IAuthRequiredComponentPropsV2,
  IAuthenticationExtV2,
  IUserOptionsComponentPropsV2,
  NewWizardController,
  UserDropdownMenuV2,
  UserOptionsComponentV2,
  useAuthV2
}

// auth common
export {
  AuthUtils,
  authCookieName
}

export {
  WorkgroupLicenseTextComponent,
  CommonSettingsProvider,
  CrudModelStatus,
  CrudModelStatusType,
  CrudOp,
  CrudType,
  DetailsComponent,
  DetailsGridComponent,
  DetailsGridComponentItem,
  DetailsGridComponentProps,
  DetailsStatus,
  EditController,
  EditWizardController, 
  ExtendedDescription,
  FlexGrowComponent,
  HeaderComponent,
  ICommonSettings,
  IDetailsComponentProps,
  IHeaderComponentActions,
  IHeaderComponentProps,
  InputMask,
  InputMaskProps,
  NewController,
  OutlinedDatePickerComponent,
  OutlinedDatePickerComponentProps,
  OutlinedInput,
  OutlinedInputMask,
  OutlinedInputMaskProps,
  OutlinedInputProps,
  OutlinedInputPropsBase,
  OutlinedObjectInput,
  OutlinedObjectInputProps,
  OutlinedSelect,
  OutlinedTextarea,
  SearchInputComponent,
  SelectIdentityDocumentComponent,
  SelectPropsBase,
  SelectPropsBaseExt,
  SelectWorkgroupComponent,
  SelectWorkgroupUnitComponent,
  Selectable,
  StepContentStyled,
  StepInputStyled,
  StepTitleStyled,
  StepperFinishConfirmComponent, 
  WorkgroupAndUnitTextComponent, 
  getInputValidation,
  themeDark,
  themeInput,
  themeLight,
  useCommonSettings,
  type DateTimeUnix,
  type EntityCreated,
  type EntityCrud,
  type EntityDeleted,
  type EntityKeyValue,
  type EntityUpdated, 
  type HubUpdatesState, 
  type SortSettings, 
  type UpdatedList
}

// cadastros: pessoas, documentos, medicacoes e condicoes medicas
export {
  DialogComponent,
  ConfirmDialogComponent,
  DialogConfirmProps,
  OutlinedSelectGeographicRegionComponent,
  OutlinedSelectHealthConditionsCatalogComponent,
  OutlinedSelectIdentityDocumentIssuerComponent,
  OutlinedSelectMedicationComponent,
  HealthConditionCatalogComponent,
  IHealthConditionCatalogComponentProps,
  HealthConditionCatalogsComponent,
  HealthConditionCatalogsComponentProps,
  IdentityDocumentComponent,
  IIdentityDocumentComponentProps,
  IdentityDocumentsComponent,
  IdentityDocumentsComponentProps,
  LegalPersonDataAddressesComponent,
  LegalPersonDataAddressesComponentProps,
  CompanyDataComponent,
  CompanyDataComponentProps,
  LegalPersonDataDocumentsComponent,
  LegalPersonDataDocumentsComponentProps,
  LegalPersonDataComponent,
  LegalPersonDataComponentProps,
  OptionalLegalPersonDataType,
  LegalPersonDataModalButtonComponent,
  LegalPersonDataModalComponent,
  LegalPersonDataModalComponentProps,
  OptionalPersonDataType,
  PersonDataComponent,
  PersonDataComponentProps,
  PersonDataHealthComponent,
  PersonDataHealthComponentProps,
  PersonDataHealthConditionsComponent,
  PersonDataHealthConditionsComponentProps,
  PersonDataMedicationsComponent,
  PersonDataMedicationsComponentProps,
  IMedicationComponentProps,
  MedicationComponent,
  MedicationsComponent,
  MedicationsComponentProps,
  getGeographicRegionPath,
  SelectGeographicRegionComponent,
  selectGeographicRegionComponentRenderOption,
  SelectGeographicRegionProps,
  selectHealthConditionCatalogRenderOption,
  SelectHealthConditionCatalogsComponent,
  SelectIdentityDocumentIssuerComponent,
  selectIdentityDocumentIssuerRenderOption,
  SelectLegalPersonComponent,
  SelectLegalPersonComponentItem,
  selectLegalPersonComponentRenderOption,
  SelectMedicationComponent,
  MultiSelectWithSearch,
  clearHealthConditionCatalogsPersistor,
  HealthConditionCatalogsFilter,
  HealthConditionCatalogsOptions,
  HealthConditionCatalogsRootState,
  healthConditionCatalogsSetOptions,
  healthConditionCatalogsSlice,
  healthConditionCatalogsSliceName,
  healthConditionCatalogsStateLoadFromApi,
  IHealthConditionCatalogsState,
  clearIdentityDocumentsPersistor,
  IdentityDocumentsFilter,
  IdentityDocumentsOptions,
  IdentityDocumentsRootState,
  identityDocumentsSetOptions,
  identityDocumentsSlice,
  identityDocumentsSliceName,
  identityDocumentsStateLoadFromApi,
  IIdentityDocumentsState,
  clearMedicationsPersistor,
  MedicationsFilter,
  MedicationsOptions,
  MedicationsRootState,
  medicationsSetOptions,
  medicationsSlice,
  medicationsSliceName,
  medicationsStateLoadFromApi,
  IMedicationsState,
  SelectIdentityDocumentComponentProps,
  hubUpdatesSlice,
  hubUpdateValue,
  type HubUpdateValueAction,
}

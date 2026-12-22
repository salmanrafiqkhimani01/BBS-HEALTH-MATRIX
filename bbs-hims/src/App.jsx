import { useEffect, useMemo, useState } from 'react'
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Sidebar from './Components/Sidebar/Sidebar'
import Footer from './Components/Footer/Footer'
import ErDoctorManagement from './Components/ErDoctorManagement/ErDoctorManagement'
import ReportingDoctor from './Components/ReportingDoctor/ReportingDoctor'
import ConsultantEntry from './Components/ConsultantEntry/ConsultantEntry'
import HeadServices from './Components/HeadServices/HeadServices'
import ServicesManagement from './Components/ServicesManagement/ServicesManagement'
import ServiceCharges from './Components/ServiceCharges/ServiceCharges'
import MainWard from './Components/MainWard/MainWard'
import SubWard from './Components/SubWard/SubWard'
import BedEntry from './Components/BedEntry/BedEntry'
import ServicesRights from './Components/ServicesRights/ServicesRights'
import DepartmentRights from './Components/DepartmentRights/DepartmentRights'
import UserManagement from './Components/UserManagement/UserManagement'
import MenusRight from './Components/MenusRight/MenusRight'
import SecurityType from './Components/SecurityType/SecurityType'
import Catastro from './Components/Catastro/Catastro'
import Complain from './Components/Complain/Complain'
import Disease from './Components/Disease/Disease'
import OpdDepartment from './Components/OpdDepartment/OpdDepartment'
import ItemSetup from './Components/ItemSetup/ItemSetup'
import PanelSetup from './Components/PanelSetup/PanelSetup'
import CitySetup from './Components/CitySetup/CitySetup'
import DistrictSetup from './Components/DistrictSetup/DistrictSetup'
import AreaSetup from './Components/AreaSetup/AreaSetup'
import TestParameter from './Components/TestParameter/TestParameter'
import GroupTest from './Components/GroupTest/GroupTest'
import GroupReport from './Components/GroupReport/GroupReport'
import LabDepartment from './Components/LabDepartment/LabDepartment'
import AuthorizedPerson from './Components/AuthorizedPerson/AuthorizedPerson'
import EmrRegistration from './Components/EmrRegistration/EmrRegistration'
import ErVitals from './Components/ErVitals/ErVitals'
import ErAdmRegistration from './Components/ErAdmRegistration/ErAdmRegistration'
import DeathCertificate from './Components/DeathCertificate/DeathCertificate'
import BirthCertificate from './Components/BirthCertificate/BirthCertificate'
import PatientPortal from './Components/PatientPortal/PatientPortal'
import EmrPatientWise from './Components/EmrPatientWise/EmrPatientWise'
import DoctorAssesment from './Components/DoctorAssesment/DoctorAssesment'
import ErSearch from './Components/ErSearch/ErSearch'
import ErOptions from './Components/ErOptions/ErOptions'
import ErRegistrationReport from './Components/ErRegistrationReport/ErRegistrationReport'
import DeathReport from './Components/DeathReport/DeathReport'
import EmrRegistrationOpd from './Components/EmrRegistrationOpd/EmrRegistrationOpd'
import OpdRegistration from './Components/OpdRegistration/OpdRegistration'
import OpdAppointmentWise from './Components/OpdAppointmentWise/OpdAppointmentWise'
import OpdAppointment from './Components/OpdAppointment/OpdAppointment'
import NursingCounter from './Components/NursingCounter/NursingCounter'
import OpdConsultantPatients from './Components/OpdConsultantPatients/OpdConsultantPatients'
import OpdConsultation from './Components/OpdConsultation/OpdConsultation'
import ConsultantEmr from './Components/ConsultantEmr/ConsultantEmr'
import CashReceiving from './Components/CashReceiving/CashReceiving'
import Physiotherapy from './Components/Physiotherapy/Physiotherapy'
import PhysioReport from './Components/PhysioReport/PhysioReport'
import PhysioReportPrint from './Components/PhysioReportPrint/PhysioReportPrint'
import OpdReport from './Components/OpdReport/OpdReport'
import OpdCashCollection from './Components/OpdCashCollection/OpdCashCollection'
import OpdCorporate from './Components/OpdCorporate/OpdCorporate'
import UserHandover from './Components/UserHandover/UserHandover'
import OpdPatientMonthly from './Components/OpdPatientMonthly/OpdPatientMonthly'
import OpdCorporateReport from './Components/OpdCorporateReport/OpdCorporateReport'
import OpdWardReport from './Components/OpdWardReport/OpdWardReport'
import UserCashReport from './Components/UserCashReport/UserCashReport'
import ShiftWiseReport from './Components/ShiftWiseReport/ShiftWiseReport'
import DepartmentWorking from './Components/DepartmentWorking/DepartmentWorking'
import IpdReport from './Components/IpdReport/IpdReport'
import IpdAdvancedDetail from './Components/IpdAdvancedDetail/IpdAdvancedDetail'
import IpdAdmissionDischarge from './Components/IpdAdmissionDischarge/IpdAdmissionDischarge'
import BillingReconciliation from './Components/BillingReconciliation/BillingReconciliation'
import DeskInformation from './Components/DeskInformation/DeskInformation'
import NewFollowupConsultant from './Components/NewFollowupConsultant/NewFollowupConsultant'
import PanelBilling from './Components/PanelBilling/PanelBilling'
import ServiceWiseReport from './Components/ServiceWiseReport/ServiceWiseReport'
import RefundReport from './Components/RefundReport/RefundReport'
import ConsultantShareReport from './Components/ConsultantShareReport/ConsultantShareReport'
import FollowupReport from './Components/FollowupReport/FollowupReport'
import RateList from './Components/RateList/RateList'
import ReportTemplate from './Components/ReportTemplate/ReportTemplate'
import RadiologyPending from './Components/RadiologyPending/RadiologyPending'
import RadiologyReporting from './Components/RadiologyReporting/RadiologyReporting'
import RadiologyAppointment from './Components/RadiologyAppointment/RadiologyAppointment'
import RadiologyReports from './Components/RadiologyReports/RadiologyReports'
import RadiologySummary from './Components/RadiologySummary/RadiologySummary'
import RadiologyDateWise from './Components/RadiologyDateWise/RadiologyDateWise'
import TokenManagement from './Components/TokenManagement/TokenManagement'
import DoctorCounterConsole from './Components/DoctorCounterConsole/DoctorCounterConsole'
import QueueManagement from './Components/QueueManagement/QueueManagement'
import PublicDisplay from './Components/PublicDisplay/PublicDisplay'
import TokenConfiguration from './Components/TokenConfiguration/TokenConfiguration'
import TokenReports from './Components/TokenReports/TokenReports'
import SocialHistory from './Components/SocialHistory/SocialHistory'
import HomeVisit from './Components/HomeVisit/HomeVisit'
import ClinicalRemarks from './Components/ClinicalRemarks/ClinicalRemarks'
import Screening from './Components/Screening/Screening'
import CounsellingSession from './Components/CounsellingSession/CounsellingSession'
import GadAssessment from './Components/GadAssessment/GadAssessment'
import OcdAssessment from './Components/OcdAssessment/OcdAssessment'
import MdeAssessment from './Components/MdeAssessment/MdeAssessment'
import SuicidalityAssessment from './Components/SuicidalityAssessment/SuicidalityAssessment'
import PdAssessment from './Components/PdAssessment/PdAssessment'
import BipolarAssessment from './Components/BipolarAssessment/BipolarAssessment'
import PtdAssessment from './Components/PtdAssessment/PtdAssessment'
import WardManagement from './Components/WardManagement/WardManagement'
import GynaeObstetrics from './Components/GynaeObstetrics/GynaeObstetrics'
import AdmissionRequest from './Components/AdmissionRequest/AdmissionRequest'
import MedicationEmr from './Components/MedicationEmr/MedicationEmr'
import NursingNotes from './Components/NursingNotes/NursingNotes'
import PendingDischarges from './Components/PendingDischarges/PendingDischarges'
import FinalDischarges from './Components/FinalDischarges/FinalDischarges'
import BillReopen from './Components/BillReopen/BillReopen'
import RoomAdjustment from './Components/RoomAdjustment/RoomAdjustment'
import AnesthesiaRecord from './Components/AnesthesiaRecord/AnesthesiaRecord'
import SurgicalNotes from './Components/SurgicalNotes/SurgicalNotes'
import ProcedureOtRequests from './Components/ProcedureOtRequests/ProcedureOtRequests'
import AlertsNotifications from './Components/AlertsNotifications/AlertsNotifications'
import DietaryKitchen from './Components/DietaryKitchen/DietaryKitchen'
import InfectionControl from './Components/InfectionControl/InfectionControl'
import WardInventory from './Components/WardInventory/WardInventory'
import IpdDiscount from './Components/IpdDiscount/IpdDiscount'
import ThalassemiaDashboard from './Components/ThalassemiaDashboard/ThalassemiaDashboard'
import ThalassemiaSetup from './Components/ThalassemiaSetup/ThalassemiaSetup'
import DialysisPatientSummary from './Components/DialysisPatientSummary/DialysisPatientSummary'
import DialysisReception from './Components/DialysisReception/DialysisReception'
import DialysisBedMachine from './Components/DialysisBedMachine/DialysisBedMachine'
import DialysisDoctorAssignment from './Components/DialysisDoctorAssignment/DialysisDoctorAssignment'
import DialysisNursingAssignment from './Components/DialysisNursingAssignment/DialysisNursingAssignment'
import DialysisTreatment from './Components/DialysisTreatment/DialysisTreatment'
import DialysisRegistration from './Components/DialysisRegistration/DialysisRegistration'
import DialysisSchedulingBoard from './Components/DialysisSchedulingBoard/DialysisSchedulingBoard'
import DayByDayDialysisSchedule from './Components/DayByDayDialysisSchedule/DayByDayDialysisSchedule'
import DialysisScheduleReport from './Components/DialysisScheduleReport/DialysisScheduleReport'
import RiderSetup from './Components/RiderSetup/RiderSetup'
import LabParameterMaster from './Components/LabParameterMaster/LabParameterMaster'
import AnalyzerInterfaceSetup from './Components/AnalyzerInterfaceSetup/AnalyzerInterfaceSetup'
import AnalyzerTestMapping from './Components/AnalyzerTestMapping/AnalyzerTestMapping'
import OutsideReferralSetup from './Components/OutsideReferralSetup/OutsideReferralSetup'
import PhlebotomyStation from './Components/PhlebotomyStation/PhlebotomyStation'
import SampleArea from './Components/SampleArea/SampleArea'
import SampleSending from './Components/SampleSending/SampleSending'
import RiderHandover from './Components/RiderHandover/RiderHandover'
import OutsideSampleSending from './Components/OutsideSampleSending/OutsideSampleSending'
import DepartmentReceiving from './Components/DepartmentReceiving/DepartmentReceiving'
import SampleTracking from './Components/SampleTracking/SampleTracking'
import MachineResultInbox from './Components/MachineResultInbox/MachineResultInbox'
import MachineResultReview from './Components/MachineResultReview/MachineResultReview'
import ControlCalibration from './Components/ControlCalibration/ControlCalibration'
import ResultInformationFromMachine from './Components/ResultInformationFromMachine/ResultInformationFromMachine'
import HistoCytoPathPending from './Components/HistoCytoPathPending/HistoCytoPathPending'
import HistoCytoReportPrinting from './Components/HistoCytoReportPrinting/HistoCytoReportPrinting'
import HistoCytoBarcodePrinting from './Components/HistoCytoBarcodePrinting/HistoCytoBarcodePrinting'
import TechnologistScreen from './Components/TechnologistScreen/TechnologistScreen'
import PathologistScreen from './Components/PathologistScreen/PathologistScreen'
import ResultWorklist from './Components/ResultWorklist/ResultWorklist'
import MolecularResult from './Components/MolecularResult/MolecularResult'
import FluidResult from './Components/FluidResult/FluidResult'
import HbElectrophoresis from './Components/HbElectrophoresis/HbElectrophoresis'
import MicrobiologyResultEntry from './Components/MicrobiologyResultEntry/MicrobiologyResultEntry'
import AntibioticSetup from './Components/AntibioticSetup/AntibioticSetup'
import OrganismSetup from './Components/OrganismSetup/OrganismSetup'
import MicrobiologyReport from './Components/MicrobiologyReport/MicrobiologyReport'
import LmsPatientPortal from './Components/LmsPatientPortal/LmsPatientPortal'
import UpperGiEndoscopy from './Components/UpperGiEndoscopy/UpperGiEndoscopy'
import Colonoscopy from './Components/Colonoscopy/Colonoscopy'
import EndoscopyReport from './Components/EndoscopyReport/EndoscopyReport'
import Login from './Components/Login/Login'
import WardRights from './Components/WardRights/WardRights'
import PanelRights from './Components/PanelRights/PanelRights'
import EMRDashboard from './Components/EMRDashboard/EMRDashboard'
import ADMDashboard from './Components/ADMDashboard/ADMDashboard'
import OPDDashboard from './Components/OPDDashboard/OPDDashboard'
import BMSIDashboard from './Components/BMSIDashboard/BMSIDashboard'
import PhysioDashboard from './Components/PhysioDashboard/PhysioDashboard'
import WorkshopDashboard from './Components/WorkshopDashboard/WorkshopDashboard'
import IPDDashboard from './Components/IPDDashboard/IPDDashboard'
import DialysisDashboard from './Components/DialysisDashboard/DialysisDashboard'
import ProvinceSetup from './Components/ProvinceSetup/ProvinceSetup'
import NotFound from './Components/NotFound/NotFound'
import ComingSoon from './Components/ComingSoon/ComingSoon'
import { MENU, API } from './Components/Sidebar/SidebarData'
import SessionExpired from './Components/SessionExpired/SessionExpired'
import { STORAGE } from './Components/SessionExpired/SessionExpiredData'
import './App.css'

/* ---------- Page rights (outside the component, they do not use state) ---------- */

/* Can this user see one menu entry? (menuId / module / always come from SidebarData) */
const canSee = (entry, access) => {
  if (access.isAdmin) return true
  if (entry.menuId) return access.ids.has(entry.menuId)
  if (entry.module) return access.modules.has(entry.module)
  return entry.always === true
}

/* The sidebar menu with only the entries this user may see */
const filterMenu = (access) =>
  MENU.map((item) => {
    if (!item.children) return canSee(item, access) ? item : null
    const children = item.children
      .map((child) => {
        if (!child.links) return canSee(child, access) ? child : null
        const links = child.links.filter((link) => canSee(link, access))
        return links.length ? { ...child, links } : null
      })
      .filter(Boolean)
    return children.length ? { ...item, children } : null
  }).filter(Boolean)

/* Every menu entry that has a page address */
const MENU_PAGES = MENU.flatMap((item) => [item, ...(item.children || []).flatMap((child) => [child, ...(child.links || [])])]).filter(
  (entry) => entry.path,
)

/* A typed address opens only when the user may see it in the menu (addresses not in the menu stay open) */
const canOpen = (pathname, access) => {
  const entries = MENU_PAGES.filter((entry) => entry.path === pathname)
  return entries.length === 0 || entries.some((entry) => canSee(entry, access))
}


/* Every sidebar address once (some pages are in the menu twice); the ones without a built page show Coming Soon */
const SOON_PATHS = [...new Set(MENU_PAGES.map((entry) => entry.path))]

const App = () => {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const isLogin = pathname === '/login'
  /* null = loading, 'failed' = could not load, otherwise { isAdmin, ids, modules, user } */
  const [access, setAccess] = useState(null)

  /* After login: load this user's pages once (not logged in = back to the Login page) */
  useEffect(() => {
    if (isLogin) return
    let alive = true
    setAccess(null)
    fetch(API.menus)
      .then(async (res) => {
        if (!alive) return
                if (res.status === 401) {
          /* The session ended while logged in: the Session Expired popup shows first, its OK opens Login */
          let expired = false
          try {
            expired = sessionStorage.getItem(STORAGE.flag) === '1'
          } catch {
            expired = false
          }
          if (expired) return
          return navigate('/login', { replace: true })
        }
        /* No API answer (backend not reachable, e.g. the live site without a server): nobody is logged in, open Login */
        const isJson = (res.headers.get('content-type') || '').includes('application/json')
        if (!isJson) return navigate('/login', { replace: true })
        const data = await res.json()
        if (!alive) return
        if (!res.ok || !data.ok) return setAccess('failed')
        setAccess({
          isAdmin: data.isAdmin,
          ids: new Set(data.menus.map((m) => m.id)),
          modules: new Set(data.menus.map((m) => m.module)),
          user: data.user,
        })
      })
      /* Network error (API server off): the session cannot be checked, so open Login */
      .catch(() => alive && navigate('/login', { replace: true }))
    return () => {
      alive = false
    }
  }, [isLogin, navigate])

  const ready = Boolean(access) && access !== 'failed'
  const menu = useMemo(() => (access && access !== 'failed' ? filterMenu(access) : []), [access])
  const menuStatus = access === null ? 'loading' : access === 'failed' ? 'failed' : 'ready'

  /* The login page is full screen: no sidebar, no footer */
  if (isLogin) return <Login />

  return (
  <div className="app">
        <Sidebar menu={menu} status={menuStatus} user={ready ? access.user : null} />
    <div className="content">
      <main className="main">
        {/* Pages show only after the rights are loaded; a page the user may not open goes back to Main */}
        {ready && !canOpen(pathname, access) && <Navigate to="/" replace />}
        {ready && canOpen(pathname, access) && (
        <Routes>
          <Route path="/admin/er-doctor-management" element={<ErDoctorManagement />} />
          <Route path="/admin/reporting-doctor" element={<ReportingDoctor />} />
          <Route path="/admin/consultant-doctor-setup" element={<ConsultantEntry />} />
          <Route path="/admin/head-services" element={<HeadServices />} />
          <Route path="/master-setups/services-management" element={<ServicesManagement />} />
          <Route path="/master-setups/service-charges" element={<ServiceCharges />} />
          <Route path="/master-setups/main-ward" element={<MainWard />} />
           <Route path="/master-setups/sub-ward" element={<SubWard />} />  
            <Route path="/master-setups/ward-bed-entry" element={<BedEntry />} />
                       <Route path="/master-setups/services-rights" element={<ServicesRights />} />
                       <Route path="/master-setups/department-rights" element={<DepartmentRights />} />
                       <Route path="/master-setups/user-management" element={<UserManagement />} />
                       <Route path="/master-setups/menus-right" element={<MenusRight />} />
                       <Route path="/master-setups/security-type" element={<SecurityType />} />
                        <Route path="/master-setups/catastrophe-management" element={<Catastro />} />
                        <Route path="/master-setups/complaint-management" element={<Complain />} />
                        <Route path="/master-setups/disease-management" element={<Disease />} />
                        <Route path="/master-setups/opd-department-management" element={<OpdDepartment />} />
                        <Route path="/master-setups/items-management" element={<ItemSetup />} />
                        <Route path="/master-setups/panel-management" element={<PanelSetup />} />
                        <Route path="/master-setups/city-setup" element={<CitySetup />} />
                        <Route path="/master-setups/district-setup" element={<DistrictSetup />} />
                        <Route path="/master-setups/area-setup" element={<AreaSetup />} />
                        <Route path="/master-setups/test-parameter-setup" element={<TestParameter />} />
                        <Route path="/master-setups/group-test-setup" element={<GroupTest />} />
                        <Route path="/master-setups/group-report-designer" element={<GroupReport />} />
                        <Route path="/master-setups/lab-department" element={<LabDepartment />} />
                        <Route path="/master-setups/authorized-person-setup" element={<AuthorizedPerson />} />
                        <Route path="/ehims/emr-registration-er" element={<EmrRegistration />} />
                        <Route path="/ehims/er-vitals" element={<ErVitals />} />
                        <Route path="/ehims/er-adm-registration" element={<ErAdmRegistration />} />
                        <Route path="/ehims/death-certificate" element={<DeathCertificate />} />
                        <Route path="/ehims/birth-certificate" element={<BirthCertificate />} />
                        <Route path="/ehims/patient-portal" element={<PatientPortal />} />
                        <Route path="/ehims/emr-patient-wise" element={<EmrPatientWise />} />
                        <Route path="/ehims/doctor-assesment" element={<DoctorAssesment />} />
                        <Route path="/ehims/er-search" element={<ErSearch />} />
                        <Route path="/ehims/er-options" element={<ErOptions />} />
                        <Route path="/ehims/er-registration-reports" element={<ErRegistrationReport />} />
                        <Route path="/ehims/death-reports" element={<DeathReport />} />
                        <Route path="/ehims/emr-registration-opd" element={<EmrRegistrationOpd />} />
                        <Route path="/ehims/opd-registration" element={<OpdRegistration />} />
                        <Route path="/ehims/opd-appointment-wise" element={<OpdAppointmentWise />} />
                        <Route path="/ehims/opd-appointment" element={<OpdAppointment />} />
                        <Route path="/ehims/nursing-counter" element={<NursingCounter />} />
                        <Route path="/ehims/opd-consultant-patients" element={<OpdConsultantPatients />} />
                        <Route path="/ehims/opd-emr-consultant" element={<OpdConsultation />} />
                        <Route path="/ehims/consultant-emr" element={<ConsultantEmr />} />
                        <Route path="/ehims/cash-receving" element={<CashReceiving />} />
                        <Route path="/ehims/physiotherapy" element={<Physiotherapy />} />
                        <Route path="/ehims/physiotherapy-report-printing" element={<PhysioReport />} />
                        <Route path="/ehims/physio-report-print" element={<PhysioReportPrint />} />
                        <Route path="/ehims/opd-report" element={<OpdReport />} />
                        <Route path="/ehims/opd-cash-collection" element={<OpdCashCollection />} />
                        <Route path="/ehims/opd-corporate" element={<OpdCorporate />} />
                        <Route path="/ehims/user-handover" element={<UserHandover />} />
                        <Route path="/ehims/opd-patient-monthly-report" element={<OpdPatientMonthly />} />  
                        <Route path="/ehims/opd-corporate-report" element={<OpdCorporateReport />} />
                        <Route path="/ehims/opd-ward-report" element={<OpdWardReport />} />
                        <Route path="/ehims/user-cash-report" element={<UserCashReport />} />
                        <Route path="/ehims/shift-wise-report" element={<ShiftWiseReport />} />
                        <Route path="/ehims/department-working" element={<DepartmentWorking />} />
                        <Route path="/ehims/ipd-report" element={<IpdReport />} />
                        <Route path="/ehims/ipd-advanced-detail" element={<IpdAdvancedDetail />} />
                        <Route path="/ehims/ipd-admission-discharge" element={<IpdAdmissionDischarge />} />
                        <Route path="/ehims/billing-reconciliation" element={<BillingReconciliation />} />
                        <Route path="/ehims/desk-information" element={<DeskInformation />} />
                        <Route path="/ehims/new-followup-consultant" element={<NewFollowupConsultant />} />|
                        <Route path="/ehims/panel-billing" element={<PanelBilling />} />
                        <Route path="/ehims/service-wise-report" element={<ServiceWiseReport />} />
                        <Route path="/ehims/refund-report" element={<RefundReport />} />
                        <Route path="/ehims/consultant-share-report" element={<ConsultantShareReport />} />
                        <Route path="/ehims/followup-report" element={<FollowupReport />} />
                        <Route path="/ehims/rate-list" element={<RateList />} />
                        <Route path="/ehims/report-templates" element={<ReportTemplate />} />
                        <Route path="/ehims/radiology-pending" element={<RadiologyPending />} />
                        <Route path="/ehims/radiology-reporting" element={<RadiologyReports />} />
                        <Route path="/ehims/radiology-appointment" element={<RadiologyAppointment />} />
                        <Route path="/ehims/radiology-report-entry" element={<RadiologyReporting />} />
                        <Route path="/ehims/radiology-summary" element={<RadiologySummary />} />
                        <Route path="/ehims/radiology-datewise" element={<RadiologyDateWise />} />
                        <Route path="/ehims/token-management" element={<TokenManagement />} />
                        <Route path="/ehims/queue-management" element={<QueueManagement />} />
                        <Route path="/ehims/public-display" element={<PublicDisplay />} />
                        <Route path="/ehims/doctor-counter-console" element={<DoctorCounterConsole />} />
                        <Route path="/ehims/token-configuration" element={<TokenConfiguration />} />
                        <Route path="/ehims/token-reports" element={<TokenReports />} />
                        <Route path="/psychiatrist/social-history" element={<SocialHistory />} />
                         <Route path="/psychiatrist/home-visit" element={<HomeVisit />} />            
                        <Route path="/psychiatrist/clinical-remarks" element={<ClinicalRemarks />} />    
                        <Route path="/psychiatrist/screening" element={<Screening />} />   
                        <Route path="/psychiatrist/csc-assessment" element={<CounsellingSession />} />    
                        <Route path="/psychiatrist/gad-assessment" element={<GadAssessment />} /> 
                        <Route path="/psychiatrist/ocd-assessment" element={<OcdAssessment />} />
                        <Route path="/psychiatrist/mde-assessment" element={<MdeAssessment />} />
                        <Route path="/psychiatrist/suicidality-assessment" element={<SuicidalityAssessment />} />
                        <Route path="/psychiatrist/pd-assessment" element={<PdAssessment />} />
                        <Route path="/psychiatrist/bipolar-assessment" element={<BipolarAssessment />} />
                        <Route path="/psychiatrist/ptd-assessment" element={<PtdAssessment />} />
                        <Route path="/wards/ward-management" element={<WardManagement />} />
                        <Route path="/wards/gynae-obstetrics" element={<GynaeObstetrics />} />
                        <Route path="/wards/emr-patient-wise" element={<EmrPatientWise />} />
                        <Route path="/wards/admission-request" element={<AdmissionRequest />} />
                        <Route path="/wards/medication-emr" element={<MedicationEmr />} />
                        <Route path="/wards/nursing-notes" element={<NursingNotes />} />
                        <Route path="/wards/pending-discharges" element={<PendingDischarges />} />
                        <Route path="/wards/final-discharges" element={<FinalDischarges />} />
                        <Route path="/wards/bill-reopen" element={<BillReopen />} />
                        <Route path="/wards/room-adjustment" element={<RoomAdjustment />} />
                        <Route path="/wards/anesthesia-record" element={<AnesthesiaRecord />} />
                        <Route path="/wards/surgical-notes" element={<SurgicalNotes />} />
                        <Route path="/wards/procedure-ot-requests" element={<ProcedureOtRequests />} />
                        <Route path="/wards/alerts-notifications" element={<AlertsNotifications />} />
                        <Route path="/wards/dietary-kitchen" element={<DietaryKitchen />} />
                        <Route path="/wards/infection-control" element={<InfectionControl />} />
                        <Route path="/wards/ward-inventory" element={<WardInventory />} />
                        <Route path="/wards/ipd-discount" element={<IpdDiscount />} />
                        <Route path="/wards/thalassemia-dashboard" element={<ThalassemiaDashboard />} />
                        <Route path="/wards/thalassemia-setup" element={<ThalassemiaSetup />} />
                        <Route path="/wards/dialysis-patient-summary" element={<DialysisPatientSummary />} />
                        <Route path="/wards/dialysis-reception" element={<DialysisReception />} />  
                        <Route path="/wards/dialysis-bed-machine" element={<DialysisBedMachine />} />
                        <Route path="/wards/dialysis-doctor-assignment" element={<DialysisDoctorAssignment />} />
                        <Route path="/wards/dialysis-nursing-assignment" element={<DialysisNursingAssignment />} />
                        <Route path="/wards/dialysis-treatment" element={<DialysisTreatment />} />
                        <Route path="/wards/dialysis-registration" element={<DialysisRegistration />} />
                        <Route path="/wards/dialysis-scheduling-board" element={<DialysisSchedulingBoard />} />
                        <Route path="/wards/day-by-day-dialysis-schedule" element={<DayByDayDialysisSchedule />} />
                        <Route path="/wards/dialysis-schedule-report" element={<DialysisScheduleReport />} />
                        <Route path="/lms/rider-setup" element={<RiderSetup />} />  
                        <Route path="/lms/lab-parameter-master" element={<LabParameterMaster />} />
                        <Route path="/lms/analyzer-interface-setup" element={<AnalyzerInterfaceSetup />} />
                        <Route path="/lms/analyzer-test-mapping" element={<AnalyzerTestMapping />} />
                        <Route path="/lms/outside-referral-setup" element={<OutsideReferralSetup />} />
                        <Route path="/lms/phlebotomy-station" element={<PhlebotomyStation />} />
                        <Route path="/lms/sample-area" element={<SampleArea />} />
                        <Route path="/lms/sample-sending" element={<SampleSending />} />
                        <Route path="/lms/rider-handover" element={<RiderHandover />} />
                        <Route path="/lms/outside-sample-sending" element={<OutsideSampleSending />} />
                        <Route path="/lms/department-receiving" element={<DepartmentReceiving />} />
                        <Route path="/lms/sample-tracking" element={<SampleTracking />} />
                        <Route path="/lms/machine-result-inbox" element={<MachineResultInbox />} />
                        <Route path="/lms/machine-result-review" element={<MachineResultReview />} />
                        <Route path="/lms/control-calibration" element={<ControlCalibration />} />
                        <Route path="/lms/result-information-from-machine" element={<ResultInformationFromMachine />} />
                        <Route path="/lms/histo-cyto-path-pending" element={<HistoCytoPathPending />} />
                        <Route path="/lms/histo-cyto-report-printing" element={<HistoCytoReportPrinting />} />
                        <Route path="/lms/histo-cyto-barcode-printing" element={<HistoCytoBarcodePrinting />} />
                        <Route path="/lms/technologist-screen" element={<TechnologistScreen />} />
                        <Route path="/lms/pathologist-screen" element={<PathologistScreen />} />
                        <Route path="/lms/result-worklist" element={<ResultWorklist />} />
                        <Route path="/lms/molecular-pcr-result" element={<MolecularResult />} />
                        <Route path="/lms/fluid-examination-result" element={<FluidResult />} />
                        <Route path="/lms/hb-electrophoresis-result" element={<HbElectrophoresis />} />
                        <Route path="/lms/microbiology-result-entry" element={<MicrobiologyResultEntry />} />
                        <Route path="/lms/antibiotic-setup" element={<AntibioticSetup />} />
                        <Route path="/lms/organism-setup" element={<OrganismSetup />} />
                        <Route path="/lms/microbiology-report" element={<MicrobiologyReport />} />
                        <Route path="/lms/patient-portal" element={<LmsPatientPortal />} />
                        <Route path="/lms/endoscopy" element={<UpperGiEndoscopy />} />
                        <Route path="/lms/colonoscopy" element={<Colonoscopy />} />
                        <Route path="/lms/endoscopy-report" element={<EndoscopyReport />} />
                        <Route path="/master-setups/wards-rights" element={<WardRights />} />
                        <Route path="/master-setups/panels-rights" element={<PanelRights />} />
                        <Route path="/dashboard/emr" element={<EMRDashboard />} />
                        <Route path="/dashboard/adm" element={<ADMDashboard />} />
                        <Route path="/dashboard/opd" element={<OPDDashboard />} />
                        <Route path="/dashboard/bmsi" element={<BMSIDashboard />} />
                        <Route path="/dashboard/physiotherapy" element={<PhysioDashboard />} />
                        <Route path="/dashboard/workshop" element={<WorkshopDashboard />} />
                        <Route path="/dashboard/ipd" element={<IPDDashboard />} />
                        <Route path="/dashboard/dialysis" element={<DialysisDashboard />} />
                                                <Route path="/master-setups/province-setup" element={<ProvinceSetup />} />
                                                {/* Old address used after login: open Main */}
                        <Route path="/dashboard" element={<Navigate to="/" replace />} />
                                                {/* Sidebar pages that are not built yet (and Main) show Coming Soon; a built page above always wins */}
                        {SOON_PATHS.map((path) => (
                          <Route key={path} path={path} element={<ComingSoon />} />
                        ))}
                        {/* Any other address (typed by the user) shows the 404 page */}
                        <Route path="*" element={<NotFound />} />
                        
        </Routes>
        
        )}
        <SessionExpired />
      </main>
      <Footer />
    </div>
    </div>
  )
}

export default App
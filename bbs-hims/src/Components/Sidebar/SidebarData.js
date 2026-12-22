const BRAND = { alt: 'BBS Health Matrix' }

const MENU_TITLE = 'MENU'

/* Shown while the user's menus load, and when the user has no pages */
const MENU_STATE = {
  loading: 'Loading your menus...',
  empty: 'No pages are assigned to you yet. Please contact the HIMS administrator.',
  failed: 'Menus could not be loaded. Please refresh the page.',
}

/* Backend: the logged-in user's menus (from HIMS_MENUS + HIMS_UserRights), and logout */
const API = {
  menus: '/api/auth/menus',
  logout: '/api/auth/logout',
}

/* Where the login page saves the logged-in user (cleared on logout) */
const USER_KEY = 'hims_user'

const USER = { label: 'USER', name: 'HIMS', initial: 'H' }

const BUTTONS = {
  profile: 'Profile',
  logout: 'Logout',
  close: 'Close menu',
  open: 'Open menu',
}

const ICONS = {
  chevDown: 'M6 9l6 6 6-6',
  chevUp: 'M6 15l6-6 6 6',
  chevRight: 'M9 6l6 6-6 6',
  profile: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  logout: ['M15 4h4v16h-4', 'M10 8l-4 4 4 4', 'M6 12h11'],
}

/* menuId = MenuID in HIMS_MENUS: the page shows only when the user has it on Menus Right.
   module = Module in HIMS_MENUS: shows when the user has any page of that module.
   always = shows for every logged-in user. Admin users see everything. */
const MENU = [
  { label: 'Main', path: '/', always: true, chev: false, icon: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' },
    {
    label: 'Dashboard',
    icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    children: [
      { label: 'E.R Dashboard', path: '/dashboard/emr', menuId: 0 },
      { label: 'A.D.M Dashboard', path: '/dashboard/adm', menuId: 0 },
      { label: 'O.P.D Dashboard', path: '/dashboard/opd', menuId: 33 },
      { label: 'B.M.S.I Dashboard', path: '/dashboard/bmsi', menuId: 0 },
      { label: 'Physiotherapy Dashboard', path: '/dashboard/physiotherapy', menuId: 0 },
      { label: 'WorkShop Dashboard', path: '/dashboard/workshop', menuId: 0 },
      { label: 'I.P.D Dashboard', path: '/dashboard/ipd', menuId: 0 },
      { label: 'Dialysis Dashboard', path: '/dashboard/dialysis', menuId: 0 },
    ],
  },
  {
    label: 'Master Setups',
    icon: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
    children: [
      {
        label: 'Doctors',
        links: [
          { label: 'E.R Doctor Management', path: '/admin/er-doctor-management', menuId: 25 },
          { label: 'Reporting Doctor', path: '/admin/reporting-doctor', menuId: 32 },
          { label: 'Consultant/Doctor Setup', path: '/admin/consultant-doctor-setup', menuId: 7 },
        ],
      },
      {
        label: 'Services',
        links: [
          { label: 'Main Services', path: '/admin/head-services', menuId: 27 },
          { label: 'Services Management', path: '/master-setups/services-management', menuId: 23 },
          { label: 'Service Charges', path: '/master-setups/service-charges', menuId: 26 },
        ],
      },
            {
        label: 'Wards',
        links: [
          { label: 'Main Ward', path: '/master-setups/main-ward', menuId: 31 },
          { label: 'Sub Ward', path: '/master-setups/sub-ward', menuId: 71 },
          { label: 'Ward Bed Entry', path: '/master-setups/ward-bed-entry', menuId: 72 },
        ],
      },
                  {
        label: 'Security',
        links: [
          { label: 'Services Rights', path: '/master-setups/services-rights', menuId: 28 },
          { label: 'Department Rights', path: '/master-setups/department-rights', menuId: 30 },
          { label: 'User Management', path: '/master-setups/user-management', menuId: 21 },
          { label: 'Menus Right', path: '/master-setups/menus-right', menuId: 22 },
          { label: 'Security Type', path: '/master-setups/security-type', menuId: 8 },
          { label: 'Wards Rights', path: '/master-setups/wards-rights', menuId: 340 },
          { label: 'Panels Rights', path: '/master-setups/panels-rights', menuId: 352 },
        ],
      },
            {
        label: 'Management',
        links: [
          { label: 'Catastrophe Management', path: '/master-setups/catastrophe-management', menuId: 19 },
          { label: 'Complaint Management', path: '/master-setups/complaint-management', menuId: 20 },
          { label: 'Disease Management', path: '/master-setups/disease-management', menuId: 24 },
          { label: 'O.P.D Department Management', path: '/master-setups/opd-department-management', menuId: 29 },
          { label: 'Items Management', path: '/master-setups/items-management', menuId: 90 },
          { label: 'Panel Management', path: '/master-setups/panel-management', menuId: 93 },
        ],
      },
      
     {
        label: 'Region',
        links: [
                    { label: 'Province Setup', path: '/master-setups/province-setup', menuId: 0 },
          { label: 'City Setup', path: '/master-setups/city-setup', menuId: 96 },
          { label: 'District Setup', path: '/master-setups/district-setup', menuId: 97 },
          { label: 'Area Setup', path: '/master-setups/area-setup', menuId: 98 },
        ],
      },
            {
        label: 'Laboratory',
        links: [
          { label: 'Test Parameter Setup', path: '/master-setups/test-parameter-setup', menuId: 85 },
          { label: 'Group Test Setup', path: '/master-setups/group-test-setup', menuId: 86 },
          { label: 'Group Report Designer', path: '/master-setups/group-report-designer', menuId: 87 },
          { label: 'Lab Department', path: '/master-setups/lab-department', menuId: 88 },
          { label: 'Authorized Person Setup', path: '/master-setups/authorized-person-setup', menuId: 89 },
          { label: 'O.P.D Consultant Setup', path: '/master-setups/opd-consultant-setup', menuId: 91 },
        ],
      },
    ],
  },
    {
    label: 'E.H.I.M.S',
    icon: 'M6 2h9l5 5v15H6zM14 2v6h6',
    children: [
      {
        label: 'Emergency',
        links: [
          { label: 'E.M.R Registration - E.R', path: '/ehims/emr-registration-er', menuId: 13 },
          { label: 'E.R Vitals', path: '/ehims/er-vitals', menuId: 176 },
          { label: 'E.R/A.D.M Registration', path: '/ehims/er-adm-registration', menuId: 14 },
          { label: 'Death Certificate', path: '/ehims/death-certificate', menuId: 18 },
          { label: 'Birth Certificate', path: '/ehims/birth-certificate', menuId: 94 },
          { label: 'Patient Portal', path: '/ehims/patient-portal', menuId: 68 },
          { label: 'E.M.R Patient Wise', path: '/ehims/emr-patient-wise', menuId: 209 },
          { label: 'Doctor Assesment', path: '/ehims/doctor-assesment', menuId: 192 },
        ],
      },
            {
        label: 'E.R Reports',
        links: [
          { label: 'E.R Search', path: '/ehims/er-search', menuId: 15 },
          { label: 'E.R Options', path: '/ehims/er-options', menuId: 16 },
          { label: 'E.R Registration Reports', path: '/ehims/er-registration-reports', menuId: 17 },
          { label: 'Death Reports', path: '/ehims/death-reports', menuId: 318 },
        ],
      },
            {
        label: 'O.P.D',
        links: [
          { label: 'E.M.R Registration - O.P.D', path: '/ehims/emr-registration-opd', menuId: 34 },
          { label: 'O.P.D Registration', path: '/ehims/opd-registration', menuId: 36 },
          { label: 'O.P.D Appointment Wise', path: '/ehims/opd-appointment-wise', menuId: 194 },
          { label: 'O.P.D Appointment', path: '/ehims/opd-appointment', menuId: 35 },
          { label: 'Nursing Counter', path: '/ehims/nursing-counter', menuId: 38 },
          { label: 'O.P.D Consultant Patients', path: '/ehims/opd-consultant-patients', menuId: 79 },
          { label: 'O.P.D E.M.R (Consultant)', path: '/ehims/opd-emr-consultant', menuId: 80 },
          { label: 'Consultant E.M.R', path: '/ehims/consultant-emr', menuId: 92 },
          { label: 'Nursing Traige', path: '/ehims/nursing-traige' },
          { label: 'Doctor Assesment', path: '/ehims/opd-doctor-assesment' },
        ],
      },
      { label: 'O.P.D/I.P.D/E.R (Cash Receving)', path: '/ehims/cash-receving', menuId: 81 },
            {
        label: 'Physiotherapy',
        links: [
          { label: 'Physiotherapy', path: '/ehims/physiotherapy', menuId: 40 },
          { label: 'Physiotherapy Report Printing', path: '/ehims/physiotherapy-report-printing', menuId: 67 },
          { label: 'Physio Report Print', path: '/ehims/physio-report-print', menuId: 149 },
        ],
      },
            {
        label: 'O.P.D Reports',
        links: [
          { label: 'O.P.D Report', path: '/ehims/opd-report', menuId: 37 },
          { label: 'O.P.D Cash Collection', path: '/ehims/opd-cash-collection', menuId: 74 },
          { label: 'O.P.D Corporate', path: '/ehims/opd-corporate', menuId: 77 },
          { label: 'User Handover', path: '/ehims/user-handover', menuId: 95 },
          { label: 'O.P.D Patient Monthly Report', path: '/ehims/opd-patient-monthly-report', menuId: 117 },
          { label: 'O.P.D Corporate Report', path: '/ehims/opd-corporate-report', menuId: 118 },
                    { label: 'O.P.D / WARD Report', path: '/ehims/opd-ward-report', menuId: 263 },
                              { label: 'User Cash Report', path: '/ehims/user-cash-report', menuId: 266 },
          { label: 'Shift Wise Report', path: '/ehims/shift-wise-report', menuId: 274 },
          { label: 'Department Working', path: '/ehims/department-working', menuId: 338 },
        ],
      },
            {
        label: 'I.P.D Reports',
        links: [
          { label: 'I.P.D Report', path: '/ehims/ipd-report', menuId: 78 },
          { label: 'IPD Advanced Detail', path: '/ehims/ipd-advanced-detail', menuId: 102 },
          { label: 'IPD Admission/Discharge', path: '/ehims/ipd-admission-discharge', menuId: 106 },
          { label: 'Billing Reconciliation', path: '/ehims/billing-reconciliation', menuId: 320 },
          { label: 'Desk Information', path: '/ehims/desk-information', menuId: 337 },
        ],
      },
            {
        label: 'O.P.D/I.P.D Reports',
        links: [
          { label: 'New / Follow-Up Consultant', path: '/ehims/new-followup-consultant', menuId: 76 },
          { label: 'Panel Billing', path: '/ehims/panel-billing', menuId: 75 },
          { label: 'Service Wise Report', path: '/ehims/service-wise-report', menuId: 99 },
          { label: 'Refund Report', path: '/ehims/refund-report', menuId: 100 },
          { label: 'Consultant Share Report', path: '/ehims/consultant-share-report', menuId: 101 },
          { label: 'Followup Report', path: '/ehims/followup-report', menuId: 103 },
          { label: 'Discount Report', path: '/ehims/discount-report', menuId: 104 },
          { label: 'Rate List', path: '/ehims/rate-list', menuId: 105 },
        ],
      },
            {
        label: 'Virtual Care (Telemedicine)',
        links: [
          { label: 'Telemedicine & Consultant Connect', path: '/ehims/telemedicine', menuId: 243 },
        ],
      },
            {
        label: 'Radiology',
        links: [
          { label: 'Report Templates', path: '/ehims/report-templates', menuId: 9 },
          { label: 'Radiology Pending', path: '/ehims/radiology-pending', menuId: 10 },
          { label: 'Nursing Vitals & Triage', path: '/ehims/nursing-vitals-triage', menuId: 323 },
          { label: 'Radiology Appointment', path: '/ehims/radiology-appointment', menuId: 39 },
          { label: 'Doctor / Consultant Record', path: '/ehims/doctor-consultant-record', menuId: 324 },
          { label: 'Radiology Reporting', path: '/ehims/radiology-reporting', menuId: 11 },
        ],
      },
            {
        label: 'Radiology Reports',
        links: [
          { label: 'Soonologist Summary', path: '/ehims/radiology-summary', menuId: 107 },
          { label: 'Soonologist DateWise', path: '/ehims/radiology-datewise', menuId: 110 },
        ],
      },
            {
        label: 'Patient Token System',
        links: [
          { label: 'Token Management', path: '/ehims/token-management', menuId: 268 },
          { label: 'Queue Management', path: '/ehims/queue-management', menuId: 269 },
          { label: 'Doctor / Counter Console', path: '/ehims/doctor-counter-console', menuId: 270 },
          { label: 'Public Display', path: '/ehims/public-display', menuId: 271 },
          { label: 'Token Configuration', path: '/ehims/token-configuration', menuId: 272 },
          { label: 'Token Reports', path: '/ehims/token-reports', menuId: 273 },
        ],
      },
            {
        label: 'Clinical Encounter',
        links: [
          { label: 'Clinical Workspace', path: '/ehims/clinical-workspace', menuId: 322 },
        ],
      },
    ],
  },
    {
    label: 'Wards',
    icon: 'M3 18V6M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6',
    children: [
      { label: 'Ward Management', path: '/wards/ward-management', menuId: 54 },
      { label: 'Gynae Obstetrics', path: '/wards/gynae-obstetrics', menuId: 233 },
      { label: 'E.M.R Patient Wise', path: '/wards/emr-patient-wise', menuId: 234 },
            {
        label: 'I.P.D Services',
        links: [
          { label: 'Admission Request', path: '/wards/admission-request', menuId: 2 },
          { label: 'Medication E.M.R System', path: '/wards/medication-emr', menuId: 63 },
          { label: 'Nursing Notes', path: '/wards/nursing-notes', menuId: 56 },
          { label: 'Pending Discharges Patient', path: '/wards/pending-discharges', menuId: 109 },
          { label: 'Final Discharges Patient', path: '/wards/final-discharges', menuId: 108 },
          { label: 'Bill Re-Open', path: '/wards/bill-reopen', menuId: 339 },
          { label: 'Room Adjustment', path: '/wards/room-adjustment', menuId: 354 },
        ],
      },
            {
        label: 'O.T Services',
        links: [
          { label: 'Anesthesia Record', path: '/wards/anesthesia-record', menuId: 55 },
          { label: 'Surgical Notes', path: '/wards/surgical-notes', menuId: 59 },
          { label: 'Procedure O.T Requests', path: '/wards/procedure-ot-requests', menuId: 60 },
        ],
      },
            {
        label: 'Ward Services',
        links: [
          { label: 'Alerts Notifications', path: '/wards/alerts-notifications', menuId: 57 },
          { label: 'Dietary Kitchen Management', path: '/wards/dietary-kitchen', menuId: 58 },
          { label: 'Infection Control', path: '/wards/infection-control', menuId: 61 },
          { label: 'Ward Inventory Consumables', path: '/wards/ward-inventory', menuId: 62 },
        ],
      },
      { label: 'I.P.D Discount, Dr Share', path: '/wards/ipd-discount', menuId: 174 },
            {
        label: 'Thalassemia Management',
        links: [
          { label: 'Thalassemia Dashboard', path: '/wards/thalassemia-dashboard', menuId: 248 },
          { label: 'Thalassemia Setup', path: '/wards/thalassemia-setup', menuId: 249 },
          { label: 'Thalassemia Registration', path: '/wards/thalassemia-registration', menuId: 250 },
          { label: 'Family History', path: '/wards/thalassemia-family-history', menuId: 251 },
          { label: 'Family Tree / Pedigree', path: '/wards/thalassemia-pedigree', menuId: 252 },
          { label: 'Reception / Visit', path: '/wards/thalassemia-reception', menuId: 253 },
          { label: 'Nursing Vitals', path: '/wards/thalassemia-nursing-vitals', menuId: 254 },
          { label: 'Consultant Working', path: '/wards/thalassemia-consultant', menuId: 255 },
          { label: 'Laboratory Requisition', path: '/wards/thalassemia-lab-requisition', menuId: 256 },
          { label: 'Blood Bank Requisition', path: '/wards/thalassemia-blood-requisition', menuId: 257 },
          { label: 'Medicine / Prescription', path: '/wards/thalassemia-prescription', menuId: 258 },
          { label: 'Blood Transfusion', path: '/wards/thalassemia-transfusion', menuId: 259 },
          { label: 'Follow-up Appointment', path: '/wards/thalassemia-follow-up', menuId: 260 },
          { label: 'Patient Timeline', path: '/wards/thalassemia-timeline', menuId: 261 },
        ],
      },
      {
  label: 'Clinical & EMR',
  links: [
    { label: 'Dialysis Patient Summary', path: '/wards/dialysis-patient-summary', menuId: 204 },
  ],
},
      {
  label: 'Dialysis Daily Operations',
  links: [
    { label: 'Dialysis Reception', path: '/wards/dialysis-reception', menuId: 202 },
    { label: 'Dialysis Bed Machine Allocation', path: '/wards/dialysis-bed-machine', menuId: 198 },
    { label: 'Dialysis Doctor Assignment', path: '/wards/dialysis-doctor-assignment', menuId: 199 },
    { label: 'Dialysis Nursing Assignment', path: '/wards/dialysis-nursing-assignment', menuId: 200 },
    { label: 'Dialysis Treatment', path: '/wards/dialysis-treatment', menuId: 203 },
  ],
},
      {
  label: 'Dialysis Patient & Scheduling',
  links: [
    { label: 'Dialysis Registration', path: '/wards/dialysis-registration', menuId: 201 },
    { label: 'Dialysis Scheduling Board', path: '/wards/dialysis-scheduling-board', menuId: 195 },
    { label: 'Day By Day Dialysis Schedule', path: '/wards/day-by-day-dialysis-schedule', menuId: 197 },
  ],
},

{
  label: 'Dialysis Reports',
  links: [
    { label: 'Dialysis Schedule Report', path: '/wards/dialysis-schedule-report', menuId: 196 },
  ],
},
    ],
  },
    {
    label: 'Psychiatrist',
    icon: 'M12 4a7 7 0 0 0-7 7c0 2.5 1.3 4.2 3 5.3V20h8v-3.7c1.7-1.1 3-2.8 3-5.3a7 7 0 0 0-7-7zM12 4v16',
    children: [
      { label: 'Social History', path: '/psychiatrist/social-history', menuId: 42 },
      { label: 'Home Visit', path: '/psychiatrist/home-visit', menuId: 43 },
      { label: 'Clinical Remarks', path: '/psychiatrist/clinical-remarks', menuId: 45 },
      { label: 'Screening', path: '/psychiatrist/screening', menuId: 44 },
      { label: 'C.S.C Assessment', path: '/psychiatrist/csc-assessment', menuId: 46 },
      { label: 'G.A.D Assessment', path: '/psychiatrist/gad-assessment', menuId: 47 },
      { label: 'O.C.D Assessment', path: '/psychiatrist/ocd-assessment', menuId: 48 },
      { label: 'M.D.E Assessment', path: '/psychiatrist/mde-assessment', menuId: 49 },
      { label: 'Suicidality Assessment', path: '/psychiatrist/suicidality-assessment', menuId: 50 },
            { label: 'P.D Assessment', path: '/psychiatrist/pd-assessment', menuId: 51 },
      { label: 'Bipolar Disorder Assessment', path: '/psychiatrist/bipolar-assessment', menuId: 52 },
      { label: 'P.T.D Assessment', path: '/psychiatrist/ptd-assessment', menuId: 53 },
    ],
  },
      {
    label: 'L.M.S',
    icon: 'M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z',
    children: [
      {
        label: 'LIMS Setup',
        links: [
          { label: 'Rider Setup', path: '/lms/rider-setup', menuId: 66 },
          { label: 'Lab Parameter Master', path: '/lms/lab-parameter-master', menuId: 177 },
          { label: 'Analyzer Interface Setup', path: '/lms/analyzer-interface-setup', menuId: 216 },
          { label: 'Analyzer Test Mapping', path: '/lms/analyzer-test-mapping', menuId: 217 },
          { label: 'Outside Referral Setup', path: '/lms/outside-referral-setup', menuId: 265 },
          { label: 'User Department Assignment', path: '/lms/user-department-assignment', menuId: 388 },
        ],
      },
      { label: 'Patient Booking', path: '/ehims/opd-registration', menuId: 182 },
      {
        label: 'Sample Tracking',
        links: [
          { label: 'Phlebotomy Station', path: '/lms/phlebotomy-station', menuId: 69 },
          { label: 'Sample Area', path: '/lms/sample-area', menuId: 70 },
          { label: 'Sample Sending', path: '/lms/sample-sending', menuId: 73 },
          { label: 'Rider Handover', path: '/lms/rider-handover', menuId: 82 },
          { label: 'Outside Sample Sending', path: '/lms/outside-sample-sending', menuId: 264 },
          { label: 'Department Receiving', path: '/lms/department-receiving', menuId: 65 },
          { label: 'Sample Tracking', path: '/lms/sample-tracking', menuId: 64 },
        ],
        
      },

            {
        label: 'QC',
        links: [
          { label: 'Machine Result Inbox', path: '/lms/machine-result-inbox', menuId: 221 },
          { label: 'Machine Result Review', path: '/lms/machine-result-review', menuId: 222 },
          { label: 'Control Calibration', path: '/lms/control-calibration', menuId: 83 },
          { label: 'Result Information From Machine', path: '/lms/result-information-from-machine', menuId: 84 },
        ],
      },
       
      {
  label: 'Histo / Cyto Processing',
  links: [
    { label: 'Cyto Tech', path: '/lms/cyto-tech', menuId: 3 },
    { label: 'Histo/Cyto Path Pending', path: '/lms/histo-cyto-path-pending', menuId: 4 },
    { label: 'Histo/Cyto Report Printing', path: '/lms/histo-cyto-report-printing', menuId: 5 },
    { label: 'Histo/Cyto Barcode Printing', path: '/lms/histo-cyto-barcode-printing', menuId: 6 },
  ],
},

   {
  label: 'LIMS Result Processing',
  links: [
    { label: 'Technologist Screen', path: '/lms/technologist-screen', menuId: 122 },
    { label: 'Pathologist Screen', path: '/lms/pathologist-screen', menuId: 123 },
    { label: 'Result Worklist', path: '/lms/result-worklist', menuId: 227 },
    { label: 'Molecular / PCR Result', path: '/lms/molecular-pcr-result', menuId: 228 },
    { label: 'Fluid Examination Result', path: '/lms/fluid-examination-result', menuId: 229 },
    { label: 'Hb Electrophoresis Result', path: '/lms/hb-electrophoresis-result', menuId: 230 },
    { label: 'Hematology Tech Result', path: '/lms/hematology-tech-result', menuId: 327 },
    { label: 'Hematology Pathologist', path: '/lms/hematology-pathologist', menuId: 328 },
    { label: 'Routine Chemistry Tech', path: '/lms/routine-chemistry-tech', menuId: 329 },
    { label: 'Routine Chemistry Pathologist', path: '/lms/routine-chemistry-pathologist', menuId: 330 },
    { label: 'Paras Cytology Technologist', path: '/lms/paras-cytology-technologist', menuId: 331 },
    { label: 'Paras Cytology Pathologist', path: '/lms/paras-cytology-pathologist', menuId: 332 },
    { label: 'Virology / Hepatitis Tech', path: '/lms/virology-hepatitis-tech', menuId: 333 },
    { label: 'Virology / Hepatitis Pathologist', path: '/lms/virology-hepatitis-pathologist', menuId: 334 },
  ],
},  
   {
  label: 'Microbiology',
  links: [
    { label: 'Microbiology Result Entry', path: '/lms/microbiology-result-entry', menuId: 188 },
    { label: 'Antibiotic Setup', path: '/lms/antibiotic-setup', menuId: 189 },
    { label: 'Organism Setup', path: '/lms/organism-setup', menuId: 190 },
    { label: 'Microbiology MIS', path: '/lms/microbiology-mis', menuId: 191 },
    { label: 'Microbiology Report', path: '/lms/microbiology-report', menuId: 193 },
  ],
},

         { label: 'Patient Portal', path: '/lms/patient-portal', menuId: 223 },

               { label: 'Endoscopy', path: '/lms/endoscopy', menuId: 224 },

                     { label: 'Colonoscopy', path: '/lms/colonoscopy', menuId: 225 },


                           { label: 'Endoscopy Report', path: '/lms/endoscopy-report', menuId: 226 },
    ],
  },

      
  { label: 'Supply Chain', path: '/supply-chain', module: 'Supply Chain', chev: true, icon: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z' },
  { label: 'Finance', path: '/finance', module: 'FINANCE', chev: true, icon: 'M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 21h18' },
  { label: 'Blood Bank', path: '/blood-bank', module: 'Blood Bank', chev: true, icon: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z' },
]

export { BRAND, MENU_TITLE, MENU_STATE, API, USER_KEY, MENU, USER, BUTTONS, ICONS }
const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D/I.P.D REPORTS · RATE LIST',
  title: 'Rate List Record',
}

/* Counts from the rate list */
const COUNTERS = [
  { key: 'departments', label: 'DEPARTMENTS' },
  { key: 'services', label: 'SERVICES' },
  { key: 'rateTypes', label: 'RATE TYPES' },
]

const FORM_TITLE = 'Rate List'

/* Dropdowns (first option = placeholder, like the old site) */
const SELECTS = {
  department: { label: 'Department', placeholder: '--- Select Department ---' },
  service: { label: 'Service', placeholder: '--- Select Service ---', all: 'All Services' },
  rateType: { label: 'Rate Type', placeholder: '--- Select Rate Type ---' },
}

const ALL_SERVICES = 'all'

const RATE_TYPES = ['HOSPITAL PATIENT', 'PIA', 'PQT', 'ER Patient', 'EFU Fazal']

/* Services of each department with the hospital charges (Rs.). Empty list = "No Services Found" */
const DEPARTMENTS = [
  { name: 'BMSI', services: [['FNAC', 3500], ['Histology', 4500], ['O.P.D', 1000]] },
  { name: 'EMERGENCY', services: [['E.R REGISTRATION', 500]] },
  { name: 'CONSULTATION', services: [['Consultation/FollowUp', 500]] },
  {
    name: 'X-RAY',
    services: [['Ankle X-Ray', 50], ['Barium X-Ray', 1000], ['Bone X-Ray', 1000], ['Dental X-Ray', 1000], ['Elbow X-Ray', 1000], ['Extremity X-Ray', 1000], ['Hip X-Ray', 1000], ['Knee X-Ray', 1000], ['Lumber Spine X-Ray', 1200], ['Neck X-Ray', 1000], ['Pelvis X-Ray', 1000], ['Ribs X-Ray', 1000], ['Scapula X-Ray', 1000], ['Shoulder X-Ray', 1000]],
  },
  {
    name: 'ULTRASOUND',
    services: [['Ultrasound Abdomen', 1000], ['Ultrasound Abdomen And Chest', 1000], ['Ultrasound Anomaly', 1000], ['Ultrasound Axilla', 1000], ['Ultrasound Back Swelling', 1000], ['Ultrasound Back Wrist', 1000], ['Ultrasound Brain', 1500], ['Ultrasound Breast', 1200], ['Ultrasound Breast (Female)', 1200], ['Ultrasound Breast (Male)', 1200], ['Ultrasound Chest', 1000], ['Ultrasound Doppler / Iugr', 2500], ['Ultrasound Elbow', 1000], ['Ultrasound Face', 1000]],
  },
  {
    name: 'MRI',
    services: [['MRI Brain Plain', 9000], ['MRI Brain Plain and M.R.A', 12000], ['MRI Brain Plain Contrast', 11000], ['MRI Brain Plain Contrast & M.R.A', 14000], ['MRI Cervical Spine Plain', 1000], ['MRI Cervical Spine Plain & Myelography', 11000], ['MRI Cervical Spine with Contrast', 11000], ['MRI Cervical Spine with Contrast & Myelors', 13000], ['MRI Dorsal Spine Myelo Plain', 10000], ['MRI Dorsal Spine Plain', 9000], ['MRI Dorsal Spine With contrast', 11000], ['MRI Dorsal Spine With contrast & Myelo', 13000], ['MRI Elbow Plain', 9000], ['MRI Femour Contrast', 11000]],
  },
  { name: 'CT-SCAN', services: [['CT SCAN SERVICE', 1200]] },
  { name: 'MEMOGRAPHY', services: [['MEMO SERVICE', 2500]] },
  { name: 'PSYCHATRIC', services: [['PSYCHATRIC SERVICE', 1500]] },
  { name: 'ECHOCARDIOGRAPHY', services: [] },
  { name: 'NEPHROLOGY', services: [] },
  { name: 'PHYSIOTHERAPY', services: [['PHYSIO-CONS', 1000]] },
  { name: 'PHYSIO-PEADS', services: [['PHYSIO-PEADS', 1000]] },
  { name: 'PHYSIO-WORKSHOP', services: [] },
  {
    name: 'LABORATORY',
    services: [['Alpha Fetoprotein', 2120], ['Amylase Serum', 530], ['ANA PROFILE', 4140], ['ANTI dsDNA (IgG) by ECLIA Method', 3105], ['Blood Urea Nitrogen (BUN)', 1000], ['CA 15-3', 2730], ['CA-125', 2730], ['CA19-9', 2730], ['Calcium Serum', 400], ['CBC Profile', 500], ['CEA', 1800], ['CPK/CK', 900], ['CPK\\CK', 900], ['Creatinine', 320]],
  },
  { name: 'BLOOD BANK', services: [['Blood Grouping', 300], ['Cross Match', 800]] },
  { name: 'GYNECOLOGY PACKAGES', services: [['Normal Delivery Package', 25000], ['C-Section Package', 60000]] },
  { name: 'I.P.D CONSULTANT', services: [['I.P.D Visit', 2000]] },
]

/* Doctor share and panel rate of each rate type (part of / times the hospital charges) */
const RATE_RULES = {
  'HOSPITAL PATIENT': { doctor: 0, panel: 0 },
  PIA: { doctor: 0, panel: 1.2 },
  PQT: { doctor: 0, panel: 1.15 },
  'ER Patient': { doctor: 0.1, panel: 0 },
  'EFU Fazal': { doctor: 0, panel: 1.25 },
}

/* Table under the dropdowns */
const TABLE = {
  columns: [
    { key: 'sNo', label: 'S.No', center: true },
    { key: 'service', label: 'Service Name' },
    { key: 'rateType', label: 'Rate Type' },
    { key: 'charges', label: 'Charges', money: true },
    { key: 'doctor', label: 'Doctor Charges', money: true },
    { key: 'panel', label: 'Panel Charges', money: true },
  ],
  pickDepartment: 'Please select a department.',
  pickService: 'Select All Services or an individual service and rate type.',
  noServices: 'No services found for this department.',
}

/* Info box shown when a department has no services (like the old site) */
const DIALOG_TEXT = {
  title: 'No Services Found',
  msg: 'No services found for this department.',
  ok: 'OK',
}

const BUTTONS = {
  print: 'Print',
}

/* ---------- PDF (Print opens it in a new tab) ---------- */
const REPORT = {
  tabTitle: 'RATE_LIST',
  company: 'BUSINESS BRAIN SYSTEM',
  logo: ['BBS HEALTH', 'MATRIX'],
  title: 'RATE LIST',
  departmentLabel: 'Department:',
  rateTypeLabel: 'Rate Type:',
  dateLabel: 'Print Date:',
  pageLabel: 'Page',
  pageOf: 'of',
  allRateTypes: 'All',
  popupBlocked: 'Please allow pop-ups to open the report',
}

/* PDF look (A4 portrait, sizes in points). Colours follow the theme: navy, coral, cream */
const PDF = {
  format: 'a4',
  orientation: 'portrait',
  margin: 32,
  font: 'helvetica',
  colors: {
    navy: [22, 32, 46],
    coral: [194, 65, 12],
    cream: [245, 241, 234],
    line: [217, 210, 197],
    stripe: [251, 248, 243],
  },
  sizes: { logo: 6.5, company: 16, title: 10.5, info: 8.5, table: 8, head: 8 },
  widths: { sNo: 34, rateType: 100, charges: 70, doctor: 80, panel: 80 },
}

const TOAST = {
  ready: 'Rate list opened in a new tab',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  print: ['M7 9V3h10v6', 'M5 9h14a2 2 0 0 1 2 2v6h-4', 'M7 17H3v-6a2 2 0 0 1 2-2', 'M7 14h10v7H7z'],
  chevDown: ['M6 9l6 6 6-6'],
}

export { PAGE, COUNTERS, FORM_TITLE, SELECTS, ALL_SERVICES, RATE_TYPES, DEPARTMENTS, RATE_RULES, TABLE, DIALOG_TEXT, BUTTONS, REPORT, PDF, TOAST, MONTHS, ICONS }
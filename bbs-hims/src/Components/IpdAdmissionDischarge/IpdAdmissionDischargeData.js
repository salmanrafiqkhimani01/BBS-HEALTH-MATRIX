const PAGE = {
  eyebrow: 'E.H.I.M.S · I.P.D REPORTS · IPD ADMISSION/DISCHARGE',
  title: 'I.P.D Admission / Discharge Report',
}

/* Admissions of all patient types */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Report Filters'

const PATIENT_LABEL = 'Patient Type'

/* match = record types counted by the button */
const PATIENT_TYPES = [
  { key: 'ipd', label: 'IPD', icon: 'bed', match: ['ipd'] },
  { key: 'er', label: 'ER', icon: 'ambulance', match: ['er'] },
  { key: 'welfare', label: 'WELFARE', icon: 'hand', match: ['welfare'] },
  { key: 'ipdEr', label: 'IPD / ER', icon: 'hospital', match: ['ipd', 'er'] },
  { key: 'all', label: 'ALL', icon: 'users', match: ['ipd', 'er', 'welfare'] },
]

const REPORT_LABEL = 'Report Type'

const REPORT_TYPES = [
  { key: 'overall', label: 'OVERALL', icon: 'list' },
  { key: 'admission', label: 'ADMISSION', icon: 'door' },
  { key: 'discharge', label: 'DISCHARGE', icon: 'walk' },
  { key: 'dischargeType', label: 'DISCHARGE TYPE', icon: 'filter' },
]

const PANEL = {
  label: 'Panel',
  all: 'ALL PANELS',
  options: ['ALL PANELS', 'HOSPITAL PATIENT', 'PIA', 'PQT', 'ER Patient', 'EFU Fazal'],
}

/* Shown only when Report Type = DISCHARGE TYPE. Empty = all discharge types */
const DISCHARGE_TYPE = {
  label: 'Discharge Type',
  all: '',
  options: ['Normal Discharge', 'Temporary Leave / Patient Pass', 'Canceled', 'DAMA', 'LAMA', 'Referral', 'Expired', 'Transfer Out'],
}

const RANGE = [
  { name: 'fromDate', title: 'FROM', icon: 'calendar' },
  { name: 'toDate', title: 'TO', icon: 'calendarCheck' },
]

const DATE_LABEL = 'Date'

const DATE_WISE_LABEL = 'Apply Date-Wise Filter'

const BUTTONS = {
  preview: 'Preview Admission / Discharge Report',
}

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the old site's DISCHARGE_DETAILS) ---------- */
const REPORT = {
  tabTitle: 'DISCHARGE_DETAILS',
  company: 'BUSINESS BRAIN SYSTEM',
  city: 'Karachi Pakistan',
  logo: ['BBS HEALTH', 'MATRIX'],
  fromLabel: 'From:',
  toLabel: 'To:',
  allDates: 'All Dates',
  printedLabel: 'Printed:',
  patientTypeLabel: 'Patient Type:',
  reportLabel: 'Report:',
  panelLabel: 'Panel:',
  dischargeTypeLabel: 'Discharge Type:',
  pageLabel: 'Page',
  pageOf: 'of',
  totalPatients: 'TOTAL NUMBER OF PATIENTS',
  empty: 'No admissions or discharges found for the selected filters.',
  /* Names as printed on the old report */
  patientNames: { ipd: 'IPD PATIENT', er: 'ER PATIENT', welfare: 'WELFARE PATIENT', ipdEr: 'IPD / ER PATIENT', all: 'ALL PATIENTS' },
  reportNames: { overall: 'OVERALL', admission: 'ADMISSION', discharge: 'DISCHARGE', dischargeType: 'DISCHARGE TYPE' },
  /* width in points (empty = shares the space left), align default = left */
  columns: [
    { key: 'ipdNo', label: 'IPD No', width: 70 },
    { key: 'mrNo', label: 'M.R No', width: 60 },
    { key: 'room', label: 'Room No', width: 56 },
    { key: 'name', label: 'Patient Name' },
    { key: 'admitDate', label: 'Admission Date', date: true, align: 'center', width: 62 },
    { key: 'admitTime', label: 'Admission\nTime', align: 'center', width: 46 },
    { key: 'dischargeDate', label: 'Discharge Date', date: true, align: 'center', width: 62 },
    { key: 'dischargeTime', label: 'Discharge\nTime', align: 'center', width: 46 },
    { key: 'consultant', label: 'Consultant Name', width: 112 },
    { key: 'dischargeType', label: 'Discharge Status', width: 92 },
    { key: 'procedure', label: 'Procedure', width: 74 },
  ],
  popupBlocked: 'Please allow pop-ups to open the report',
}

/* PDF look (A4 landscape, sizes in points). Colours follow the theme: navy, coral, cream */
const PDF = {
  format: 'a4',
  orientation: 'landscape',
  margin: 28,
  font: 'helvetica',
  colors: {
    navy: [22, 32, 46],
    coral: [194, 65, 12],
    cream: [245, 241, 234],
    line: [217, 210, 197],
    tint: [253, 236, 227],
    muted: [107, 100, 88],
  },
  sizes: { logo: 6.5, company: 17, city: 8.5, range: 8.5, info: 7.5, table: 7, head: 7, page: 7.5 },
}

const TOAST = {
  ready: 'Report opened in a new tab',
  noData: 'No admissions or discharges found for the selected filters',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample admissions (date = days from today, dischargeDate '' = still admitted) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, type: 'ipd', ipdNo: 'I-2026/000008', mrNo: '2026/000106', room: 'BED-02', name: 'HUSAIN', gender: 'Male', panel: 'HOSPITAL PATIENT', ward: 'Gen Surgery', consultant: 'SELF', procedure: '', admitDate: daysAgo(0), admitTime: '13:17', dischargeDate: '', dischargeTime: '', dischargeType: '' },
  { id: 2, type: 'ipd', ipdNo: 'I-2026/000007', mrNo: '2026/000110', room: 'BED-02', name: 'UZAIR KHAN', gender: 'Male', panel: 'PIA', ward: 'Gen Surgery', consultant: 'SELF', procedure: '', admitDate: daysAgo(1), admitTime: '12:31', dischargeDate: daysAgo(0), dischargeTime: '12:01', dischargeType: 'Normal Discharge' },
  { id: 3, type: 'er', ipdNo: 'I-2026/000010', mrNo: '2026/000090', room: 'BED-01', name: 'Mr. BILAL AHMED', gender: 'Male', panel: 'ER Patient', ward: 'Emergency', consultant: 'SUHAIL SOOMRO', procedure: '', admitDate: daysAgo(0), admitTime: '08:15', dischargeDate: daysAgo(0), dischargeTime: '18:22', dischargeType: 'Referral' },
  { id: 4, type: 'welfare', ipdNo: 'I-2026/000005', mrNo: '2026/000070', room: 'BED-03', name: 'Mrs. NASREEN BEGUM', gender: 'Female', panel: 'HOSPITAL PATIENT', ward: 'Medical Ward', consultant: 'FIDA HUSSAIN SHAIKH (PROF)', procedure: '', admitDate: daysAgo(3), admitTime: '19:20', dischargeDate: daysAgo(0), dischargeTime: '11:20', dischargeType: 'LAMA' },
  { id: 5, type: 'ipd', ipdNo: 'I-2026/000006', mrNo: '2026/000088', room: 'BED-01', name: 'Mr. ABDUL REHMAN', gender: 'Male', panel: 'EFU Fazal', ward: 'CCU', consultant: 'ASIF ALI BURNEY (PROF)', procedure: 'Angiography', admitDate: daysAgo(4), admitTime: '08:30', dischargeDate: '', dischargeTime: '', dischargeType: '' },
  { id: 6, type: 'welfare', ipdNo: 'I-2026/000011', mrNo: '2026/000114', room: 'BED-04', name: 'Baby of SAIMA', gender: 'Female', panel: 'HOSPITAL PATIENT', ward: 'Peads Emergency', consultant: 'SELF', procedure: '', admitDate: daysAgo(0), admitTime: '13:30', dischargeDate: '', dischargeTime: '', dischargeType: '' },
  { id: 7, type: 'ipd', ipdNo: 'I-2026/000004', mrNo: '2026/000061', room: 'BED-02', name: 'Mr. HAMZA ALI', gender: 'Male', panel: 'PQT', ward: 'Ortho Ward', consultant: 'ASIF ALI BURNEY (PROF)', procedure: 'Knee Surgery', admitDate: daysAgo(40), admitTime: '16:25', dischargeDate: daysAgo(33), dischargeTime: '19:50', dischargeType: 'Normal Discharge' },
  { id: 8, type: 'er', ipdNo: 'I-2026/000003', mrNo: '2026/000055', room: 'BED-01', name: 'Mrs. RUKHSANA', gender: 'Female', panel: 'ER Patient', ward: 'Emergency', consultant: 'SUHAIL SOOMRO', procedure: '', admitDate: daysAgo(12), admitTime: '22:02', dischargeDate: daysAgo(11), dischargeTime: '14:21', dischargeType: 'Expired' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  filter: ['M4 5h16l-6 8v6l-4 2v-8z'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11a1.5 1.5 0 1 0 0 .01'],
  ambulance: ['M3 7h11v9H3z', 'M14 10h4l3 3v3h-7', 'M7 18a2 2 0 1 0 0 .01', 'M17 18a2 2 0 1 0 0 .01', 'M8.5 9.5v4', 'M6.5 11.5h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20l4-4h5l4-3', 'M16 13l3-1 2 2-6 6H7'],
  hospital: ['M4 21V4h11v17', 'M15 9h5v12', 'M8 8h3', 'M9.5 6.5v3', 'M8 13h3', 'M8 17h3', 'M2 21h20'],
  users: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M16 4a4 4 0 0 1 0 8', 'M18 14a6 6 0 0 1 4 7'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  door: ['M6 3h12v18H6z', 'M14 12h.01', 'M3 21h18'],
  walk: ['M13 4a2 2 0 1 0 0 .01', 'M7 21l3-6 3 2v5', 'M10 15l1-6 4 3h4', 'M17 9l3 3-3 3'],
  calendar: ['M4 6h16v15H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  calendarCheck: ['M4 6h16v15H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4', 'M9 15l2 2 4-4'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
}

export { PAGE, COUNTERS, FORM_TITLE, PATIENT_LABEL, PATIENT_TYPES, REPORT_LABEL, REPORT_TYPES, PANEL, DISCHARGE_TYPE, RANGE, DATE_LABEL, DATE_WISE_LABEL, BUTTONS, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS }
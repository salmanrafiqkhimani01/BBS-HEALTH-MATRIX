const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D/I.P.D REPORTS · NEW / FOLLOW-UP CONSULTANT',
  title: 'Consultant Wise Patient History',
}

/* Patient visits of the selected type */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Consultant Report'

const TYPE_LABEL = 'Patient Type:'

/* key 'all' shows every type */
const TYPES = [
  { key: 'all', label: 'ALL', icon: 'list' },
  { key: 'opd', label: 'OPD', icon: 'user' },
  { key: 'er', label: 'ER', icon: 'ambulance' },
  { key: 'welfare', label: 'WELFARE', icon: 'hand' },
  { key: 'dental', label: 'DENTAL', icon: 'tooth' },
]

const FIELDS = [
  { name: 'fromDate', label: 'From Date:' },
  { name: 'toDate', label: 'To Date:' },
]

/* Consultant dropdown (searchable, opens upwards like the old site) */
const CONSULTANT = {
  label: 'Consultant:',
  all: 'All Consultants',
  options: ['All Consultants', 'SELF', 'OPD Consultation', 'ASIF ALI BURNEY (PROF)', 'FIDA HUSSAIN SHAIKH (PROF)', 'SHAMS SOLANGI'],
  noMatch: 'No results found',
}

const SUMMARY_LABEL = 'Summary Only'

const BUTTONS = {
  preview: 'Preview',
}

/* Visit kinds as printed in the FOLLOW column */
const VISIT = { new: 'New', followup: 'Followup', cancel: 'Cancel' }

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the old site's CONSULTANT_PATIENT_HISTORY report) ---------- */
const REPORT = {
  tabTitle: { detail: 'CONSULTANT_PATIENT_HISTORY_DETAIL', summary: 'CONSULTANT_PATIENT_HISTORY_SUMMARY' },
  company: 'BUSINESS BRAIN SYSTEM',
  logo: ['BBS HEALTH', 'MATRIX'],
  titles: { detail: 'PATIENTS HISTORY REPORT', summary: 'CONSULTANT WISE SUMMARY REPORT' },
  periodLabel: { detail: 'From:', summary: 'Period: ' },
  toLabel: 'To',
  printDateLabel: 'Print Date:',
  printTimeLabel: 'Print Time:',
  pageLabel: 'Page',
  pageOf: 'of',
  grandTotal: 'GRAND TOTAL',
  newPanelLabel: 'New / Panel Patients',
  followLabel: "Followup Patient's",
  cancelLabel: 'Cancel',
  empty: 'No patients found for the selected filters.',
  /* DATE & TIME covers two columns (date | time) */
  detailColumns: [
    { key: 'sNo', label: 'S.NO' },
    { key: 'visitNo', label: 'O.P.D No' },
    { key: 'name', label: 'NAME' },
    { key: 'dateTime', label: 'DATE & TIME' },
    { key: 'consultant', label: 'DR.NAME' },
    { key: 'contact', label: 'CONT NO' },
    { key: 'follow', label: 'FOLLOW' },
  ],
  /* key = count from stats(): a = new, b = follow-up, c = cancel, d = panel */
  summaryColumns: [
    { key: 'name', label: 'DOCTOR NAME' },
    { key: 'total', label: 'TOTAL\nPATIENTS\n(A+B+D-C)', width: 70 },
    { key: 'a', label: 'NEW PATIENTS\n(A)', width: 74 },
    { key: 'b', label: 'FOLLOWUP\n(B)', width: 60 },
    { key: 'c', label: 'CANCEL\n(C)', width: 52 },
    { key: 'd', label: 'PANEL PATIENTS\n(D)', width: 78 },
  ],
  popupBlocked: 'Please allow pop-ups to open the report',
}

/* PDF look (A4 portrait, sizes in points). Colours follow the theme: navy, coral, cream */
const PDF = {
  format: 'a4',
  orientation: 'portrait',
  margin: 28,
  font: 'helvetica',
  colors: {
    navy: [22, 32, 46],
    coral: [194, 65, 12],
    cream: [245, 241, 234],
    line: [217, 210, 197],
    stripe: [251, 248, 243],
    tint: [253, 236, 227],
  },
  sizes: { logo: 6.5, company: 14, title: 10, info: 8.5, table: 7.5, head: 7.5 },
  rightBlock: 120,
}

const TOAST = {
  ready: 'Report opened in a new tab',
  noData: 'No patients found for the selected filters',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample visits (date = days from today, visit = 'new' | 'followup', panel = panel patient, cancelled = visit cancelled) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, type: 'opd', visitNo: 'O-26-10-3721', mrNo: '2026/000095', name: 'Mr. ZARAK KHAN', ageSex: '26 Y / Male', contact: '03413409279', consultant: 'ASIF ALI BURNEY (PROF)', visit: 'new', panel: false, cancelled: false, date: daysAgo(0), time: '09:40' },
  { id: 2, type: 'opd', visitNo: 'O-26-10-3724', mrNo: '2026/000101', name: 'Mrs. AYESHA BIBI', ageSex: '32 Y / Female', contact: '03001234567', consultant: 'ASIF ALI BURNEY (PROF)', visit: 'followup', panel: false, cancelled: false, date: daysAgo(0), time: '10:15' },
  { id: 3, type: 'opd', visitNo: 'O-26-10-3730', mrNo: '2026/000084', name: 'Miss HIRA NAZ', ageSex: '23 Y / Female', contact: '03216548941', consultant: 'FIDA HUSSAIN SHAIKH (PROF)', visit: 'followup', panel: false, cancelled: false, date: daysAgo(0), time: '11:05' },
  { id: 4, type: 'er', visitNo: 'O-26-10-3702', mrNo: '2026/000090', name: 'Mr. BILAL AHMED', ageSex: '37 Y / Male', contact: '03215489674', consultant: 'SHAMS SOLANGI', visit: 'new', panel: true, cancelled: false, date: daysAgo(0), time: '11:40' },
  { id: 5, type: 'welfare', visitNo: 'W-26-10-0001', mrNo: '2026/000110', name: 'Mr. UMAR FAROOQ', ageSex: '58 Y / Male', contact: '03214897897', consultant: 'OPD Consultation', visit: 'new', panel: false, cancelled: false, date: daysAgo(0), time: '12:10' },
  { id: 6, type: 'welfare', visitNo: 'W-26-10-0002', mrNo: '2026/000070', name: 'Mrs. NASREEN BEGUM', ageSex: '56 Y / Female', contact: '03124567890', consultant: 'OPD Consultation', visit: 'followup', panel: false, cancelled: false, date: daysAgo(0), time: '12:45' },
  { id: 7, type: 'dental', visitNo: 'O-26-10-3735', mrNo: '2026/000061', name: 'Mr. HAMZA ALI', ageSex: '26 Y / Male', contact: '03218648978', consultant: 'SELF', visit: 'new', panel: false, cancelled: false, date: daysAgo(0), time: '13:20' },
  { id: 8, type: 'opd', visitNo: 'O-26-10-3650', mrNo: '2026/000079', name: 'Miss SANA TARIQ', ageSex: '24 Y / Female', contact: '03087654321', consultant: 'SHAMS SOLANGI', visit: 'followup', panel: false, cancelled: false, date: daysAgo(6), time: '14:05' },
  { id: 9, type: 'opd', visitNo: 'O-26-10-3736', mrNo: '2026/000115', name: 'Mr. QASIM RAZA', ageSex: '41 Y / Male', contact: '', consultant: 'SELF', visit: 'new', panel: false, cancelled: true, date: daysAgo(0), time: '13:45' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  stethoscope: ['M6 3v6a4 4 0 0 0 8 0V3', 'M10 13v3a5 5 0 0 0 10 0v-2', 'M20 12a2 2 0 1 0 0 .01'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  ambulance: ['M3 7h11v9H3z', 'M14 10h4l3 3v3h-7', 'M7 18a2 2 0 1 0 0 .01', 'M17 18a2 2 0 1 0 0 .01', 'M8.5 9.5v4', 'M6.5 11.5h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20l4-4h5l4-3', 'M16 13l3-1 2 2-6 6H7'],
  tooth: ['M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7.5.5 3 1 6 2.5 6s2-4 4.5-4 3 4 4.5 4 2-3 2.5-6c.5-3 2-4.5 2-7.5C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z'],
  chevDown: ['M6 9l6 6 6-6'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  check: ['M5 12l5 5L20 7'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
}

export { PAGE, COUNTERS, FORM_TITLE, TYPE_LABEL, TYPES, FIELDS, CONSULTANT, SUMMARY_LABEL, BUTTONS, VISIT, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS }
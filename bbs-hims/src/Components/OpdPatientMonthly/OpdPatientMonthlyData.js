const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D REPORTS · O.P.D PATIENT MONTHLY REPORT',
  title: 'O.P.D Monthly Patient Record',
}

/* Patients of the selected category */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'O.P.D Monthly Patient Report'

const CATEGORY_LABEL = 'Patient Category'

const CATEGORIES = [
  { key: 'opd', label: 'OPD', icon: 'user' },
  { key: 'welfare', label: 'WELFARE', icon: 'hand' },
]

const FIELDS = [
  { name: 'fromDate', label: 'From:', type: 'date' },
  { name: 'toDate', label: 'To:', type: 'date' },
]

/* Consultant dropdown (searchable). ALL = every consultant */
const CONSULTANT = {
  label: 'Consultant:',
  default: 'ALL',
  all: 'ALL',
  options: ['ALL', 'ABDUL AZIZ QURESHI', 'ABDUL GHAFFAR', 'ABDUL HAFEEZ THEBO', 'ABDUL MANAM', 'ABDUL REHMAN', 'ABDUL SAMAD'],
  noMatch: 'No results found',
}

const BUTTONS = {
  preview: 'Report Preview',
}

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the old site's MONTHLY_PATIENT) ---------- */
const REPORT = {
  tabTitle: 'MONTHLY_PATIENT',
  company: 'BUSINESS BRAIN SYSTEM',
  logo: ['BBS HEALTH', 'MATRIX'],
  titles: {
    opd: 'OPD PATIENT CATEGORY SUMMARY',
    welfare: 'WELFARE PATIENT CATEGORY SUMMARY',
  },
  fromLabel: 'From:',
  toLabel: 'To:',
  grandTotal: 'GRAND TOTAL',
  empty: 'No patients found for the selected consultant and dates.',
  popupBlocked: 'Please allow pop-ups to open the report',
  /* One row per doctor, one count column per patient group */
  groups: [
    { key: 'normal', label: 'NORMAL' },
    { key: 'students', label: 'STUDENTS' },
    { key: 'employeeFamily', label: 'EMPLOYEE F/O & M/O' },
    { key: 'employees', label: 'EMPLOYEES' },
    { key: 'panel', label: 'PANEL' },
  ],
  sNoLabel: 'S.NO',
  doctorLabel: 'DOCTOR NAME',
  totalLabel: 'TOTAL',
}

/* PDF look (A4 portrait, sizes in points). Colours follow the theme: navy, coral, cream */
const PDF = {
  format: 'a4',
  margin: 36,
  tableTop: 100,
  font: 'helvetica',
  colors: {
    navy: [22, 32, 46],
    coral: [194, 65, 12],
    cream: [245, 241, 234],
    line: [217, 210, 197],
    stripe: [251, 248, 243],
    tint: [253, 236, 227],
    muted: [107, 100, 88],
  },
  sizes: { logo: 6.5, company: 16, title: 11, range: 9, table: 8, head: 7.5, page: 8 },
}

const TOAST = {
  ready: 'Report opened in a new tab',
  noData: 'No patients found for the selected consultant and dates',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample visits (date = days from today, group = patient group on the report) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, category: 'opd', group: 'normal', consultant: 'ABDUL GHAFFAR', opdNo: 'O-26-10-3721', mrNo: '2026/000095', name: 'Mr. ZARAK KHAN', ageSex: '26 Y / Male', gender: 'Male', phone: '03413409279', department: 'General Medicine', fee: 1000, date: daysAgo(0) },
  { id: 2, category: 'opd', group: 'normal', consultant: 'ABDUL GHAFFAR', opdNo: 'O-26-10-3724', mrNo: '2026/000101', name: 'Mrs. AYESHA BIBI', ageSex: '32 Y / Female', gender: 'Female', phone: '03117654321', department: 'General Medicine', fee: 1000, date: daysAgo(0) },
  { id: 3, category: 'welfare', group: 'normal', consultant: 'ABDUL GHAFFAR', opdNo: 'W-26-10-0001', mrNo: '2026/000110', name: 'Mr. UMAR FAROOQ', ageSex: '58 Y / Male', gender: 'Male', phone: '03331234500', department: 'General Medicine', fee: 0, date: daysAgo(0) },
  { id: 4, category: 'opd', group: 'panel', consultant: 'ABDUL GHAFFAR', opdNo: 'O-26-10-3655', mrNo: '2026/000084', name: 'Miss HIRA NAZ', ageSex: '23 Y / Female', gender: 'Female', phone: '03211239876', department: 'General Medicine', fee: 1000, date: daysAgo(6) },
  { id: 5, category: 'opd', group: 'students', consultant: 'ABDUL SAMAD', opdNo: 'O-26-10-3702', mrNo: '2026/000090', name: 'Mr. BILAL AHMED', ageSex: '37 Y / Male', gender: 'Male', phone: '03001234567', department: 'Orthopedic', fee: 1500, date: daysAgo(0) },
  { id: 6, category: 'welfare', group: 'normal', consultant: 'ABDUL REHMAN', opdNo: 'W-26-10-0002', mrNo: '2026/000070', name: 'Mrs. NASREEN BEGUM', ageSex: '56 Y / Female', gender: 'Female', phone: '03124567890', department: 'Cardiology', fee: 0, date: daysAgo(3) },
  { id: 7, category: 'opd', group: 'employees', consultant: 'ABDUL AZIZ QURESHI', opdNo: 'O-26-10-3690', mrNo: '2026/000088', name: 'Mr. ABDUL REHMAN', ageSex: '67 Y / Male', gender: 'Male', phone: '03453456789', department: 'Cardiology', fee: 2000, date: daysAgo(10) },
  { id: 8, category: 'opd', group: 'employeeFamily', consultant: 'ABDUL GHAFFAR', opdNo: 'O-26-09-3602', mrNo: '2026/000079', name: 'Miss SANA TARIQ', ageSex: '24 Y / Female', gender: 'Female', phone: '03331122334', department: 'General Medicine', fee: 1000, date: daysAgo(30) },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  calendar: ['M4 6h16v15H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20l4-4h5l4-3', 'M16 13l3-1 2 2-6 6H7'],
  chevDown: ['M6 9l6 6 6-6'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
}

export { PAGE, COUNTERS, FORM_TITLE, CATEGORY_LABEL, CATEGORIES, FIELDS, CONSULTANT, BUTTONS, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS }
const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D REPORTS · SHIFT WISE REPORT',
  title: 'Shift Wise Report',
}

/* Net collection of all shifts (Rs.) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Daily Shift Statement'

const DATE_FIELDS = [
  { name: 'fromDate', label: 'From Date:' },
  { name: 'toDate', label: 'To Date:' },
]

/* Shown only when Shift = None */
const TIME_FIELDS = [
  { name: 'fromTime', label: 'From Time:' },
  { name: 'toTime', label: 'To Time:' },
]

const FROM_TIME = '00:00:00'

const TIME_NOTE = 'For an overnight range, select the next To Date. To Time is the end of the range and is excluded.'

/* Users multi-select. Picking "All Users" removes the others and the other way round */
const USERS = {
  label: 'Users:',
  placeholder: 'Select users',
  all: 'All Users',
  options: ['All Users', 'UZAIR KHAN', 'FazalKarim', 'Hanzala', 'HIMS', 'azizullah'],
  remove: 'Remove',
}

/* Single-select searchable dropdowns. up = list opens upwards (like the old site) */
const SELECTS = [
  { key: 'shift', label: 'Shift:', placeholder: 'All', default: 'All', options: ['All', 'None', 'A', 'B', 'C'], up: false },
  { key: 'category', label: 'Category:', placeholder: 'Select Category', default: '', options: ['BMSI', 'EMERGENCY', 'CONSULTATION', 'X-RAY', 'ULTRASOUND', 'MRI'], up: true },
  { key: 'company', label: 'Company:', placeholder: 'All Panels', default: 'All Panels', options: ['All Panels', 'HOSPITAL PATIENT', 'PIA', 'PQT', 'ER Patient', 'EFU Fazal'], up: true },
]

const SHIFT_ALL = 'All'
const SHIFT_NONE = 'None'
const COMPANY_ALL = 'All Panels'

/* Shift hours (start included, end excluded) */
const SHIFT_HOURS = {
  A: { from: '08:00:00', to: '16:00:00' },
  B: { from: '16:00:00', to: '24:00:00' },
  C: { from: '00:00:00', to: '08:00:00' },
}

const NO_MATCH = 'No results found'

const BUTTONS = {
  preview: 'Preview Both Reports',
  clear: 'Clear',
}

/* ---------- PDF report (both reports in one PDF, opens in Chrome's PDF viewer in a new tab) ---------- */
const REPORT = {
  tabTitle: 'SHIFT_WISE_REPORT',
  company: 'BUSINESS BRAIN SYSTEM',
  logo: ['BBS HEALTH', 'MATRIX'],
  title: 'SHIFT WISE REPORT',
  periodLabel: 'Period:',
  toLabel: 'To',
  shiftLabel: 'Shift:',
  usersLabel: 'Users:',
  categoryLabel: 'Category:',
  companyLabel: 'Company:',
  printDateLabel: 'Print Date:',
  printTimeLabel: 'Print Time:',
  pageLabel: 'Page',
  pageOf: 'of',
  total: 'TOTAL',
  empty: 'No records found for the selected filters.',
  shiftTitle: 'REPORT 1 · SHIFT / USER SUMMARY',
  shiftColumns: [
    { key: 'shift', label: 'Shift', center: true, width: 50 },
    { key: 'user', label: 'User' },
    { key: 'count', label: 'Receipts', center: true, width: 70 },
    { key: 'amount', label: 'Amount', money: true, width: 100 },
    { key: 'discount', label: 'Discount', money: true, width: 100 },
    { key: 'net', label: 'Net', money: true, width: 100 },
  ],
  detailTitle: 'REPORT 2 · CATEGORY DETAIL',
  detailColumns: [
    { key: 'sNo', label: 'S.No', center: true, width: 30 },
    { key: 'receiptNo', label: 'Receipt No', width: 70 },
    { key: 'mrNo', label: 'M.R No', width: 62 },
    { key: 'name', label: 'Patient Name' },
    { key: 'service', label: 'Service' },
    { key: 'company', label: 'Company', width: 86 },
    { key: 'amount', label: 'Amount', money: true, width: 62 },
    { key: 'discount', label: 'Discount', money: true, width: 58 },
    { key: 'net', label: 'Net', money: true, width: 62 },
    { key: 'user', label: 'User', width: 62 },
    { key: 'dateTime', label: 'Date/Time', dateTime: true, width: 92 },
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
  },
  sizes: { logo: 6.5, company: 15, title: 10.5, info: 8, block: 9, table: 7.5, head: 7.5 },
  rightBlock: 120,
}

const CURRENCY = 'Rs.'

const DIALOG_TEXT = {
  categoryTitle: 'Category Required',
  categoryMsg: 'Please select a category before previewing the reports.',
  userTitle: 'Users Required',
  userMsg: 'Please select at least one user.',
  ok: 'OK',
}

const TOAST = {
  ready: 'Report opened in a new tab',
  noData: 'No records found for the selected filters',
  cleared: 'Form cleared',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample receipts (date = days from today) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, receiptNo: 'R-26-10-5011', mrNo: '2026/000095', name: 'Mr. ZARAK KHAN', service: 'General Consultation', category: 'CONSULTATION', company: 'EFU Fazal', amount: 1000, discount: 200, user: 'HIMS', date: daysAgo(0), time: '09:42:10' },
  { id: 2, receiptNo: 'R-26-10-5012', mrNo: '2026/000101', name: 'Mrs. AYESHA BIBI', service: 'Dental Consultation', category: 'CONSULTATION', company: 'PIA', amount: 1500, discount: 150, user: 'UZAIR KHAN', date: daysAgo(0), time: '10:18:02' },
  { id: 3, receiptNo: 'R-26-10-5013', mrNo: '2026/000095', name: 'Mr. ZARAK KHAN', service: 'Chest X-Ray PA View', category: 'X-RAY', company: 'HOSPITAL PATIENT', amount: 1200, discount: 0, user: 'FazalKarim', date: daysAgo(0), time: '10:40:32' },
  { id: 4, receiptNo: 'R-26-10-5014', mrNo: '2026/000090', name: 'Mr. BILAL AHMED', service: 'Emergency Charges', category: 'EMERGENCY', company: 'ER Patient', amount: 2000, discount: 0, user: 'Hanzala', date: daysAgo(0), time: '02:05:20' },
  { id: 5, receiptNo: 'R-26-10-5015', mrNo: '2026/000088', name: 'Mr. ABDUL REHMAN', service: 'BMSI Card Registration', category: 'BMSI', company: 'HOSPITAL PATIENT', amount: 500, discount: 500, user: 'HIMS', date: daysAgo(0), time: '11:20:45' },
  { id: 6, receiptNo: 'R-26-10-5016', mrNo: '2026/000084', name: 'Miss HIRA NAZ', service: 'Ultrasound Abdomen', category: 'ULTRASOUND', company: 'PQT', amount: 2500, discount: 250, user: 'azizullah', date: daysAgo(0), time: '12:10:00' },
  { id: 7, receiptNo: 'R-26-10-5017', mrNo: '2026/000077', name: 'Mr. FAHAD SIDDIQUI', service: 'MRI Brain', category: 'MRI', company: 'PIA', amount: 9000, discount: 900, user: 'FazalKarim', date: daysAgo(0), time: '13:15:30' },
  { id: 8, receiptNo: 'R-26-10-4990', mrNo: '2026/000079', name: 'Miss SANA TARIQ', service: 'General Consultation', category: 'CONSULTATION', company: 'HOSPITAL PATIENT', amount: 1000, discount: 0, user: 'Hanzala', date: daysAgo(1), time: '18:05:41' },
  { id: 9, receiptNo: 'R-26-10-4950', mrNo: '2026/000070', name: 'Mrs. NASREEN BEGUM', service: 'X-Ray Knee AP/LAT', category: 'X-RAY', company: 'EFU Fazal', amount: 1400, discount: 280, user: 'UZAIR KHAN', date: daysAgo(3), time: '21:35:18' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  chevDown: ['M6 9l6 6 6-6'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  refresh: ['M20 11a8 8 0 0 0-14.5-4.5L4 8', 'M4 3v5h5', 'M4 13a8 8 0 0 0 14.5 4.5L20 16', 'M20 21v-5h-5'],
}

export { PAGE, COUNTERS, FORM_TITLE, DATE_FIELDS, TIME_FIELDS, FROM_TIME, TIME_NOTE, USERS, SELECTS, SHIFT_ALL, SHIFT_NONE, COMPANY_ALL, SHIFT_HOURS, NO_MATCH, BUTTONS, REPORT, PDF, CURRENCY, DIALOG_TEXT, TOAST, MONTHS, RECORDS, ICONS }
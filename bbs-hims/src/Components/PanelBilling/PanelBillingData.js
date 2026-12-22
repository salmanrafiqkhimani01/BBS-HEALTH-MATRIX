const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D/I.P.D REPORTS · PANEL BILLING',
  title: 'Panel Billing',
}

/* Panel bills of the selected type */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Panel'

const TYPE_LABEL = 'Type:'

const TYPES = [
  { key: 'opd', label: 'OPD' },
  { key: 'ipd', label: 'IPD' },
]

const DATE_FIELDS = [
  { name: 'fromDate', label: 'From Date:', type: 'date' },
  { name: 'toDate', label: 'To Date:', type: 'date' },
  { name: 'fromTime', label: 'From Time:', type: 'time' },
  { name: 'toTime', label: 'To Time:', type: 'time' },
]

/* Filter Panel dropdown (searchable, opens upwards like the old site) */
const PANEL = {
  label: 'Filter Panel:',
  all: 'ALL',
  options: ['ALL', 'ER Patient', 'EFU Fazal'],
  noMatch: 'No results found',
}

const SUMMARY_LABEL = 'Show Summary Only'

const BUTTONS = {
  preview: 'Preview Report',
}

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the old site's panel billing report) ---------- */
const REPORT = {
  tabTitle: { detail: 'PANEL_BILLING_REPORT', summary: 'PANEL_BILLING_SUMMARY' },
  company: 'BUSINESS BRAIN SYSTEM',
  logo: ['BBS HEALTH', 'MATRIX'],
  titles: { detail: 'PANEL BILLING REPORT', summary: 'PANEL BILLING SUMMARY' },
  fromLabel: 'From:',
  toLabel: 'To:',
  typeLabel: 'Type:',
  panelLabel: 'Panel:',
  printDateLabel: 'Print Date:',
  printTimeLabel: 'Print Time:',
  pageLabel: 'Page',
  pageOf: 'of',
  subTotal: 'Total',
  grandTotal: 'GRAND TOTAL',
  empty: 'No panel bills found for the selected filters.',
  /* width in points (empty = shares the space left) */
  detailColumns: [
    { key: 'sNo', label: 'S.No', center: true, width: 32 },
    { key: 'billNo', label: 'Bill No', width: 80 },
    { key: 'mrNo', label: 'M.R No', width: 70 },
    { key: 'name', label: 'Patient Name' },
    { key: 'panel', label: 'Panel Name', width: 100 },
    { key: 'letterNo', label: 'Letter No', width: 66 },
    { key: 'dateTime', label: 'Date/Time', dateTime: true, width: 96 },
    { key: 'amount', label: 'Amount', money: true, width: 72 },
    { key: 'discount', label: 'Discount', money: true, width: 66 },
    { key: 'net', label: 'Net Amount', money: true, width: 76 },
  ],
  summaryColumns: [
    { key: 'panel', label: 'Panel Name' },
    { key: 'count', label: 'Bills', center: true, width: 70 },
    { key: 'amount', label: 'Amount', money: true, width: 110 },
    { key: 'discount', label: 'Discount', money: true, width: 110 },
    { key: 'net', label: 'Net Amount', money: true, width: 110 },
  ],
  signatures: ['INCHARGE BILLING DEPARTMENT', 'PREPARED BY', 'HEAD OF DEPARTMENT'],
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
    stripe: [251, 248, 243],
    tint: [253, 236, 227],
  },
  sizes: { logo: 6.5, company: 15, title: 10.5, info: 8, table: 7.5, head: 7.5, sign: 8 },
  rightBlock: 120,
  signSpace: 50,
  signWidth: 160,
}

const TOAST = {
  ready: 'Report opened in a new tab',
  noData: 'No panel bills found for the selected filters',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample panel bills (date = days from today) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, type: 'opd', billNo: 'O-26-10-3721', mrNo: '2026/000095', name: 'Mr. ZARAK KHAN', panel: 'EFU Fazal', letterNo: 'EFU-1182', date: daysAgo(0), time: '09:40', amount: 2500, discount: 0 },
  { id: 2, type: 'opd', billNo: 'O-26-10-3724', mrNo: '2026/000101', name: 'Mrs. AYESHA BIBI', panel: 'EFU Fazal', letterNo: 'EFU-1185', date: daysAgo(0), time: '10:15', amount: 1800, discount: 200 },
  { id: 3, type: 'opd', billNo: 'O-26-10-3702', mrNo: '2026/000090', name: 'Mr. BILAL AHMED', panel: 'ER Patient', letterNo: '-', date: daysAgo(0), time: '11:40', amount: 3200, discount: 0 },
  { id: 4, type: 'opd', billNo: 'O-26-10-3650', mrNo: '2026/000079', name: 'Miss SANA TARIQ', panel: 'ER Patient', letterNo: '-', date: daysAgo(5), time: '14:05', amount: 1500, discount: 100 },
  { id: 5, type: 'ipd', billNo: 'I-26-10-0412', mrNo: '2026/000084', name: 'Miss HIRA NAZ', panel: 'EFU Fazal', letterNo: 'EFU-1190', date: daysAgo(0), time: '08:30', amount: 45000, discount: 2500 },
  { id: 6, type: 'ipd', billNo: 'I-26-10-0415', mrNo: '2026/000110', name: 'Mr. UMAR FAROOQ', panel: 'ER Patient', letterNo: '-', date: daysAgo(0), time: '12:20', amount: 28500, discount: 1500 },
  { id: 7, type: 'ipd', billNo: 'I-26-10-0398', mrNo: '2026/000070', name: 'Mrs. NASREEN BEGUM', panel: 'EFU Fazal', letterNo: 'EFU-1160', date: daysAgo(3), time: '16:45', amount: 62000, discount: 4000 },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  panel: ['M4 21V8l8-5 8 5v13', 'M9 21v-6h6v6', 'M10 9h4', 'M12 7v4'],
  chevDown: ['M6 9l6 6 6-6'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  check: ['M5 12l5 5L20 7'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
}

export { PAGE, COUNTERS, FORM_TITLE, TYPE_LABEL, TYPES, DATE_FIELDS, PANEL, SUMMARY_LABEL, BUTTONS, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS }
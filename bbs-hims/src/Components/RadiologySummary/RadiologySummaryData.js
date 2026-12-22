const PAGE = {
  eyebrow: 'E.H.I.M.S · RADIOLOGY REPORTS · SOONOLOGIST SUMMARY',
  title: 'Radiology Work Summary',
}

/* Reports done by all doctors (all heads) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Radiology Work Summary Statement'

/* Radiology Head dropdown (with search, like the old site). code shows in the PDF: X-RAY (4) */
const HEAD = {
  label: 'Radiology Head',
  placeholder: '-- Select Head --',
  noMatch: 'No results found',
  clear: 'Clear',
  options: [
    { name: 'X-RAY', code: 4 },
    { name: 'ULTRASOUND', code: 5 },
    { name: 'MRI', code: 6 },
    { name: 'CT-SCAN', code: 7 },
    { name: 'MAMMOGRAPHY', code: 8 },
  ],
}

const DATE_FIELDS = [
  { name: 'fromDate', label: 'From Date' },
  { name: 'toDate', label: 'To Date' },
]

const BUTTONS = {
  preview: 'Preview Doctor Work Summary',
}

const DIALOG_TEXT = {
  title: 'Head Required',
  msg: 'Please select a radiology head.',
  ok: 'OK',
}

/* ---------- PDF (Preview opens it in a new tab) ---------- */
const REPORT = {
  tabTitle: 'RADIO_SUMMARY',
  logo: ['BBS HEALTH', 'MATRIX'],
  company: 'BUSINESS BRAIN SYSTEM',
  city: 'Karachi Pakistan',
  title: 'Date Wise Radiology Doctor Work Summary',
  headLabel: 'Selected Head:',
  fromLabel: 'From:',
  toLabel: 'To:',
  columns: [
    { key: 'date', label: 'Date', align: 'center', width: 100 },
    { key: 'doctor', label: 'Reporting Doctor', align: 'left' },
    { key: 'opd', label: 'OPD', align: 'center', width: 90 },
    { key: 'total', label: 'Total', align: 'center', width: 90 },
  ],
  grandTotal: 'Grand Total',
  empty: 'No records found for the selected head and dates.',
  popupBlocked: 'Please allow pop-ups to open the report',
}

/* PDF look (A4 portrait, sizes in points). Colours follow the theme: navy, coral, cream */
const PDF = {
  format: 'a4',
  orientation: 'portrait',
  margin: 40,
  font: 'helvetica',
  colors: {
    navy: [22, 32, 46],
    coral: [194, 65, 12],
    cream: [245, 241, 234],
    line: [217, 210, 197],
    stripe: [251, 248, 243],
    muted: [107, 100, 88],
  },
  sizes: { logo: 6.5, company: 16, small: 8, title: 12, head: 10.5, info: 9, table: 9, tableHead: 9 },
}

const TOAST = {
  ready: 'Work summary opened in a new tab',
  noData: 'No records found for the selected head and dates',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample reporting work (one row per reported test; opd = 1 for O.P.D, 0 for I.P.D) ---------- */
const RECORDS = [
  { head: 'X-RAY', date: '2026-07-17', doctor: 'DR. RUKHSANA', opd: 1 },
  { head: 'X-RAY', date: '2026-07-21', doctor: 'BMSI Doctor', opd: 0 },
  { head: 'X-RAY', date: '2026-07-25', doctor: 'BMSI Doctor', opd: 1 },
  { head: 'X-RAY', date: '2026-08-12', doctor: 'BMSI Doctor', opd: 1 },
  { head: 'X-RAY', date: '2026-08-15', doctor: 'BMSI Doctor', opd: 1 },
  { head: 'X-RAY', date: '2026-08-24', doctor: 'DR. RUKHSANA', opd: 1 },
  { head: 'X-RAY', date: '2026-09-12', doctor: 'BMSI Doctor', opd: 1 },
  { head: 'X-RAY', date: '2026-09-12', doctor: 'Xray Doctor', opd: 1 },
  { head: 'X-RAY', date: '2026-10-07', doctor: 'BMSI Doctor', opd: 1 },
  { head: 'X-RAY', date: '2026-10-21', doctor: 'BMSI Doctor', opd: 0 },
  { head: 'ULTRASOUND', date: '2026-08-24', doctor: 'BMSI Doctor', opd: 1 },
  { head: 'ULTRASOUND', date: '2026-08-25', doctor: 'Xray Doctor', opd: 1 },
  { head: 'ULTRASOUND', date: '2026-09-14', doctor: 'Doctor Code 0', opd: 1 },
  { head: 'ULTRASOUND', date: '2026-09-14', doctor: 'Xray Doctor', opd: 1 },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  summary: ['M4 20V10', 'M10 20V4', 'M16 20v-7', 'M22 20H2'],
  chevDown: ['M6 9l6 6 6-6'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  pdf: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h1.5a1.5 1.5 0 0 1 0 3H9v-3z', 'M9 16v2'],
}

export { PAGE, COUNTERS, FORM_TITLE, HEAD, DATE_FIELDS, BUTTONS, DIALOG_TEXT, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS }
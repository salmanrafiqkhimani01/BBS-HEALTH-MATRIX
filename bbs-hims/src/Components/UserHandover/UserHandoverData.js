const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D REPORTS · USER HANDOVER',
  title: 'Cash Inflow / Outflow Statement',
}

/* Cash in hand of the selected patient type (Rs.) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Daily Cash Statement'

const TYPE_LABEL = 'Patient Type:'

/* code = Patient Type letter printed on the report (O / I / E / W / D) */
const TYPES = [
  { key: 'opd', label: 'O.P.D', icon: 'user', code: 'O' },
  { key: 'ipd', label: 'I.P.D', icon: 'bed', code: 'I' },
  { key: 'emergency', label: 'EMERGENCY', icon: 'ambulance', code: 'E' },
  { key: 'welfare', label: 'WELFARE', icon: 'hand', code: 'W' },
  { key: 'dental', label: 'DENTAL', icon: 'tooth', code: 'D' },
]

const FIELDS = [
  { name: 'fromDate', label: 'From Date:', type: 'date' },
  { name: 'toDate', label: 'To Date:', type: 'date' },
]

/* User Name dropdown (searchable). placeholder can't be picked */
const USER = {
  label: 'User Name:',
  placeholder: 'Select User',
  all: 'All Users',
  options: ['All Users', 'UZAIR KHAN', 'FazalKarim', 'Hanzala', 'HIMS'],
  noMatch: 'No results found',
  clear: 'Clear user',
}

const SUMMARY_LABEL = 'Summary'

const BUTTONS = {
  generate: 'Generate Report',
  clear: 'Clear',
}

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the old site's AdminHandoverDetailReport) ---------- */
const REPORT = {
  tabTitle: 'AdminHandoverDetailReport',
  company: 'BUSINESS BRAIN SYSTEM',
  logo: ['BBS HEALTH', 'MATRIX'],
  title: 'Cash Inflow / Outflow Statement',
  summaryTitle: 'Cash Inflow / Outflow Summary',
  fromLabel: 'From:',
  toLabel: 'To:',
  typeLabel: 'Patient Type:',
  dateLabel: 'Date:',
  timeLabel: 'Time:',
  pageLabel: 'Page',
  pageOf: 'of',
  grandTotal: 'Grand Total',
  empty: 'No cash entries found for the selected filters.',
  popupBlocked: 'Please allow pop-ups to open the report',
  detailColumns: [
    { key: 'sNo', label: 'S No', center: true },
    { key: 'refNo', label: 'Ref No.' },
    { key: 'date', label: 'Receipt Date', date: true, center: true },
    { key: 'time', label: 'Time', time: true, center: true },
    { key: 'service', label: 'Service', wide: true },
    { key: 'cash', label: 'Cash', money: true },
    { key: 'card', label: 'Credit Card', money: true },
    { key: 'refund', label: 'Refund', money: true },
    { key: 'drShare', label: 'Dr. Share', money: true },
    { key: 'compOpd', label: 'Comp OPD', money: true },
    { key: 'handover', label: 'Hand over', money: true },
    { key: 'cashInHand', label: 'Cash in Hand', money: true, noTotal: true },
    { key: 'user', label: 'User' },
  ],
  summaryColumns: [
    { key: 'sNo', label: 'S No', center: true },
    { key: 'user', label: 'User', wide: true },
    { key: 'count', label: 'Entries', center: true },
    { key: 'cash', label: 'Cash', money: true },
    { key: 'card', label: 'Credit Card', money: true },
    { key: 'refund', label: 'Refund', money: true },
    { key: 'drShare', label: 'Dr. Share', money: true },
    { key: 'compOpd', label: 'Comp OPD', money: true },
    { key: 'handover', label: 'Hand over', money: true },
  ],
  /* Box under the table. strong = highlighted line */
  balance: [
    { key: 'opening', label: 'Opening Balance' },
    { key: 'received', label: 'Cash Received' },
    { key: 'inflow', label: 'Total Cash Inflow', strong: true },
    { key: 'refund', label: 'Refund' },
    { key: 'drShare', label: 'Dr. Share' },
    { key: 'inHand', label: 'Cash in Hand', strong: true, dark: true },
  ],
  openingBalance: 0,
}

/* PDF look (A4 landscape, sizes in points). Colours follow the theme: navy, coral, cream */
const PDF = {
  format: 'a4',
  orientation: 'landscape',
  margin: 32,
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
  sizes: { logo: 6.5, company: 15, title: 10, range: 8.5, info: 8.5, table: 7.5, head: 7.5, page: 8 },
  balanceWidth: 250,
}

const CURRENCY = 'Rs.'

const DIALOG_TEXT = {
  title: 'Required',
  noUser: 'Please select a user.',
  ok: 'OK',
}

const TOAST = {
  ready: 'Report opened in a new tab',
  noData: 'No cash entries found for the selected filters',
  cleared: 'Form cleared',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample cash entries (date = days from today) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* cash / card = received, refund / drShare = paid out */
const RECORDS = [
  { id: 1, type: 'opd', refNo: '1010000000044', service: 'Received Cash O.P.D.#:-O-26-10-0439 and Patient name:-UZAIR KHAN', cash: 2000, card: 0, refund: 0, drShare: 0, compOpd: 0, handover: 0, user: 'HIMS', date: daysAgo(0), time: '09:42' },
  { id: 2, type: 'opd', refNo: '1010000000045', service: 'Received Cash O.P.D.#:-O-26-10-0440 and Patient name:-ZARAK KHAN', cash: 1200, card: 0, refund: 0, drShare: 0, compOpd: 0, handover: 0, user: 'UZAIR KHAN', date: daysAgo(0), time: '10:40' },
  { id: 3, type: 'opd', refNo: '1010000000002', service: 'Refund Cash O.P.D.#:-O-26-09-3700', cash: 0, card: 0, refund: 1000, drShare: 0, compOpd: 0, handover: 0, user: 'UZAIR KHAN', date: daysAgo(0), time: '11:15' },
  { id: 4, type: 'opd', refNo: '1010000000040', service: 'Received Cash O.P.D.#:-O-26-10-0438 and Patient name:-UZAIR KHAN', cash: 500, card: 0, refund: 0, drShare: 0, compOpd: 0, handover: 0, user: 'UZAIR KHAN', date: daysAgo(8), time: '19:47' },
  { id: 5, type: 'opd', refNo: '1010000000035', service: 'Received Cash O.P.D.#:-O-26-10-0437 and Patient name:-BAQI BULLAH', cash: 2030, card: 0, refund: 0, drShare: 0, compOpd: 0, handover: 0, user: 'HIMS', date: daysAgo(10), time: '13:40' },
  { id: 6, type: 'ipd', refNo: '1020000000012', service: 'Received Advance I.P.D.#:-I-26-10-0112 and Patient name:-ABDUL REHMAN', cash: 15000, card: 0, refund: 0, drShare: 0, compOpd: 0, handover: 0, user: 'FazalKarim', date: daysAgo(0), time: '08:35' },
  { id: 7, type: 'ipd', refNo: '1020000000009', service: 'Discharge Refund I.P.D.#:-I-26-10-0105', cash: 0, card: 0, refund: 3000, drShare: 0, compOpd: 0, handover: 0, user: 'FazalKarim', date: daysAgo(1), time: '17:20' },
  { id: 8, type: 'emergency', refNo: '1030000000004', service: 'Received Cash E.R.#:-E-26-10-0001 and Patient name:-BILAL AHMED', cash: 2000, card: 0, refund: 0, drShare: 0, compOpd: 0, handover: 0, user: 'Hanzala', date: daysAgo(0), time: '11:05' },
  { id: 9, type: 'welfare', refNo: '1040000000001', service: 'Received Cash W.OPD#:-W-26-10-0001 and Patient name:-UZAIR KHAN', cash: 500, card: 0, refund: 0, drShare: 0, compOpd: 0, handover: 0, user: 'HIMS', date: daysAgo(0), time: '11:20' },
  { id: 10, type: 'dental', refNo: '1050000000003', service: 'Received Cash Dental#:-O-26-10-0425 and Patient name:-AYESHA BIBI', cash: 1300, card: 0, refund: 0, drShare: 0, compOpd: 0, handover: 0, user: 'UZAIR KHAN', date: daysAgo(0), time: '10:18' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  wallet: ['M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M3 7l12-4v4', 'M16 13h.01'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11a1.5 1.5 0 1 0 0 .01'],
  ambulance: ['M3 7h11v9H3z', 'M14 10h4l3 3v3h-7', 'M7 18a2 2 0 1 0 0 .01', 'M17 18a2 2 0 1 0 0 .01', 'M8.5 9.5v4', 'M6.5 11.5h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20l4-4h5l4-3', 'M16 13l3-1 2 2-6 6H7'],
  tooth: ['M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7.5.5 3 1 6 2.5 6s2-4 4.5-4 3 4 4.5 4 2-3 2.5-6c.5-3 2-4.5 2-7.5C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z'],
  chevDown: ['M6 9l6 6 6-6'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  check: ['M5 12l5 5L20 7'],
  report: ['M6 3h9l4 4v14H6z', 'M9 12h7', 'M9 16h7', 'M9 8h3'],
  refresh: ['M20 11a8 8 0 0 0-14.5-4.5L4 8', 'M4 3v5h5', 'M4 13a8 8 0 0 0 14.5 4.5L20 16', 'M20 21v-5h-5'],
}

export { PAGE, COUNTERS, FORM_TITLE, TYPE_LABEL, TYPES, FIELDS, USER, SUMMARY_LABEL, BUTTONS, REPORT, PDF, CURRENCY, DIALOG_TEXT, TOAST, MONTHS, RECORDS, ICONS }
const PAGE = {
  eyebrow: 'E.H.I.M.S · I.P.D REPORTS · BILLING RECONCILIATION',
  title: 'Billing Reconciliation',
}

/* Net billing of all patient types (Rs.) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Daily Billing Reconciliation Statement'

const TYPE_LABEL = 'Patient Type:'

/* match = record types counted by the button */
const PATIENT_TYPES = [
  { key: 'ipd', label: 'IPD', match: ['ipd'] },
  { key: 'er', label: 'ER', match: ['er'] },
  { key: 'welfare', label: 'WELFARE', match: ['welfare'] },
  { key: 'ipdEr', label: 'IPD/ER', match: ['ipd', 'er'] },
  { key: 'per', label: 'P.ER', match: ['per'] },
  { key: 'free', label: 'FREE', match: ['free'] },
]

const FIELDS = [
  { name: 'fromDate', label: 'From Date:' },
  { name: 'toDate', label: 'To Date:' },
]

const BUTTONS = {
  generate: 'Generate Report',
}

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the old site's BILLING_RECONCILIATION) ---------- */
const REPORT = {
  tabTitle: 'BILLING_RECONCILIATION',
  company: 'BUSINESS BRAIN SYSTEM',
  logo: ['BBS HEALTH', 'MATRIX'],
  title: 'BILLING RECONCILIATION REPORT',
  fromLabel: 'From:',
  toLabel: 'To',
  dateLabel: 'Date:',
  timeLabel: 'Time:',
  pageLabel: 'Page',
  pageOf: 'of',
  grandTotal: 'Grand Total',
  empty: 'No bills found for the selected patient type and dates.',
  summaryTitle: 'SUMMARY',
  /* bracket = shown as (amount) */
  summary: [
    { key: 'refunded', label: 'Amount Refunded to Patient', bracket: true },
    { key: 'extra', label: 'Extra Amount Received From Patient' },
  ],
  finalLabel: 'Final Remaining Amount',
  /* Columns kept as on the old print. width in points (empty = shares the space left) */
  columns: [
    { key: 'sNo', label: 'S.No', width: 30 },
    { key: 'billNo', label: 'Bill/\nInvoice #', width: 82 },
    { key: 'mrNo', label: 'M.R No', width: 62 },
    { key: 'admNo', label: 'Adm #.', width: 66 },
    { key: 'name', label: 'Patient Name' },
    { key: 'doa', label: 'D.O.A', date: true, width: 58 },
    { key: 'bill', label: 'Bill\nAmount', money: true, width: 58 },
    { key: 'discount', label: 'Discount\nAmount', money: true, width: 58 },
    { key: 'netBilling', label: 'Net\nBilling', money: true, width: 58 },
    { key: 'advance', label: 'Adjust\nAdvanced', money: true, width: 58 },
    { key: 'refund', label: 'Refund\nAmount', money: true, bracket: true, width: 58 },
    { key: 'net', label: 'Net\nAmount', money: true, signed: true, width: 64 },
  ],
  signatures: ['Cashier', 'Billing Incharge', 'Admin: IUH', 'Head of Department'],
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
  sizes: { logo: 6.5, company: 17, title: 11, info: 8, table: 7.5, head: 7.5, block: 9.5, sign: 8.5 },
  rightBlock: 130,
  summaryLeft: 60,
  summaryWidth: 330,
  summaryHeight: 110,
  signSpace: 50,
  signWidth: 140,
}

const CURRENCY = 'Rs.'

const TOAST = {
  ready: 'Report opened in a new tab',
  noData: 'No bills found for the selected patient type and dates',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample bills (date = days from today). Net Amount = Net Billing - Adjust Advanced + Refund ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, type: 'ipd', billNo: 'IPDB-2026/000874', mrNo: '2026/000084', admNo: 'I-2026/000003', name: 'Mr. ABC', doa: daysAgo(19), bill: 3000, discount: 0, netBilling: 0, advance: 10000, refund: 9000, date: daysAgo(0) },
  { id: 2, type: 'ipd', billNo: '1010000000041', mrNo: '2026/000033', admNo: 'I-2026/000005', name: 'Mr. ABC', doa: daysAgo(16), bill: 5050, discount: 0, netBilling: 4040, advance: 20000, refund: 4950, date: daysAgo(0) },
  { id: 3, type: 'ipd', billNo: 'IPDB-2026/000873', mrNo: '2026/000083', admNo: 'I-2026/000002', name: 'Mr. WASEEM', doa: daysAgo(20), bill: 7050, discount: 0, netBilling: 6050, advance: 5000, refund: 0, date: daysAgo(0) },
  { id: 4, type: 'er', billNo: 'IPDB-2026/000880', mrNo: '2026/000090', admNo: 'I-2026/000010', name: 'Mr. BILAL AHMED', doa: daysAgo(1), bill: 12000, discount: 1000, netBilling: 11000, advance: 10000, refund: 0, date: daysAgo(0) },
  { id: 5, type: 'welfare', billNo: 'IPDB-2026/000878', mrNo: '2026/000070', admNo: 'I-2026/000005', name: 'Mrs. NASREEN BEGUM', doa: daysAgo(3), bill: 18000, discount: 18000, netBilling: 0, advance: 0, refund: 0, date: daysAgo(0) },
  { id: 6, type: 'per', billNo: 'IPDB-2026/000879', mrNo: '2026/000114', admNo: 'I-2026/000011', name: 'Baby of SAIMA', doa: daysAgo(2), bill: 4500, discount: 500, netBilling: 4000, advance: 2500, refund: 0, date: daysAgo(0) },
  { id: 7, type: 'free', billNo: 'IPDB-2026/000877', mrNo: '2026/000110', admNo: 'I-2026/000009', name: 'Mr. UMAR FAROOQ', doa: daysAgo(4), bill: 6000, discount: 6000, netBilling: 0, advance: 0, refund: 0, date: daysAgo(0) },
  { id: 8, type: 'ipd', billNo: 'IPDB-2026/000860', mrNo: '2026/000061', admNo: 'I-2026/000004', name: 'Mr. HAMZA ALI', doa: daysAgo(40), bill: 45000, discount: 2000, netBilling: 43000, advance: 20000, refund: 0, date: daysAgo(33) },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  scale: ['M12 3v18', 'M7 21h10', 'M4 7h16', 'M4 7l-2 6a3 3 0 0 0 4 0z', 'M20 7l-2 6a3 3 0 0 0 4 0z'],
  report: ['M6 3h9l4 4v14H6z', 'M9 12h7', 'M9 16h7', 'M9 8h3'],
}

export { PAGE, COUNTERS, FORM_TITLE, TYPE_LABEL, PATIENT_TYPES, FIELDS, BUTTONS, REPORT, PDF, CURRENCY, TOAST, MONTHS, RECORDS, ICONS }
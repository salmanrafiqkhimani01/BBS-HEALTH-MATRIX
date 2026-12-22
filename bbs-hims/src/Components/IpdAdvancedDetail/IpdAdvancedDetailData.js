const PAGE = {
  eyebrow: 'E.H.I.M.S · I.P.D REPORTS · IPD ADVANCED DETAIL',
  title: 'I.P.D Patient Advanced',
}

/* Amount received for the selected patient type (Rs.) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Advanced Detail'

const PATIENT_LABEL = 'Patient Type'

const PATIENT_TYPES = [
  { key: 'look', label: 'IPD LOOK', icon: 'bed' },
  { key: 'er', label: 'IPD ER', icon: 'ambulance' },
  { key: 'welfare', label: 'IPD WELFARE', icon: 'hand' },
]

/* Bill Type buttons change with the Patient Type (as on the old site) */
const BILL_LABEL = 'Bill Type'

const BILL_ALL = 'all'

const BILL_TYPES = {
  look: [
    { key: 'all', label: 'ALL', icon: 'check' },
    { key: 'none', label: 'NONE', icon: 'minus' },
    { key: 'advanced', label: 'ADVANCED', icon: 'cash' },
    { key: 'late', label: 'LATE/OUTSTANDING BILL', icon: 'clock' },
    { key: 'final', label: 'FINAL BILL/PAYMENT', icon: 'bill' },
  ],
  er: [
    { key: 'all', label: 'ALL', icon: 'check' },
    { key: 'none', label: 'NONE', icon: 'minus' },
    { key: 'advanced', label: 'ADVANCED', icon: 'cash' },
    { key: 'late', label: 'LATE/OUTSTANDING BILL', icon: 'clock' },
    { key: 'final', label: 'FINAL BILL/PAYMENT', icon: 'bill' },
  ],
  welfare: [
    { key: 'all', label: 'ALL', icon: 'check' },
    { key: 'advanced', label: 'ADVANCED', icon: 'cash' },
    { key: 'late', label: 'LATE/OUTSTANDING BILL', icon: 'clock' },
    { key: 'final', label: 'FINAL BILL/PAYMENT', icon: 'bill' },
    { key: 'free', label: 'FREE', icon: 'gift' },
    { key: 'per', label: 'P.ER (PEADS EMERGENCY)', icon: 'child' },
  ],
}

/* User Name dropdown (searchable). placeholder can't be picked */
const USER = {
  label: 'User Name',
  placeholder: 'Select User',
  all: 'All Users',
  options: ['All Users', 'UZAIR KHAN', 'FazalKarim', 'Hanzala', 'HIMS'],
  noMatch: 'No results found',
  clear: 'Clear user',
}

/* FROM / TO boxes. From Time starts at 12:00 AM, To Time at the current time */
const RANGE = [
  { title: 'FROM', icon: 'calendar', date: 'fromDate', time: 'fromTime' },
  { title: 'TO', icon: 'calendarCheck', date: 'toDate', time: 'toTime' },
]

const RANGE_LABELS = { date: 'Date', time: 'Time' }

const FROM_TIME = '00:00'

const BUTTONS = {
  preview: 'Preview Payment Report',
}

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the old site's ADVANCED_BILLING_REPORT) ---------- */
const REPORT = {
  tabTitle: 'ADVANCED_BILLING_REPORT',
  company: 'BUSINESS BRAIN SYSTEM',
  city: 'Karachi Pakistan',
  logo: ['BBS HEALTH', 'MATRIX'],
  title: 'PATIENT ADVANCE / PAYMENT DETAIL',
  fromLabel: 'From:',
  toLabel: 'To:',
  paymentTypeLabel: 'Payment Type:',
  printedLabel: 'Printed:',
  pageLabel: 'Page',
  pageOf: 'of',
  grandTotal: 'Grand Total',
  empty: 'No payments found for the selected filters.',
  /* Bill type names as printed on the old report */
  paymentNames: {
    all: 'ALL',
    none: 'None',
    advanced: 'Advanced',
    late: 'Late/Outstanding Bill',
    final: 'Final Bill/Payment',
    free: 'Free',
    per: 'P.ER (Peads Emergency)',
  },
  /* width in points (empty = shares the space left), align default = center */
  columns: [
    { key: 'sNo', label: 'S.No', width: 28 },
    { key: 'receiptNo', label: 'Receipt No', width: 66 },
    { key: 'mrNo', label: 'M.R. No', width: 52 },
    { key: 'ipdNo', label: 'IPD No', width: 56 },
    { key: 'date', label: 'P.Date', date: true, width: 58 },
    { key: 'name', label: 'Patient Name', align: 'left' },
    { key: 'amount', label: 'Amount', money: true, align: 'right', width: 60 },
    { key: 'billType', label: 'Payment Type', width: 74 },
    { key: 'status', label: 'Status', width: 66 },
  ],
  signatures: ['Cashier', 'Billing Incharge', 'Head of Department'],
  popupBlocked: 'Please allow pop-ups to open the report',
}

/* PDF look (A4 portrait, sizes in points). Colours follow the theme: navy, coral, cream */
const PDF = {
  format: 'a4',
  orientation: 'portrait',
  margin: 22,
  font: 'helvetica',
  colors: {
    navy: [22, 32, 46],
    coral: [194, 65, 12],
    cream: [245, 241, 234],
    line: [217, 210, 197],
    muted: [107, 100, 88],
  },
  sizes: { logo: 6.5, company: 17, city: 9, title: 10, info: 7.5, table: 7, head: 7, sign: 9, page: 7.5 },
  signWidth: 120,
  signSpace: 70,
}

/* Bill types counted as Outstanding (all others are Received) */
const OUTSTANDING_TYPES = ['late']

const CURRENCY = 'Rs.'

const DIALOG_TEXT = {
  title: 'Required',
  noUser: 'Please select a user.',
  ok: 'OK',
}

const TOAST = {
  ready: 'Report opened in a new tab',
  noData: 'No payments found for the selected filters',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample payments (date = days from today) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, patientType: 'look', billType: 'advanced', receiptNo: '1010000000050', ipdNo: 'I-2026/000008', mrNo: '2026/000106', name: 'HUSAIN', ward: 'Gen Surgery', amount: 15000, status: 'Admitted', user: 'HIMS', date: daysAgo(0), time: '09:20' },
  { id: 2, patientType: 'look', billType: 'final', receiptNo: '1010000000051', ipdNo: 'I-2026/000007', mrNo: '2026/000110', name: 'UZAIR KHAN', ward: 'Gen Surgery', amount: 42000, status: 'Normal Discharge', user: 'UZAIR KHAN', date: daysAgo(0), time: '12:40' },
  { id: 3, patientType: 'look', billType: 'late', receiptNo: '1010000000052', ipdNo: 'I-2026/000006', mrNo: '2026/000088', name: 'Mr. ABDUL REHMAN', ward: 'CCU', amount: 8500, status: 'Normal Discharge', user: 'FazalKarim', date: daysAgo(0), time: '11:05' },
  { id: 4, patientType: 'look', billType: 'none', receiptNo: '1010000000053', ipdNo: 'I-2026/000009', mrNo: '2026/000112', name: 'Mr. KASHIF ALI', ward: 'Medical Ward', amount: 0, status: 'Admitted', user: 'HIMS', date: daysAgo(0), time: '10:10' },
  { id: 5, patientType: 'er', billType: 'advanced', receiptNo: '1030000000005', ipdNo: 'I-2026/000010', mrNo: '2026/000090', name: 'Mr. BILAL AHMED', ward: 'Emergency', amount: 10000, status: 'Admitted', user: 'Hanzala', date: daysAgo(0), time: '08:15' },
  { id: 6, patientType: 'welfare', billType: 'free', receiptNo: '1040000000002', ipdNo: 'I-2026/000005', mrNo: '2026/000070', name: 'Mrs. NASREEN BEGUM', ward: 'Medical Ward', amount: 0, status: 'Normal Discharge', user: 'HIMS', date: daysAgo(0), time: '09:45' },
  { id: 7, patientType: 'welfare', billType: 'per', receiptNo: '1040000000003', ipdNo: 'I-2026/000011', mrNo: '2026/000114', name: 'Baby of SAIMA', ward: 'Peads Emergency', amount: 2500, status: 'Admitted', user: 'FazalKarim', date: daysAgo(0), time: '13:30' },
  { id: 8, patientType: 'look', billType: 'advanced', receiptNo: '1010000000049', ipdNo: 'I-2026/000004', mrNo: '2026/000061', name: 'Mr. HAMZA ALI', ward: 'Ortho Ward', amount: 20000, status: 'Normal Discharge', user: 'UZAIR KHAN', date: daysAgo(6), time: '16:25' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  wallet: ['M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M3 7l12-4v4', 'M16 13h.01'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11a1.5 1.5 0 1 0 0 .01'],
  ambulance: ['M3 7h11v9H3z', 'M14 10h4l3 3v3h-7', 'M7 18a2 2 0 1 0 0 .01', 'M17 18a2 2 0 1 0 0 .01', 'M8.5 9.5v4', 'M6.5 11.5h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20l4-4h5l4-3', 'M16 13l3-1 2 2-6 6H7'],
  check: ['M5 12l5 5L20 7'],
  minus: ['M5 12h14'],
  cash: ['M3 6h18v12H3z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M6 9v.01', 'M18 15v.01'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  bill: ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M9 13h6', 'M9 17h4'],
  gift: ['M3 9h18v4H3z', 'M5 13v8h14v-8', 'M12 9v12', 'M12 9c-2-4-6-4-6-1s6 1 6 1z', 'M12 9c2-4 6-4 6-1s-6 1-6 1z'],
  child: ['M12 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', 'M8 10h8l-1 6h-6z', 'M10 16v5', 'M14 16v5'],
  chevDown: ['M6 9l6 6 6-6'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  calendar: ['M4 6h16v15H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  calendarCheck: ['M4 6h16v15H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4', 'M9 15l2 2 4-4'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
}

export { PAGE, COUNTERS, FORM_TITLE, PATIENT_LABEL, PATIENT_TYPES, BILL_LABEL, BILL_ALL, BILL_TYPES, USER, RANGE, RANGE_LABELS, FROM_TIME, BUTTONS, REPORT, PDF, OUTSTANDING_TYPES, CURRENCY, DIALOG_TEXT, TOAST, MONTHS, RECORDS, ICONS }
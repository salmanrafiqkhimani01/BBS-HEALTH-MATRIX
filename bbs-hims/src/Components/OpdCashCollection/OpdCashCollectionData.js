const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D REPORTS · O.P.D CASH COLLECTION',
  title: 'O.P.D Cash Collection',
}

/* Net collection of the selected type (Rs.) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Cash Collection Summaries'

/* Type switch (key = record type, 'all' shows every record) */
const TYPES = [
  { key: 'all', label: 'ALL', icon: 'list' },
  { key: 'opd', label: 'OPD', icon: 'user' },
  { key: 'emergency', label: 'EMERGENCY', icon: 'ambulance' },
  { key: 'welfare', label: 'WELFARE', icon: 'hand' },
  { key: 'dental', label: 'DENTAL', icon: 'tooth' },
]

/* From Time starts at 12:00 AM, To Time starts at the current time */
const FIELDS = [
  { name: 'fromDate', label: 'From Date:', type: 'date' },
  { name: 'toDate', label: 'To Date:', type: 'date' },
  { name: 'fromTime', label: 'From Time:', type: 'time' },
  { name: 'toTime', label: 'To Time:', type: 'time' },
]

const FROM_TIME = '00:00'

/* Filter Name dropdown (searchable) */
const FILTER = {
  label: 'Filter Name:',
  all: 'ALL',
  options: ['ALL', 'BMSI', 'EMERGENCY', 'CONSULTATION', 'X-RAY', 'ULTRASOUND'],
  noMatch: 'No results found',
}

const SUMMARY_LABEL = 'Summary Only'

const BUTTONS = {
  preview: 'Preview',
}

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the old site) ---------- */
const REPORT = {
  tabTitle: 'OPD_CASH_DETAIL_REPORT',
  company: 'BUSINESS BRAIN SYSTEM',
  logo: ['BBS HEALTH', 'MATRIX'],
  titles: {
    all: 'MAIN OPD CASH COLLECTION SUMMARY REPORT',
    opd: 'OPD CASH COLLECTION SUMMARY REPORT',
    emergency: 'EMERGENCY CASH COLLECTION SUMMARY REPORT',
    welfare: 'WELFARE CASH COLLECTION SUMMARY REPORT',
    dental: 'DENTAL CASH COLLECTION SUMMARY REPORT',
  },
  fromLabel: 'From:',
  toLabel: 'To',
  dateLabel: 'Date:',
  timeLabel: 'Time:',
  pageLabel: 'Page',
  pageOf: 'of',
  grandTotal: 'Grand Total',
  totalAmount: 'Total Amount',
  empty: 'No collection found for the selected range.',
  popupBlocked: 'Please allow pop-ups to open the report',
  signatures: ['Prepared By', 'Checked By', 'Approved By'],
  detailColumns: [
    { key: 'sNo', label: 'S.NO', center: true },
    { key: 'mrNo', label: 'M.R.NO', center: true },
    { key: 'opdNo', label: 'O.P.D No', center: true },
    { key: 'name', label: 'PATIENTS NAME' },
    { key: 'opdDate', label: 'OPD DATE', date: true, center: true },
    { key: 'visitDate', label: 'VISIT DATE', date: true, center: true },
    { key: 'invNo', label: 'INV.NO', center: true },
    { key: 'status', label: 'STATUS', center: true },
    { key: 'amount', label: 'AMOUNT', money: true },
  ],
  summaryColumns: [
    { key: 'sNo', label: 'S.NO', center: true },
    { key: 'head', label: 'FILTER NAME' },
    { key: 'count', label: 'RECEIPTS', center: true },
    { key: 'amount', label: 'AMOUNT', money: true },
  ],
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
    muted: [107, 100, 88],
  },
  sizes: { logo: 6.5, company: 14, title: 9.5, range: 9, info: 8.5, table: 8, head: 8, sign: 9 },
  totalWidth: 210,
  signGap: 70,
}

const CURRENCY = 'Rs.'

const TOAST = {
  noData: 'No collection found for the selected range',
  ready: 'Report opened in a new tab',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample receipts (date = days from today, status = Cash | Refund) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, type: 'opd', mrNo: '2026/000095', opdNo: 'O-26-10-0421', name: 'MR. ZARAK KHAN', head: 'CONSULTATION', opdDate: '', invNo: '1010000000021', status: 'Cash', amount: 1000, date: daysAgo(0), time: '09:42' },
  { id: 2, type: 'dental', mrNo: '2026/000101', opdNo: 'O-26-10-0425', name: 'MR. UZAIR KHAN', head: 'CONSULTATION', opdDate: '', invNo: '1010000000025', status: 'Cash', amount: 1500, date: daysAgo(0), time: '10:18' },
  { id: 3, type: 'opd', mrNo: '2026/000095', opdNo: 'O-26-10-0422', name: 'MR. ZARAK KHAN', head: 'X-RAY', opdDate: '', invNo: '1010000000022', status: 'Cash', amount: 1200, date: daysAgo(0), time: '10:40' },
  { id: 4, type: 'emergency', mrNo: '2026/000090', opdNo: 'O-26-10-0430', name: 'MR. ZARK', head: 'EMERGENCY', opdDate: '', invNo: '1010000000030', status: 'Cash', amount: 2000, date: daysAgo(0), time: '11:05' },
  { id: 5, type: 'welfare', mrNo: '2026/000110', opdNo: 'W-26-10-0001', name: 'MR. UZAIR KHAN', head: 'BMSI', opdDate: '', invNo: '1010000000043', status: 'Cash', amount: 500, date: daysAgo(0), time: '11:20' },
  { id: 6, type: 'opd', mrNo: '2026/000081', opdNo: 'O-26-09-3700', name: 'MR. TEST', head: 'CONSULTATION', opdDate: daysAgo(1), invNo: '1010000000002', status: 'Refund', amount: -1000, date: daysAgo(1), time: '12:30' },
  { id: 7, type: 'opd', mrNo: '2026/000084', opdNo: 'O-26-10-0263', name: 'MR. MUHAMMAD SHAREEF', head: 'ULTRASOUND', opdDate: '', invNo: '1010000000019', status: 'Cash', amount: 2500, date: daysAgo(1), time: '13:10' },
  { id: 8, type: 'emergency', mrNo: '2026/000077', opdNo: 'O-26-10-0431', name: 'MR. SOHAIL', head: 'X-RAY', opdDate: '', invNo: '1010000000031', status: 'Cash', amount: 1000, date: daysAgo(4), time: '22:35' },
  { id: 9, type: 'welfare', mrNo: '2026/000070', opdNo: 'W-26-10-0002', name: 'MR. HANZALA', head: 'CONSULTATION', opdDate: '', invNo: '1010000000032', status: 'Cash', amount: 720, date: daysAgo(9), time: '10:52' },
  { id: 10, type: 'dental', mrNo: '2026/000061', opdNo: 'O-26-09-0412', name: 'MR. BAQI', head: 'X-RAY', opdDate: '', invNo: '1010000000036', status: 'Cash', amount: 1800, date: daysAgo(30), time: '16:30' },
  { id: 11, type: 'opd', mrNo: '2026/000055', opdNo: 'O-26-08-0388', name: 'MR. SALMAN', head: 'ULTRASOUND', opdDate: '', invNo: '1010000000011', status: 'Cash', amount: 2500, date: daysAgo(70), time: '12:15' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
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

export { PAGE, COUNTERS, FORM_TITLE, TYPES, FIELDS, FROM_TIME, FILTER, SUMMARY_LABEL, BUTTONS, REPORT, PDF, CURRENCY, TOAST, MONTHS, RECORDS, ICONS }
const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D/I.P.D REPORTS · REFUND REPORT',
  title: 'Refund Report',
}

/* Refund amount of the selected type (Rs.) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Refund Report Filters'

/* Type switch. key 'all' = every type */
const TYPES = [
  { key: 'all', label: 'ALL', icon: 'layers' },
  { key: 'opd', label: 'O.P.D', icon: 'user' },
  { key: 'ipd', label: 'I.P.D', icon: 'bed' },
  { key: 'emergency', label: 'EMERGENCY', icon: 'ambulance' },
  { key: 'welfare', label: 'WELFARE', icon: 'hand' },
  { key: 'dental', label: 'DENTAL', icon: 'tooth' },
]

/* From and To start today */
const FIELDS = [
  { name: 'fromDate', label: 'From Date' },
  { name: 'toDate', label: 'To Date' },
]

const BUTTONS = {
  reset: 'Reset',
  preview: 'Report Preview',
}

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the old site's REFUND_REPORT) ---------- */
const REPORT = {
  tabTitle: 'REFUND_REPORT',
  company: 'BUSINESS BRAIN SYSTEM',
  logo: ['BBS HEALTH', 'MATRIX'],
  title: 'Refund Patient Report',
  fromLabel: 'From:',
  toLabel: 'To:',
  grandTotal: 'GRAND TOTAL',
  doctorPrefix: 'Dr.',
  empty: 'No refunds found for the selected filters.',
  /* width in points (empty = shares the space left). align default = left */
  columns: [
    { key: 'sNo', label: 'S.No', align: 'center', width: 28 },
    { key: 'receiptNo', label: 'Receipt No', width: 52 },
    { key: 'patientNo', label: 'Patient No', width: 58 },
    { key: 'mrNo', label: 'MR No', width: 50 },
    { key: 'name', label: 'Patient Name' },
    { key: 'amount', label: 'Amount', money: true, width: 52 },
    { key: 'user', label: 'User', width: 54 },
    { key: 'date', label: 'Date', width: 48 },
    { key: 'remarks', label: 'Remarks', width: 62 },
    { key: 'doctor', label: 'Doctor', width: 58 },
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
    tint: [253, 236, 227],
  },
  sizes: { logo: 6.5, company: 17, title: 9.5, info: 9, table: 7, head: 7.5 },
}

const CURRENCY = 'Rs.'

const TOAST = {
  ready: 'Report opened in a new tab',
  noData: 'No refunds found for the selected filters',
  reset: 'Filters reset',
}

/* ---------- Sample refunds (date = days from today, type = TYPES key, doctor '' = none) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, type: 'ipd', receiptNo: '1010000000009', patientNo: 'I-2026/000003', mrNo: '2026/000084', name: 'MR. ABC S/O DEF', amount: 9000, user: 'UZAIR KHAN', date: daysAgo(0), remarks: 'Slip Cancel sadsad', doctor: '' },
  { id: 2, type: 'ipd', receiptNo: '1010000000040', patientNo: 'I-2026/000005', mrNo: '2026/000033', name: 'MR. ABC S/O XYZ', amount: 0, user: 'UZAIR KHAN', date: daysAgo(0), remarks: 'Slip Cancel DSFDSFDS', doctor: '' },
  { id: 3, type: 'ipd', receiptNo: '1010000000041', patientNo: 'I-2026/000005', mrNo: '2026/000033', name: 'MR. ABC S/O XYZ', amount: 4950, user: 'UZAIR KHAN', date: daysAgo(0), remarks: 'Slip Cancel DSFDSFDS', doctor: '' },
  { id: 4, type: 'opd', receiptNo: '1010000000002', patientNo: 'O-26-09-3700', mrNo: '2026/000081', name: 'MR. TEST S/O KHAN', amount: 1000, user: 'UZAIR KHAN', date: daysAgo(0), remarks: 'Slip Cancel DSFDSFDSFDSF', doctor: 'NAEEM LAGHARI' },
  { id: 5, type: 'welfare', receiptNo: '1010000000005', patientNo: 'W-2026/000001', mrNo: '2026/000082', name: 'MR. REWQERERWERW S/O TRETRWERWERW', amount: 71500, user: 'UZAIR KHAN', date: daysAgo(1), remarks: 'Slip Cancel fdsfdsfdsf', doctor: '' },
  { id: 6, type: 'welfare', receiptNo: '1010000000007', patientNo: 'W-2026/000001', mrNo: '2026/000082', name: 'MR. REWQERERWERW S/O TRETRWERWERW', amount: 1325, user: 'UZAIR KHAN', date: daysAgo(1), remarks: 'Slip Cancel fdsfdsfdsf', doctor: '' },
  { id: 7, type: 'welfare', receiptNo: '1010000000015', patientNo: 'W-2026/000002', mrNo: '2026/000089', name: 'MR. WASEEM S/O DILDAR', amount: 2000, user: 'UZAIR KHAN', date: daysAgo(3), remarks: 'Slip Cancel adv', doctor: '' },
  { id: 8, type: 'emergency', receiptNo: '1010000000044', patientNo: 'E-26-10-0001', mrNo: '2026/000110', name: 'MR. UZAIR KHAN S/O ARIF KHAN', amount: 50, user: 'HIMS', date: daysAgo(0), remarks: 'Wrong Service', doctor: 'SELF' },
  { id: 9, type: 'dental', receiptNo: '1010000000046', patientNo: 'O-26-10-0429', mrNo: '2026/000100', name: 'MR. DSFDSFDSFDS S/O FDSFDSFDSF', amount: 1000, user: 'HIMS', date: daysAgo(0), remarks: 'Slip Cancel', doctor: 'FIDA HUSSAIN SHAIKH (PROF)' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  refund: ['M9 14L4 9l5-5', 'M4 9h10.5a5.5 5.5 0 0 1 0 11H11'],
  layers: ['M12 3l9 5-9 5-9-5z', 'M3 13l9 5 9-5', 'M3 17l9 5 9-5'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11a1.5 1.5 0 1 0 0 .01'],
  ambulance: ['M3 7h11v9H3z', 'M14 10h4l3 3v3h-7', 'M7 18a2 2 0 1 0 0 .01', 'M17 18a2 2 0 1 0 0 .01', 'M8.5 9.5v4', 'M6.5 11.5h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20l4-4h5l4-3', 'M16 13l3-1 2 2-6 6H7'],
  tooth: ['M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7.5.5 3 1 6 2.5 6s2-4 4.5-4 3 4 4.5 4 2-3 2.5-6c.5-3 2-4.5 2-7.5C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z'],
  reset: ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
}

export { PAGE, COUNTERS, FORM_TITLE, TYPES, FIELDS, BUTTONS, REPORT, PDF, CURRENCY, TOAST, RECORDS, ICONS }
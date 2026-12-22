const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D REPORTS · USER CASH REPORT',
  title: 'User Cash Inflow / Outflow Statement',
}

/* Net cash (inflow - outflow) of all users (Rs.) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Daily Cash Statement'

/* From Time starts at 12:00:00 AM, To Time starts at the current time */
const FIELDS = [
  { name: 'fromDate', label: 'From Date:', type: 'date' },
  { name: 'toDate', label: 'To Date:', type: 'date' },
  { name: 'fromTime', label: 'From Time:', type: 'time' },
  { name: 'toTime', label: 'To Time:', type: 'time' },
]

const FROM_TIME = '00:00:00'

/* Users multi-select. Picking "All Users" removes the others and the other way round */
const USERS = {
  label: 'Users:',
  placeholder: 'Select users',
  all: 'All Users',
  options: ['All Users', 'UZAIR KHAN', 'FazalKarim', 'Hanzala', 'HIMS', 'azizullah'],
  noMatch: 'No results found',
  remove: 'Remove',
}

const BUTTONS = {
  print: 'Preview Report',
  clear: 'Clear',
}

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the other old-site reports) ---------- */
const REPORT = {
  tabTitle: 'USER_CASH_REPORT',
  company: 'BUSINESS BRAIN SYSTEM',
  city: 'Karachi Pakistan',
  logo: ['BBS HEALTH', 'MATRIX'],
  title: 'User Cash Inflow / Outflow Statement',
  fromLabel: 'From:',
  toLabel: 'To:',
  usersLabel: 'Users:',
  dateLabel: 'Print Date:',
  timeLabel: 'Print Time:',
  pageLabel: 'Page',
  pageOf: 'of',
  total: 'TOTAL',
  empty: 'No cash entries found for the selected users.',
  popupBlocked: 'Please allow pop-ups to open the report',
  summaryTitle: 'USER SUMMARY',
  detailTitle: 'CASH ENTRIES',
  summaryColumns: [
    { key: 'sNo', label: 'S.No', align: 'center' },
    { key: 'user', label: 'User Name' },
    { key: 'count', label: 'Entries', align: 'center' },
    { key: 'inflow', label: 'Inflow', money: true },
    { key: 'outflow', label: 'Outflow', money: true },
    { key: 'net', label: 'Net Cash', money: true },
  ],
  detailColumns: [
    { key: 'sNo', label: 'S.No', align: 'center' },
    { key: 'voucherNo', label: 'Voucher No' },
    { key: 'mrNo', label: 'M.R No' },
    { key: 'name', label: 'Patient Name' },
    { key: 'description', label: 'Description' },
    { key: 'inflow', label: 'Inflow', money: true },
    { key: 'outflow', label: 'Outflow', money: true },
    { key: 'user', label: 'User' },
    { key: 'dateTime', label: 'Date/Time', dateTime: true },
  ],
  /* Box under the tables. dark = highlighted line */
  balance: [
    { key: 'inflow', label: 'Cash Inflow' },
    { key: 'outflow', label: 'Cash Outflow' },
    { key: 'net', label: 'Cash in Hand', dark: true },
  ],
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
  sizes: { logo: 6.5, company: 15, city: 8.5, title: 10, range: 8.5, info: 8, table: 7.5, head: 7.5, block: 9 },
  balanceWidth: 230,
}

const CURRENCY = 'Rs.'

const DIALOG_TEXT = {
  title: 'Required',
  noUser: 'Please select at least one user.',
  ok: 'OK',
}

const TOAST = {
  ready: 'Report opened in a new tab',
  noData: 'No cash entries found for the selected users',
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

const RECORDS = [
  { id: 1, voucherNo: 'CV-26-10-7101', mrNo: '2026/000095', name: 'Mr. ZARAK KHAN', description: 'Consultation Fee', inflow: 1000, outflow: 0, user: 'HIMS', date: daysAgo(0), time: '09:42:10' },
  { id: 2, voucherNo: 'CV-26-10-7102', mrNo: '2026/000095', name: 'Mr. ZARAK KHAN', description: 'Chest X-Ray PA View', inflow: 1200, outflow: 0, user: 'UZAIR KHAN', date: daysAgo(0), time: '10:40:32' },
  { id: 3, voucherNo: 'RV-26-10-0210', mrNo: '2026/000084', name: 'Miss HIRA NAZ', description: 'Refund - Ultrasound', inflow: 0, outflow: 2500, user: 'HIMS', date: daysAgo(0), time: '11:15:05' },
  { id: 4, voucherNo: 'CV-26-10-7103', mrNo: '2026/000088', name: 'Mr. ABDUL REHMAN', description: 'Admission Advance', inflow: 15000, outflow: 0, user: 'FazalKarim', date: daysAgo(0), time: '08:35:44' },
  { id: 5, voucherNo: 'CV-26-10-7104', mrNo: '2026/000090', name: 'Mr. BILAL AHMED', description: 'Emergency Charges', inflow: 2000, outflow: 0, user: 'Hanzala', date: daysAgo(0), time: '11:05:20' },
  { id: 6, voucherNo: 'CV-26-10-7105', mrNo: '2026/000101', name: 'Mrs. AYESHA BIBI', description: 'Dental Consultation', inflow: 1300, outflow: 0, user: 'azizullah', date: daysAgo(0), time: '10:18:02' },
  { id: 7, voucherNo: 'RV-26-10-0205', mrNo: '2026/000070', name: 'Mrs. NASREEN BEGUM', description: 'Discharge Refund', inflow: 0, outflow: 3000, user: 'FazalKarim', date: daysAgo(1), time: '17:20:00' },
  { id: 8, voucherNo: 'CV-26-10-6980', mrNo: '2026/000079', name: 'Miss SANA TARIQ', description: 'Consultation Fee', inflow: 1000, outflow: 0, user: 'Hanzala', date: daysAgo(5), time: '14:05:41' },
  { id: 9, voucherNo: 'CV-26-09-6400', mrNo: '2026/000077', name: 'Mr. FAHAD SIDDIQUI', description: 'X-Ray Left Wrist', inflow: 1000, outflow: 0, user: 'azizullah', date: daysAgo(32), time: '22:35:18' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  wallet: ['M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M3 7l12-4v4', 'M16 13h.01'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  refresh: ['M20 11a8 8 0 0 0-14.5-4.5L4 8', 'M4 3v5h5', 'M4 13a8 8 0 0 0 14.5 4.5L20 16', 'M20 21v-5h-5'],
}

export { PAGE, COUNTERS, FORM_TITLE, FIELDS, FROM_TIME, USERS, BUTTONS, REPORT, PDF, CURRENCY, DIALOG_TEXT, TOAST, MONTHS, RECORDS, ICONS }
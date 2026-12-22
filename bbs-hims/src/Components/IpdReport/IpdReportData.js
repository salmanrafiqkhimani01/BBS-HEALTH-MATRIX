const PAGE = {
  eyebrow: 'E.H.I.M.S · I.P.D REPORTS · I.P.D REPORT',
  title: 'I.P.D Registration Record',
}

/* Counted from the records of the selected type */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Type switch (key = record type, 'all' shows every record) */
const TYPES = [
  { key: 'all', label: 'ALL', icon: 'user' },
  { key: 'ipd', label: 'IPD', icon: 'user' },
  { key: 'er', label: 'ER', icon: 'ambulance' },
  { key: 'welfare', label: 'WELFARE', icon: 'hand' },
  { key: 'dental', label: 'DENTAL', icon: 'tooth' },
]

const FILTER_TITLE = 'Report Type'

/* Default time range = the whole day (12:00:00 AM to 11:59:59 PM) */
const FIELDS = [
  { name: 'fromDate', label: 'From Date', type: 'date' },
  { name: 'fromTime', label: 'From Time', type: 'time' },
  { name: 'toDate', label: 'To Date', type: 'date' },
  { name: 'toTime', label: 'To Time', type: 'time' },
]

const DEFAULT_TIMES = { fromTime: '00:00:00', toTime: '23:59:59' }

const SEARCH_LABEL = 'Search'

const BUTTONS = {
  pdf: 'PDF',
  excel: 'Excel',
  fileName: 'IPD-Registration-Record',
}

const TABLE = {
  columns: [
    { key: 'ipdNo', label: 'I.P.D No', mono: true },
    { key: 'mrNo', label: 'M.R. No', mono: true },
    { key: 'name', label: 'Patient Name', strong: true },
    { key: 'dob', label: 'D.O.B', date: true },
    { key: 'age', label: 'Age', mono: true },
    { key: 'phone', label: 'Phone No', mono: true },
    { key: 'address', label: 'Address' },
    { key: 'gender', label: 'Gender' },
    { key: 'ward', label: 'Ward/Department' },
    { key: 'dateTime', label: 'Date & Time', dateTime: true },
  ],
  empty: 'No records found for the selected filters.',
}

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the old site's IPDReport) ---------- */
const REPORT = {
  tabTitle: 'IPDReport',
  company: 'BUSINESS BRAIN SYSTEM',
  logo: ['BBS HEALTH', 'MATRIX'],
  fromLabel: 'From:',
  toLabel: 'To:',
  typeLabel: 'Type:',
  searchLabel: 'Search:',
  recordsLabel: 'Records:',
  all: 'All',
  printedLabel: 'Printed:',
  pageLabel: 'Page',
  pageOf: 'of',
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
    muted: [107, 100, 88],
  },
  sizes: { logo: 6.5, company: 17, info: 8.5, table: 7, head: 7, footer: 7.5 },
  /* Fixed column widths (points); the rest share the space left */
  widths: { ipdNo: 58, mrNo: 48, dob: 48, age: 22, phone: 54, gender: 32, ward: 74, dateTime: 80 },
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample records (date = days from today). Rows kept as on the old site ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, type: 'ipd', ipdNo: 'I-2026/000008', mrNo: '2026/000106', name: 'HUSAIN', dob: '2001-10-07', age: '25', phone: '43654326645', address: 'NONE', gender: 'Male', ward: 'Gen Surgery', date: daysAgo(0), time: '13:17:00' },
  { id: 2, type: 'ipd', ipdNo: 'I-2026/000008', mrNo: '2026/000106', name: 'HUSAIN', dob: '2001-10-07', age: '25', phone: '43654326645', address: 'NONE', gender: 'Male', ward: 'Gen Surgery', date: daysAgo(0), time: '13:17:00' },
  { id: 3, type: 'ipd', ipdNo: 'I-2026/000007', mrNo: '2026/000110', name: 'UZAIR KHAN', dob: '2026-10-18', age: '22', phone: '03214897897', address: 'NONE', gender: 'Male', ward: 'Gen Surgery', date: daysAgo(0), time: '12:31:00' },
  { id: 4, type: 'ipd', ipdNo: 'I-2026/000007', mrNo: '2026/000110', name: 'UZAIR KHAN', dob: '2026-10-18', age: '22', phone: '03214897897', address: 'NONE', gender: 'Male', ward: 'Gen Surgery', date: daysAgo(0), time: '12:31:00' },
  { id: 5, type: 'ipd', ipdNo: 'I-2026/000006', mrNo: '2026/000088', name: 'Mr. ABDUL REHMAN', dob: '1959-01-05', age: '67', phone: '03453456789', address: 'Korangi, Karachi', gender: 'Male', ward: 'CCU', date: daysAgo(4), time: '08:30:00' },
  { id: 6, type: 'welfare', ipdNo: 'I-2026/000005', mrNo: '2026/000070', name: 'Mrs. NASREEN BEGUM', dob: '1970-02-14', age: '56', phone: '03124567890', address: 'Landhi, Karachi', gender: 'Female', ward: 'Medical Ward', date: daysAgo(9), time: '19:20:00' },
  { id: 7, type: 'ipd', ipdNo: 'I-2026/000004', mrNo: '2026/000061', name: 'Mr. HAMZA ALI', dob: '1999-12-01', age: '26', phone: '03087654321', address: 'Gulistan-e-Johar, Karachi', gender: 'Male', ward: 'Ortho Ward', date: daysAgo(40), time: '16:25:00' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  ambulance: ['M3 7h11v9H3z', 'M14 10h4l3 3v3h-7', 'M7 18a2 2 0 1 0 0 .01', 'M17 18a2 2 0 1 0 0 .01', 'M8.5 9.5v4', 'M6.5 11.5h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20l4-4h5l4-3', 'M16 13l3-1 2 2-6 6H7'],
  tooth: ['M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7.5.5 3 1 6 2.5 6s2-4 4.5-4 3 4 4.5 4 2-3 2.5-6c.5-3 2-4.5 2-7.5C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z'],
  pdf: ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M9 13h2a1.5 1.5 0 0 1 0 3H9v-3z', 'M9 16v2'],
  excel: ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M9 12l5 6', 'M14 12l-5 6'],
}

export { PAGE, COUNTERS, TYPES, FILTER_TITLE, FIELDS, DEFAULT_TIMES, SEARCH_LABEL, BUTTONS, TABLE, REPORT, PDF, MONTHS, RECORDS, ICONS }
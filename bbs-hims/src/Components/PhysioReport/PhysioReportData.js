const PAGE = {
  eyebrow: 'E.H.I.M.S · PHYSIOTHERAPY · PHYSIOTHERAPY REPORT PRINTING',
  title: 'Physiotherapy Registration Record',
}

/* Counted from all records by Reg Date/Time */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Default time range = the whole day (12:00 AM to 11:59 PM) */
const FIELDS = [
  { name: 'fromDate', label: 'From Date', type: 'date' },
  { name: 'fromTime', label: 'From Time', type: 'time' },
  { name: 'toDate', label: 'To Date', type: 'date' },
  { name: 'toTime', label: 'To Time', type: 'time' },
]

const DEFAULT_TIMES = { fromTime: '00:00', toTime: '23:59' }

const SEARCH_LABEL = 'Search'

const BUTTONS = {
  excel: 'Excel',
  fileName: 'Physiotherapy-Registration-Record',
}

const TABLE = {
  columns: [
    { key: 'mrNo', label: 'M.R No', mono: true },
    { key: 'opdNo', label: 'O.P.D No', mono: true },
    { key: 'name', label: 'Patient Name', strong: true },
    { key: 'relation', label: 'Relation' },
    { key: 'age', label: 'Age', mono: true },
    { key: 'gender', label: 'Gender' },
    { key: 'phone', label: 'Phone', mono: true },
    { key: 'status', label: 'Status', status: true },
    { key: 'service', label: 'Service' },
    { key: 'regDateTime', label: 'Reg Date/Time', dateTime: true },
  ],
  empty: 'No records found',
}

/* Status shown green (every other status is shown as Pending colour) */
const DONE_STATUS = 'Done'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample records (date = days from today) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, mrNo: '2026/000095', opdNo: 'O-26-10-3721', name: 'Mr. ZARAK KHAN', relation: 'S/O GUL KHAN', age: '26 Years', gender: 'Male', phone: '03413409279', status: 'Pending', service: 'Physiotherapy Session', date: daysAgo(0), time: '09:40' },
  { id: 2, mrNo: '2026/000101', opdNo: 'O-26-10-3724', name: 'Mrs. AYESHA BIBI', relation: 'W/O IMRAN KHAN', age: '32 Years', gender: 'Female', phone: '03117654321', status: 'Done', service: 'Physiotherapy Assessment', date: daysAgo(0), time: '10:15' },
  { id: 3, mrNo: '2026/000088', opdNo: 'O-26-10-3690', name: 'Mr. ABDUL REHMAN', relation: 'S/O ABDUL KARIM', age: '67 Years', gender: 'Male', phone: '03453456789', status: 'Pending', service: 'Physiotherapy Session', date: daysAgo(3), time: '11:30' },
  { id: 4, mrNo: '2026/000079', opdNo: 'O-26-09-3602', name: 'Miss SANA TARIQ', relation: 'D/O TARIQ MEHMOOD', age: '24 Years', gender: 'Female', phone: '03331122334', status: 'Done', service: 'Physiotherapy Session', date: daysAgo(25), time: '14:05' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  excel: ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M9 12l5 6', 'M14 12l-5 6'],
}

export { PAGE, COUNTERS, FIELDS, DEFAULT_TIMES, SEARCH_LABEL, BUTTONS, TABLE, DONE_STATUS, MONTHS, RECORDS, ICONS }
const PAGE = {
  eyebrow: 'E.H.I.M.S · PHYSIOTHERAPY · PHYSIO REPORT PRINT',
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
  fileName: 'Physio-Report-Print',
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
  { id: 1, mrNo: '2026/000107', opdNo: 'O-26-10-0441', name: 'Mr. ZARAK KHAN', relation: 'S/O GUL KHAN', age: '26 YEARS', gender: 'Male', phone: '03413409279', status: 'Pending', service: 'PHYSIO-CONS', date: daysAgo(0), time: '09:40' },
  { id: 2, mrNo: '2026/000108', opdNo: 'O-26-10-0442', name: 'Mrs. AYESHA', relation: 'W/O IMRAN', age: '32 YEARS', gender: 'Female', phone: '03117654321', status: 'Done', service: 'PHYSIO-CONS', date: daysAgo(0), time: '10:15' },
  { id: 3, mrNo: '2026/000106', opdNo: 'O-26-10-0434', name: 'Mr. HUSAIN', relation: 'S/O KHAN', age: '25 YEARS', gender: 'Male', phone: '43654326645', status: 'Pending', service: 'PHYSIO-CONS', date: daysAgo(12), time: '21:08' },
  { id: 4, mrNo: '2026/000024', opdNo: 'O-26-09-1727', name: 'Mr. khurrum', relation: 'S/O rasheed', age: '65 YEARS', gender: 'Male', phone: '05446156156', status: 'Pending', service: 'PHYSIO-CONS', date: daysAgo(39), time: '15:24' },
  { id: 5, mrNo: '2026/000023', opdNo: 'O-26-09-1726', name: 'Mr. rahim', relation: 'S/O noorani', age: '55 YEARS', gender: 'Male', phone: '03123156456', status: 'Done', service: 'PHYSIO-CONS', date: daysAgo(39), time: '15:23' },
  { id: 6, mrNo: '2026/000022', opdNo: 'O-26-09-1596', name: 'Mr. UZAIR', relation: 'S/O ARIF', age: '20 YEARS', gender: 'Male', phone: '03154564561', status: 'Pending', service: 'PHYSIO-CONS', date: daysAgo(40), time: '19:44' },
  { id: 7, mrNo: '2026/000021', opdNo: 'O-26-09-1594', name: 'Mr. ZARAK', relation: 'S/O BALOCH', age: '25 YEARS', gender: 'Male', phone: '00314231861', status: 'Pending', service: 'PHYSIO-CONS', date: daysAgo(40), time: '19:38' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  excel: ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M9 12l5 6', 'M14 12l-5 6'],
}

export { PAGE, COUNTERS, FIELDS, DEFAULT_TIMES, SEARCH_LABEL, BUTTONS, TABLE, DONE_STATUS, MONTHS, RECORDS, ICONS }
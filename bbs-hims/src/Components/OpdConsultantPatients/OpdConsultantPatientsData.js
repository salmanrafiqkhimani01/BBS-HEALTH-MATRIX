const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D · O.P.D CONSULTANT PATIENTS',
  title: 'Consultant Wise Patient Record',
}

/* Header counters: worked out from the records */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'showing', label: 'SHOWING' },
]

const FILTER_TEXT = {
  title: 'Consultant Wise Filter',
  from: 'From Date',
  to: 'To Date',
  search: 'Search',
}

const TABLE = {
  columns: [
    { key: 'opdNo', label: 'O.P.D No', mono: true },
    { key: 'mrNo', label: 'M.R.No', mono: true },
    { key: 'name', label: 'Patient Name', strong: true },
    { key: 'dob', label: 'D.O.B', date: true },
    { key: 'age', label: 'Age', mono: true },
    { key: 'phone', label: 'Phone No', mono: true },
    { key: 'address', label: 'Address' },
    { key: 'gender', label: 'Gender' },
    { key: 'service', label: 'Service' },
    { key: 'dateTime', label: 'Date & Time', mono: true },
    { key: 'clear', label: 'Clear' },
    { key: 'emr', label: 'E.M.R' },
  ],
  empty: 'No records found for the selected criteria',
  clearBtn: 'Clear',
  emrBtn: 'E.M.R',
}

/* Page the E.M.R button opens (with the patient) */
const EMR_PATH = '/ehims/opd-emr-consultant'

const DIALOG_TEXT = {
  title: 'Are you sure?',
  message: 'Do you want to clear this patient record?',
  nameLabel: 'PATIENT NAME',
  yes: 'Yes, Clear',
  no: 'Cancel',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample records (date = days from today, so the list always has records) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, opdNo: 'O-26-10-3712', mrNo: '2026/000095', name: 'Mr. ZARAK KHAN', dob: '2000-03-14', age: '26', phone: '03413409279', address: 'SUKKUR', gender: 'Male', service: 'Consultation/FollowUp', date: daysAgo(0), time: '10:15' },
  { id: 2, opdNo: 'O-26-10-3709', mrNo: '2026/000101', name: 'Mrs. AYESHA BIBI', dob: '1994-07-21', age: '32', phone: '03117654321', address: 'LARKHANA', gender: 'Female', service: 'Consultation', date: daysAgo(0), time: '11:40' },
  { id: 3, opdNo: 'O-26-09-3699', mrNo: '2026/000076', name: 'QWER', dob: '2004-09-25', age: '22', phone: '03218648978', address: '2', gender: 'Male', service: 'Consultation/FollowUp', date: daysAgo(19), time: '03:49' },
  { id: 4, opdNo: 'O-26-09-3688', mrNo: '2026/000066', name: 'WQEWQE', dob: '', age: '', phone: '', address: '', gender: 'Male', service: 'Consultation/FollowUp', date: daysAgo(24), time: '12:23' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  filter: ['M3 5h18l-7 8v6l-4 2v-8z'],
  list: ['M4 6h16', 'M4 12h16', 'M4 18h10'],
  clear: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
  emr: ['M7 3h7l5 5v13H7z', 'M14 3v5h5', 'M10 13h6', 'M10 17h6'],
}

export {
  PAGE,
  COUNTERS,
  FILTER_TEXT,
  TABLE,
  EMR_PATH,
  DIALOG_TEXT,
  MONTHS,
  RECORDS,
  ICONS,
}
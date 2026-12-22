const PAGE = {
  eyebrow: 'E.H.I.M.S · E.R REPORTS · DEATH REPORTS',
  title: 'Death Certificate Records',
}

/* Counted from all records by Death Date */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FILTER_TEXT = {
  from: 'From Date',
  to: 'To Date',
  search: 'Search',
  searchPlaceholder: 'Certificate, MR, IPD, name, phone or CNIC',
  excel: 'Excel',
  fileName: 'Death-Certificate-Records',
}

/* Search box looks in these fields */
const SEARCH_KEYS = ['certNo', 'mrNo', 'ipdNo', 'name', 'phone', 'cnic']

const TABLE = {
  columns: [
    { key: 'certNo', label: 'Certificate No', mono: true },
    { key: 'mrNo', label: 'M.R. No', mono: true },
    { key: 'ipdNo', label: 'I.P.D. No', mono: true },
    { key: 'name', label: 'Patient Name', strong: true },
    { key: 'gender', label: 'Gender' },
    { key: 'age', label: 'Age', age: true },
    { key: 'dob', label: 'D.O.B', date: true },
    { key: 'deathDate', label: 'Death Date', date: true },
    { key: 'deathTime', label: 'Death Time', mono: true },
    { key: 'cause', label: 'Cause of Death' },
    { key: 'doctor', label: 'Doctor Name' },
    { key: 'phone', label: 'Phone No', mono: true },
    { key: 'cnic', label: 'Patient CNIC', mono: true },
  ],
  empty: 'No death records found.',
  years: 'Y',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample records (date = days before today, so some show with today's dates) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, certNo: 'DC-2026/0006', mrNo: 'MR-000004', ipdNo: 'I-2026/000005', name: 'Mr. Ghulam Hussain', gender: 'Male', dob: '1959-02-11', deathDate: daysAgo(0), deathTime: '08:40', cause: 'Cardiac Arrest', doctor: 'AAMIR MEMON', phone: '03009876543', cnic: '45504-1122334-5' },
  { id: 2, certNo: 'DC-2026/0005', mrNo: 'MR-000011', ipdNo: 'I-2026/000004', name: 'Mr. Abdul Rehman', gender: 'Male', dob: '1959-01-05', deathDate: daysAgo(3), deathTime: '02:15', cause: 'Respiratory Failure', doctor: 'ABDUL GHAFFAR - 1', phone: '03453456789', cnic: '45502-3456789-7' },
  { id: 3, certNo: 'DC-2026/0004', mrNo: 'MR-000009', ipdNo: '', name: 'Mr. Imran Khan', gender: 'Male', dob: '1988-06-14', deathDate: daysAgo(5), deathTime: '22:50', cause: 'Brought Dead - Road Traffic Accident', doctor: 'AAMIR MEMON', phone: '03029988776', cnic: '45504-9988776-1' },
  { id: 4, certNo: 'DC-2026/0003', mrNo: 'MR-000006', ipdNo: '', name: 'Unknown Female', gender: 'Female', dob: '', deathDate: daysAgo(25), deathTime: '13:10', cause: 'Brought Dead', doctor: 'ABDUL AZIZ LAGHARI - 1', phone: '', cnic: '' },
  { id: 5, certNo: 'DC-2026/0002', mrNo: 'MR-000005', ipdNo: 'I-2026/000002', name: 'Mrs. Hina Kamran', gender: 'Female', dob: '1990-02-08', deathDate: daysAgo(60), deathTime: '05:30', cause: 'Septicemia', doctor: 'ABDUL HAFEEZ THEBO - 51', phone: '03455566778', cnic: '43203-5566778-4' },
  { id: 6, certNo: 'DC-2026/0001', mrNo: 'MR-000001', ipdNo: 'I-2026/000001', name: 'Mr. Abdul Ghaffar', gender: 'Male', dob: '1970-03-03', deathDate: daysAgo(250), deathTime: '17:45', cause: 'Carcinoma Lung', doctor: 'ABDUL AZIZ QURESHI - 1', phone: '03021122334', cnic: '43301-1122334-9' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  excel: ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M9 12l5 6', 'M14 12l-5 6'],
}

export {
  PAGE,
  COUNTERS,
  FILTER_TEXT,
  SEARCH_KEYS,
  TABLE,
  MONTHS,
  RECORDS,
  ICONS,
}
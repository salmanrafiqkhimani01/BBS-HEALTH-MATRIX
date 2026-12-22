const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D/I.P.D REPORTS · FOLLOW-UP RECORDS',
  title: 'Follow-up Records',
}

/* Follow-up visits of all patients */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Patient Follow-up Records'

/* M.R.No box in the card bar. Enter or the search button opens the records / the search popup */
const LOOKUP = {
  label: 'M.R.No Lookup',
  placeholder: '',
  search: 'Search M.R.No',
}

/* Follow-up table (shown under the card bar) */
const TABLE = {
  columns: [
    { key: 'sNo', label: 'S.No', mono: true },
    { key: 'mrNo', label: 'M.R No', mono: true },
    { key: 'patientNo', label: 'Patient No', mono: true },
    { key: 'name', label: 'Patient Name', strong: true },
    { key: 'relative', label: 'Relative Name' },
    { key: 'doctor', label: 'Doctor' },
    { key: 'service', label: 'Services' },
    { key: 'date', label: 'Date', date: true },
  ],
  empty: 'No follow-up record found for this MR number.',
}

/* ---------- Search M.R.No popup ---------- */
const SEARCH = {
  title: 'Search M.R.No',
  close: 'Close',
  fields: [
    { name: 'fromDate', label: 'From Date:', type: 'date' },
    { name: 'toDate', label: 'To Date:', type: 'date' },
    { name: 'text', label: 'Search', type: 'text' },
  ],
  columns: [
    { key: 'action', label: 'Action' },
    { key: 'mrNo', label: 'M.R.No', mono: true },
    { key: 'name', label: 'Patient Name', strong: true },
    { key: 'relative', label: 'Relative Name' },
    { key: 'gender', label: 'Gender' },
    { key: 'cnic', label: 'CNIC', mono: true },
    { key: 'phone', label: 'Phone', mono: true },
    { key: 'age', label: 'Age', mono: true },
  ],
  select: 'Select',
  empty: 'No records found',
  footer: 'BBS HealthMatrix',
}

const TOAST = {
  found: 'Follow-up records loaded',
  notFound: 'No follow-up record found for this MR number',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample data (dates = days from today) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* Registered patients (regDate = registration date used by the popup dates, '-' = not given) */
const PATIENTS = [
  { mrNo: '2026/000110', name: 'UZAIR KHAN', relative: 'ARIF KHAN', gender: 'Male', cnic: '89784-5643513-1', phone: '03214897897', age: 22, regDate: daysAgo(0) },
  { mrNo: '2026/000109', name: 'BAQI BULLAH', relative: 'AMANULLAH', gender: 'Male', cnic: '-', phone: '-', age: 46, regDate: daysAgo(2) },
  { mrNo: '2026/000108', name: 'BAQI', relative: 'Amanullah', gender: 'Male', cnic: '-', phone: '-', age: 46, regDate: daysAgo(4) },
  { mrNo: '2026/000107', name: 'UTMANZAI', relative: 'DWGFADSFADS', gender: 'Male', cnic: '45436-5654643-4', phone: '41242424525', age: 23, regDate: daysAgo(9) },
  { mrNo: '2026/000106', name: 'HUSAIN', relative: 'KHAN', gender: 'Male', cnic: '45432-6543265-4', phone: '43654326645', age: 25, regDate: daysAgo(12) },
  { mrNo: '2026/000105', name: 'SHAREEF', relative: 'GFDSFEWFEW', gender: 'Male', cnic: '32432-4325435-4', phone: '-', age: 32, regDate: daysAgo(14) },
  { mrNo: '2026/000104', name: 'HANZALA', relative: 'FSFDSF', gender: 'Male', cnic: '54645-6456456-4', phone: '-', age: 21, regDate: daysAgo(14) },
  { mrNo: '2026/000101', name: 'AYESHA BIBI', relative: 'MUHAMMAD ASLAM', gender: 'Female', cnic: '42101-1234567-2', phone: '03001234567', age: 32, regDate: daysAgo(40) },
]

/* Follow-up visits (relative is printed with S/O, D/O or W/O like the old site) */
const RECORDS = [
  { id: 1, mrNo: '2026/000110', patientNo: 'W-26-10-0001', name: 'MR. UZAIR KHAN', relative: 'S/O ARIF KHAN', doctor: 'OPD Consultation', service: 'Consultation/FollowUp', date: daysAgo(9) },
  { id: 2, mrNo: '2026/000110', patientNo: 'O-26-10-0439', name: 'MR. UZAIR KHAN', relative: 'S/O ARIF KHAN', doctor: 'SELF', service: 'Ultrasound Axilla', date: daysAgo(1) },
  { id: 3, mrNo: '2026/000110', patientNo: 'O-26-10-0438', name: 'MR. UZAIR KHAN', relative: 'S/O ARIF KHAN', doctor: 'OPD Consultation', service: 'Consultation/FollowUp', date: daysAgo(9) },
  { id: 4, mrNo: '2026/000110', patientNo: 'E-26-10-0001', name: 'MR. UZAIR KHAN', relative: 'S/O ARIF KHAN', doctor: 'SELF', service: 'Barium X-Ray', date: daysAgo(1) },
  { id: 5, mrNo: '2026/000109', patientNo: 'O-26-10-0437', name: 'MR. BAQI BULLAH', relative: 'S/O AMANULLAH', doctor: 'SELF', service: 'Ultrasound Anomaly', date: daysAgo(0) },
  { id: 6, mrNo: '2026/000106', patientNo: 'O-26-10-0434', name: 'MR. HUSAIN', relative: 'S/O KHAN', doctor: 'SHAMS SOLANGI', service: 'PHYSIO-CONS', date: daysAgo(0) },
  { id: 7, mrNo: '2026/000101', patientNo: 'O-26-10-0428', name: 'MRS. AYESHA BIBI', relative: 'W/O MUHAMMAD ASLAM', doctor: 'ASIF ALI BURNEY (PROF)', service: 'Consultation/FollowUp', date: daysAgo(14) },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  followup: ['M8 3h10a3 3 0 0 1 3 3v10', 'M4 7h11a2 2 0 0 1 2 2v11H6a2 2 0 0 1-2-2z', 'M10.5 11v6', 'M7.5 14h6'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  check: ['M5 12l5 5L20 7'],
}

export { PAGE, COUNTERS, FORM_TITLE, LOOKUP, TABLE, SEARCH, TOAST, MONTHS, PATIENTS, RECORDS, ICONS }
/* Ward Admission Request (Wards > I.P.D Services > Admission Request) */
const PAGE = {
  eyebrow: 'WARDS · I.P.D SERVICES',
  title: 'Ward Admission Request',
}

/* Header counters: admission requests saved (by request date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const FORM = {
  card: 'PATIENT INFORMATION',
  mrNo: 'Medical Record No*',
  searchMr: 'Search M.R.No',
  name: 'Patient Name*',
  father: 'Father Name*',
  age: 'Age',
  gender: 'Gender',
  cnic: 'CNIC',
  phone: 'Phone No',
  address: 'Address',
  ward: 'Ward*',
  wardPh: 'Select Ward',
  noMatch: 'No results found',
  save: 'Save | Update',
  clear: 'Clear',
  required: 'Please fill required fields: Medical Record No, Patient Name, Father Name and Ward',
  saved: 'Admission request saved successfully',
  updated: 'Admission request updated successfully',
  cleared: 'Form cleared',
}

const TITLES = ['Mr.', 'Mrs.', 'Miss', 'Master', 'Dr.', 'Prof.', 'Baby', 'Baby Of']
const RELATIONS = ['S/O', 'D/O', 'W/O', 'F/O']
const AGE_UNITS = ['Years', 'Months', 'Days']
const GENDERS = ['Male', 'Female', 'Other']
const WARDS = ['Gynea and Obstetrics', 'ONCOLOGY']

/* ---------- Search M.R.No popup ---------- */
const MR_SEARCH = {
  title: 'Search M.R.No',
  from: 'From Date:',
  to: 'To Date:',
  search: 'Search',
  columns: ['Action', 'M.R.No', 'Patient Name', 'Relative Name', 'Gender', 'CNIC', 'Phone', 'Age'],
  pick: 'Select',
  empty: 'No records found.',
  prev: 'Prev',
  next: 'Next',
  page: 'Page',
  of: 'of',
  pageSize: 8,
  footer: 'BBS HealthMatrix',
}

/* yyyy-mm-dd of "n days ago" (sample patients stay near today) */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (x) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* Registered patients (date = registration date, used by the From / To filter) */
const PATIENTS = [
  { mrNo: '2026/000115', name: 'KHAWAJA ASIF', relative: 'ZARDARI', gender: 'Male', cnic: '99999-9999999-9', phone: '03005151159', age: '79', address: '', date: daysAgo(0) },
  { mrNo: '2026/000114', name: 'YAHYA KHAN', relative: 'DILAWAR KHAN', gender: 'Male', cnic: '25252-56464', phone: '03005152158', age: '47', address: '', date: daysAgo(0) },
  { mrNo: '2026/000113', name: 'ABCD', relative: 'EFGH', gender: 'Male', cnic: '00000-0000000-0', phone: '00000000000', age: '22', address: '', date: daysAgo(0) },
]

/* Saved admission requests (one per M.R.No; saving again updates it) */
const STORE = 'hims_admission_requests'

const ICONS = {
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  chevron: ['M6 9l6 6 6-6'],
  check: ['M5 12l5 5L20 7'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  x: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
}

export { PAGE, COUNTERS, ECG, FORM, TITLES, RELATIONS, AGE_UNITS, GENDERS, WARDS, MR_SEARCH, PATIENTS, STORE, ICONS }
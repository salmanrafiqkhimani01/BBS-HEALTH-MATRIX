const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D · O.P.D APPOINTMENT',
  title: 'Appointment',
}

/* Header counters: worked out from the appointments */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FILTER = {
  title: 'Appointment Filter',
  label: 'Filter By',
  options: [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
  ],
}

const CALENDAR = {
  weekDays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  prevYear: '<<',
  prevMonth: '<',
  nextMonth: '>',
  nextYear: '>>',
  prevYearAria: 'Previous year',
  prevMonthAria: 'Previous month',
  nextMonthAria: 'Next month',
  nextYearAria: 'Next year',
}

const LIST = {
  titleSuffix: 'Appointment List',
  columns: [
    { key: 'no', label: '#' },
    { key: 'mrNo', label: 'M.R.No' },
    { key: 'name', label: 'Patient Name' },
    { key: 'doctor', label: 'Doctor' },
    { key: 'date', label: 'Date' },
    { key: 'time', label: 'Time' },
    { key: 'status', label: 'Status' },
    { key: 'gender', label: 'Gender' },
    { key: 'cnic', label: 'CNIC' },
    { key: 'phone', label: 'Phone' },
    { key: 'age', label: 'Age' },
    { key: 'action', label: 'Action' },
  ],
  empty: 'No appointments found.',
}

/* Status of an appointment (order = order in the Status Summary chart) */
const STATUSES = [
  { key: 'Completed', label: 'Completed', color: 'var(--green-dot)' },
  { key: 'Pending', label: 'Pending', color: 'var(--coral)' },
]

const CHARTS = {
  status: 'Status Summary',
  doctor: 'Doctor Wise',
  gender: 'Gender Wise',
  age: 'Age Distribution',
}

const GENDER_COLORS = {
  Male: 'var(--navy)',
  Female: 'var(--coral)',
  Transgender: 'var(--stone)',
}

const AGE_GROUPS = [
  { label: '0-18', min: 0, max: 18 },
  { label: '19-35', min: 19, max: 35 },
  { label: '36-60', min: 36, max: 60 },
  { label: '60+', min: 61, max: 200 },
]

/* ---------- New Appointment popup ---------- */
const FORM = {
  title: 'New Appointment',
  save: 'Save Appointment',
  clear: 'Clear',
  close: 'Close',
  search: 'Search...',
  noMatch: 'No results found',
}

const OPTIONS = {
  prefixes: ['Mr.', 'Mrs.', 'Miss', 'Master', 'Dr.', 'Prof.'],
  relations: ['S/O', 'D/O', 'W/O', 'F/O'],
  genders: ['Male', 'Female', 'Transgender'],
  units: ['Years', 'Months', 'Days'],
  /* Same as the old site list (duplicates kept) */
  provinces: ['Sindh', 'Sindh', 'Punjab', 'Punjab', 'KPK', 'KPK'],
  /* From ER Doctor Management */
  doctors: ['.SELF', 'AAMIR MEMON', 'ABDUL AZIZ LAGHARI', 'ABDUL AZIZ QURESHI', 'ABDUL GHAFFAR', 'ABDUL HAFEEZ THEBO', 'ASLAM MEMON (PROF)'],
}

/* From City Setup (Region) */
const CITIES = [
  { name: 'AGRA', province: 'Sindh' },
  { name: 'BAHARO', province: 'Sindh' },
  { name: 'FAKEER ABAD STATION GAMBAT', province: 'Sindh' },
  { name: 'KHUHRA', province: 'Sindh' },
  { name: 'KOTBANGILOW', province: 'Sindh' },
  { name: 'KUMB', province: 'Sindh' },
  { name: 'LARKHANA', province: 'Sindh' },
  { name: 'RAZIDERO', province: 'Sindh' },
  { name: 'SUKKUR', province: 'Sindh' },
]

/* span = columns out of 12 */
const FIELDS = [
  { name: 'mrNo', label: 'Medical Record No', type: 'lookup', span: 12 },
  { name: 'prefix', label: 'Prefix', type: 'select', options: 'prefixes', span: 2 },
  { name: 'patientName', label: 'Patient Name', type: 'text', span: 4, required: true },
  { name: 'relation', label: 'Relation', type: 'select', options: 'relations', span: 2 },
  { name: 'relationName', label: 'Relation Name', type: 'text', span: 4 },
  { name: 'gender', label: 'Gender', type: 'select', options: 'genders', span: 4, required: true },
  { name: 'age', label: 'Age', type: 'number', span: 2, mono: true },
  { name: 'ageUnit', label: 'Unit', type: 'select', options: 'units', span: 2 },
  { name: 'cnic', label: 'CNIC', type: 'text', span: 4, mono: true, maxLength: 15 },
  { name: 'phone', label: 'Phone No', type: 'tel', span: 3, mono: true, maxLength: 11 },
  { name: 'email', label: 'Email', type: 'email', span: 3 },
  { name: 'province', label: 'Province', type: 'select', options: 'provinces', placeholder: '---Select---', span: 3 },
  { name: 'city', label: 'City', type: 'select', options: 'cities', placeholder: '---Select---', span: 3 },
  { name: 'address', label: 'Address', type: 'text', span: 8 },
  { name: 'doctor', label: 'Doctor', type: 'select', options: 'doctors', placeholder: '-- Select Doctor --', span: 4, required: true },
  { name: 'date', label: 'Date', type: 'auto', span: 4, required: true },
  { name: 'time', label: 'Time', type: 'time', span: 4, mono: true, required: true },
  { name: 'remarks', label: 'Remarks', type: 'text', span: 4 },
]

const EMPTY_FORM = {
  mrNo: '',
  prefix: 'Mr.',
  patientName: '',
  relation: 'S/O',
  relationName: '',
  gender: 'Male',
  age: '',
  ageUnit: 'Years',
  cnic: '',
  phone: '',
  email: '',
  province: '',
  city: '',
  address: '',
  doctor: '',
  date: '',
  time: '',
  remarks: '',
}

/* ---------- Search M.R.No popup ---------- */
const MR_POPUP = {
  title: 'Search M.R.No',
  from: 'From Date:',
  to: 'To Date:',
  search: 'Search',
  columns: [
    { key: 'action', label: 'Action' },
    { key: 'mrNo', label: 'M.R.No' },
    { key: 'oldMrNo', label: 'Old M.R.No' },
    { key: 'patientName', label: 'Patient Name' },
    { key: 'relationName', label: 'Relative Name' },
    { key: 'gender', label: 'Gender' },
    { key: 'cnic', label: 'CNIC' },
    { key: 'phone', label: 'Phone' },
    { key: 'age', label: 'Age' },
  ],
  empty: 'No records found.',
  select: 'Select',
  footer: 'BBS HealthMatrix',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  isRequired: 'is required.',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to save this appointment?',
  completeMsg: 'Are you sure to mark this appointment as Completed?',
  nameLabel: 'PATIENT NAME',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample data (date = days from today, so the lists always have records) ---------- */
const dayFromToday = (n) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* Registered patients (Search M.R.No popup) */
const PATIENTS = [
  { id: 1, mrNo: '2026/000095', oldMrNo: '', prefix: 'Mr.', patientName: 'ZARAK KHAN', relation: 'S/O', relationName: 'GUL KHAN', gender: 'Male', cnic: '53404-5446448-4', phone: '03413409279', age: '26', ageUnit: 'Years', province: 'Sindh', city: 'SUKKUR', address: 'MILITARY ROAD SUKKUR', date: dayFromToday(0) },
  { id: 2, mrNo: '2026/000090', oldMrNo: 'OLD-1021', prefix: 'Mr.', patientName: 'rafey', relation: 'S/O', relationName: 'ABDUL RAUF', gender: 'Male', cnic: '', phone: '', age: '22', ageUnit: 'Years', province: 'Sindh', city: 'KUMB', address: 'KUMB', date: dayFromToday(0) },
  { id: 3, mrNo: '2026/000085', oldMrNo: '', prefix: 'Mr.', patientName: 'ZAIN UL ABIDEEN', relation: 'S/O', relationName: 'MUHAMMAD ASLAM', gender: 'Male', cnic: '42101-2254564-4', phone: '03215615615', age: '25', ageUnit: 'Years', province: 'Sindh', city: 'LARKHANA', address: 'LARKHANA', date: dayFromToday(-2) },
]

const APPOINTMENTS = [
  { id: 1, mrNo: '2026/000090', name: 'rafey', doctor: 'AAMIR MEMON', date: dayFromToday(-13), time: '10:47', status: 'Completed', gender: 'Male', cnic: '', phone: '', age: '22', ageUnit: 'Years' },
  { id: 2, mrNo: '2026/000085', name: 'ZAIN UL ABIDEEN', doctor: 'ABDUL AZIZ LAGHARI', date: dayFromToday(-13), time: '11:35', status: 'Completed', gender: 'Male', cnic: '42101-2254564-4', phone: '03215615615', age: '25', ageUnit: 'Years' },
  { id: 3, mrNo: '2026/000095', name: 'Mr. ZARAK KHAN', doctor: 'ASLAM MEMON (PROF)', date: dayFromToday(-10), time: '20:29', status: 'Pending', gender: 'Male', cnic: '53404-5446448-4', phone: '03413409279', age: '26', ageUnit: 'Years' },
  { id: 4, mrNo: '2026/000095', name: 'Mr. ZARAK KHAN', doctor: '.SELF', date: dayFromToday(-9), time: '20:33', status: 'Pending', gender: 'Male', cnic: '53404-5446448-4', phone: '03413409279', age: '26', ageUnit: 'Years' },
  { id: 5, mrNo: '2026/000101', name: 'Mrs. AYESHA BIBI', doctor: 'AAMIR MEMON', date: dayFromToday(0), time: '11:00', status: 'Completed', gender: 'Female', cnic: '42201-7654321-2', phone: '03117654321', age: '32', ageUnit: 'Years' },
  { id: 6, mrNo: '2026/000102', name: 'Master HAMZA RAZA', doctor: '.SELF', date: dayFromToday(0), time: '15:30', status: 'Pending', gender: 'Male', cnic: '', phone: '03215550001', age: '8', ageUnit: 'Years' },
  { id: 7, mrNo: '2026/000088', name: 'Mr. ABDUL REHMAN', doctor: 'ABDUL GHAFFAR', date: dayFromToday(2), time: '09:30', status: 'Pending', gender: 'Male', cnic: '45502-3456789-7', phone: '03453456789', age: '67', ageUnit: 'Years' },
  { id: 8, mrNo: '2026/000079', name: 'Miss SANA TARIQ', doctor: 'ABDUL AZIZ QURESHI', date: dayFromToday(6), time: '12:15', status: 'Pending', gender: 'Female', cnic: '45504-1122334-6', phone: '03331122334', age: '24', ageUnit: 'Years' },
  { id: 9, mrNo: '2026/000051', name: 'Mrs. NADIA ASLAM', doctor: 'ABDUL HAFEEZ THEBO', date: dayFromToday(-45), time: '10:00', status: 'Completed', gender: 'Female', cnic: '45503-4455667-2', phone: '03124455667', age: '46', ageUnit: 'Years' },
  { id: 10, mrNo: '2026/000032', name: 'Mr. GHULAM RASOOL', doctor: 'AAMIR MEMON', date: dayFromToday(-120), time: '13:30', status: 'Completed', gender: 'Male', cnic: '45501-7788990-3', phone: '03017788990', age: '61', ageUnit: 'Years' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v5', 'M16 3v5'],
  list: ['M4 6h16', 'M4 12h16', 'M4 18h10'],
  pie: ['M12 3v9h9', 'M21 12a9 9 0 1 1-9-9'],
  bars: ['M5 20V10', 'M12 20V4', 'M19 20v-7'],
  users: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M16 4a4 4 0 0 1 0 8', 'M18 14a6 6 0 0 1 4 7'],
  plus: ['M12 5v14', 'M5 12h14'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  check: ['M5 12l5 5L20 7'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
    filter: ['M3 5h18l-7 8v6l-4 2v-8z'],
  chevDown: 'M6 9l6 6 6-6',
}

export {
  PAGE,
  COUNTERS,
  FILTER,
  CALENDAR,
  LIST,
  STATUSES,
  CHARTS,
  GENDER_COLORS,
  AGE_GROUPS,
  FORM,
  OPTIONS,
  CITIES,
  FIELDS,
  EMPTY_FORM,
  MR_POPUP,
  DIALOG_TEXT,
  MONTHS,
  PATIENTS,
  APPOINTMENTS,
  ICONS,
}
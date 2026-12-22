const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D REPORTS · O.P.D REPORT',
  title: 'O.P.D Registration Record',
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
  { key: 'opd', label: 'OPD', icon: 'user' },
  { key: 'er', label: 'ER', icon: 'ambulance' },
  { key: 'welfare', label: 'WELFARE', icon: 'hand' },
  { key: 'dental', label: 'DENTAL', icon: 'tooth' },
]

const FILTER_TITLE = 'Report Type'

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
  print: 'Print',
  excel: 'Excel',
  fileName: 'OPD-Registration-Record',
  slip: 'Slip',
  vitals: 'Vitals',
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
    { key: 'department', label: 'Department' },
    { key: 'dateTime', label: 'Date & Time', dateTime: true },
    { key: 'slip', label: 'Duplicate Slip', action: 'slip' },
    { key: 'vitals', label: 'Vital Report', action: 'vitals' },
  ],
  empty: 'No records found for the selected time range',
}

/* ---------- Duplicate Slip popup ---------- */
const SLIP = {
  title: 'Duplicate Slip',
  hospital: 'BBS HEALTH MATRIX',
  subtitle: 'O.P.D REGISTRATION SLIP',
  stamp: 'DUPLICATE',
  fields: [
    { key: 'opdNo', label: 'O.P.D No' },
    { key: 'mrNo', label: 'M.R.No' },
    { key: 'name', label: 'Patient Name' },
    { key: 'relation', label: 'Relation' },
    { key: 'age', label: 'Age' },
    { key: 'gender', label: 'Gender' },
    { key: 'phone', label: 'Phone No' },
    { key: 'department', label: 'Department' },
    { key: 'doctor', label: 'Consultant' },
    { key: 'dateTime', label: 'Date & Time' },
  ],
  feeLabel: 'Fee',
  print: 'Print',
  close: 'Close',
}

/* ---------- Vital Report popup ---------- */
const VITALS = {
  title: 'Vital Report',
  fields: [
    { key: 'bp', label: 'B.P', unit: 'mmHg' },
    { key: 'pulse', label: 'Pulse', unit: '/min' },
    { key: 'temp', label: 'Temp', unit: '°F' },
    { key: 'spo2', label: 'SpO2', unit: '%' },
    { key: 'resp', label: 'Resp. Rate', unit: '/min' },
    { key: 'weight', label: 'Weight', unit: 'kg' },
    { key: 'height', label: 'Height', unit: 'cm' },
    { key: 'sugar', label: 'Blood Sugar', unit: 'mg/dL' },
  ],
  empty: 'No vitals taken for this patient.',
  print: 'Print',
  close: 'Close',
}

const FOOTER = 'BBS HealthMatrix'
const CURRENCY = 'Rs.'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample records (date = days from today) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, type: 'opd', opdNo: 'O-26-10-3721', mrNo: '2026/000095', name: 'Mr. ZARAK KHAN', relation: 'S/O GUL KHAN', dob: '2000-03-12', age: '26 Years', phone: '03413409279', address: 'Gulshan-e-Iqbal, Karachi', gender: 'Male', department: 'General Medicine', doctor: 'Dr. Asif Ali', fee: 1000, date: daysAgo(0), time: '09:40', vitals: { bp: '120/80', pulse: '78', temp: '98.6', spo2: '98', resp: '18', weight: '72', height: '175', sugar: '110' } },
  { id: 2, type: 'dental', opdNo: 'O-26-10-3724', mrNo: '2026/000101', name: 'Mrs. AYESHA BIBI', relation: 'W/O IMRAN KHAN', dob: '1994-07-02', age: '32 Years', phone: '03117654321', address: 'North Nazimabad, Karachi', gender: 'Female', department: 'Dental', doctor: 'Dr. Sana Malik', fee: 1500, date: daysAgo(0), time: '10:15', vitals: { bp: '110/70', pulse: '82', temp: '98.4', spo2: '99' } },
  { id: 3, type: 'er', opdNo: 'O-26-10-3702', mrNo: '2026/000090', name: 'Mr. BILAL AHMED', relation: 'S/O AHMED RAZA', dob: '1988-11-20', age: '37 Years', phone: '03001234567', address: 'Saddar, Karachi', gender: 'Male', department: 'Emergency', doctor: 'Dr. Kamran Shah', fee: 2000, date: daysAgo(2), time: '23:10', vitals: { bp: '150/95', pulse: '104', temp: '101.2', spo2: '94', resp: '24' } },
  { id: 4, type: 'welfare', opdNo: 'O-26-10-3690', mrNo: '2026/000088', name: 'Mr. ABDUL REHMAN', relation: 'S/O ABDUL KARIM', dob: '1959-01-05', age: '67 Years', phone: '03453456789', address: 'Korangi, Karachi', gender: 'Male', department: 'Cardiology', doctor: 'Dr. Faisal Iqbal', fee: 0, date: daysAgo(3), time: '11:30', vitals: null },
  { id: 5, type: 'opd', opdNo: 'O-26-10-3655', mrNo: '2026/000084', name: 'Miss HIRA NAZ', relation: 'D/O NAZ AHMED', dob: '2003-05-18', age: '23 Years', phone: '03211239876', address: 'Malir, Karachi', gender: 'Female', department: 'Gynaecology', doctor: 'Dr. Rubina Khan', fee: 1200, date: daysAgo(8), time: '13:20', vitals: { bp: '115/75', pulse: '76', temp: '98.2', spo2: '99', weight: '55' } },
  { id: 6, type: 'opd', opdNo: 'O-26-09-3602', mrNo: '2026/000079', name: 'Miss SANA TARIQ', relation: 'D/O TARIQ MEHMOOD', dob: '2002-09-09', age: '24 Years', phone: '03331122334', address: 'Clifton, Karachi', gender: 'Female', department: 'Dermatology', doctor: 'Dr. Usman Ghani', fee: 1000, date: daysAgo(25), time: '14:05', vitals: { bp: '118/76', pulse: '72', temp: '98.6', spo2: '99' } },
  { id: 7, type: 'welfare', opdNo: 'O-26-09-3511', mrNo: '2026/000070', name: 'Mrs. NASREEN BEGUM', relation: 'W/O ALLAH DITTA', dob: '1970-02-14', age: '56 Years', phone: '03124567890', address: 'Landhi, Karachi', gender: 'Female', department: 'General Medicine', doctor: 'Dr. Asif Ali', fee: 0, date: daysAgo(34), time: '10:50', vitals: { bp: '140/90', pulse: '88', temp: '98.8', spo2: '96', sugar: '180' } },
  { id: 8, type: 'dental', opdNo: 'O-26-08-3302', mrNo: '2026/000061', name: 'Mr. HAMZA ALI', relation: 'S/O ALI RAZA', dob: '1999-12-01', age: '26 Years', phone: '03087654321', address: 'Gulistan-e-Johar, Karachi', gender: 'Male', department: 'Dental', doctor: 'Dr. Sana Malik', fee: 1500, date: daysAgo(60), time: '16:25', vitals: null },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  ambulance: ['M3 7h11v9H3z', 'M14 10h4l3 3v3h-7', 'M7 18a2 2 0 1 0 0 .01', 'M17 18a2 2 0 1 0 0 .01', 'M8.5 9.5v4', 'M6.5 11.5h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20l4-4h5l4-3', 'M16 13l3-1 2 2-6 6H7'],
  tooth: ['M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7.5.5 3 1 6 2.5 6s2-4 4.5-4 3 4 4.5 4 2-3 2.5-6c.5-3 2-4.5 2-7.5C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z'],
  print: ['M7 9V3h10v6', 'M5 9h14a2 2 0 0 1 2 2v6h-4', 'M7 17H3v-6a2 2 0 0 1 2-2', 'M7 14h10v7H7z'],
  excel: ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M9 12l5 6', 'M14 12l-5 6'],
  slip: ['M6 3h12v18l-3-2-3 2-3-2-3 2z', 'M9 8h6', 'M9 12h6'],
  heart: ['M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
}

export { PAGE, COUNTERS, TYPES, FILTER_TITLE, FIELDS, DEFAULT_TIMES, SEARCH_LABEL, BUTTONS, TABLE, SLIP, VITALS, FOOTER, CURRENCY, MONTHS, RECORDS, ICONS }
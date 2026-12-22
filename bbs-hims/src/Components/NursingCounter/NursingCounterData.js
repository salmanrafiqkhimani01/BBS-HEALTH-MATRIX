const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D · NURSING COUNTER',
  title: 'Nursing Record',
}

/* Header counters: worked out from the saved vitals */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Patient card (empty values show as ---) */
const PATIENT_CARD = {
  empty: '---',
  mrEmpty: 'MR-0000',
  opdEmpty: 'OPD-0000',
    openSearch: 'Search O.P.D No',
}

/* Info row under the patient name: key = field of the patient, icon = ICONS key */
const PATIENT_INFO = [
  { key: 'gender', icon: 'user' },
  { key: 'phone', icon: 'phone' },
  { key: 'cnic', icon: 'idCard' },
]

/* Patient Vitals inputs */
const VITALS = [
  { name: 'pulse', label: 'Pulse' },
  { name: 'bp', label: 'BP' },
  { name: 'temp', label: 'Temp' },
  { name: 'resp', label: 'Resp' },
  { name: 'weight', label: 'Weight' },
  { name: 'height', label: 'Height' },
  { name: 'o2sat', label: 'O2Sat' },
  { name: 'pain', label: 'Pain Grade' },
]

const EMPTY_VITALS = {
  pulse: '',
  bp: '',
  temp: '',
  resp: '',
  weight: '',
  height: '',
  o2sat: '',
  pain: '',
  note: '',
}

const FORM_TEXT = {
  vitalsTitle: 'Patient Vitals',
  note: 'Nursing Note',
  micStart: 'Start voice typing',
  micStop: 'Stop voice typing',
  save: 'Save',
  clear: 'Clear',
}

/* Voice typing message (top right) */
const MIC_TOAST = {
  onTitle: 'Microphone is ON',
  onText: 'You can start speaking now...',
  noSupportTitle: 'Microphone not available',
  noSupportText: 'Voice typing does not work in this browser.',
  lang: 'en-US',
}

const HISTORY = {
  title: 'Vitals History',
  columns: [
    { key: 'refNo', label: 'Ref No' },
    { key: 'date', label: 'Date' },
    { key: 'pulse', label: 'Pulse' },
    { key: 'bp', label: 'BP' },
    { key: 'temp', label: 'Temp' },
    { key: 'resp', label: 'Resp' },
    { key: 'weight', label: 'Weight' },
    { key: 'height', label: 'Height' },
    { key: 'o2sat', label: 'O2Sat' },
    { key: 'pain', label: 'Pain Grade' },
    { key: 'print', label: 'Print' },
  ],
  empty: 'No vitals record found.',
  print: 'Print',
}

/* Lines on the Vitals History Chart (BP uses the top number) */
const CHART = {
  title: 'Vitals History Chart',
  empty: 'Select a patient to see the vitals chart.',
  max: 200,
  ticks: [0, 50, 100, 150, 200],
  series: [
    { key: 'pulse', label: 'Pulse', color: 'var(--navy)' },
    { key: 'bp', label: 'BP (Sys)', color: 'var(--coral)' },
    { key: 'temp', label: 'Temp', color: 'var(--green-dot)' },
    { key: 'resp', label: 'Resp', color: 'var(--stone)' },
    { key: 'o2sat', label: 'O2Sat', color: 'var(--coral-dark)' },
  ],
}

/* ---------- Search O.P.D No popup ---------- */
const OPD_POPUP = {
  title: 'Search O.P.D No',
  from: 'From Date:',
  to: 'To Date:',
  search: 'Search',
  columns: [
    { key: 'action', label: 'Action' },
    { key: 'mrNo', label: 'M.R.No' },
    { key: 'patientName', label: 'Patient Name' },
    { key: 'relationName', label: 'Relative Name' },
    { key: 'gender', label: 'Gender' },
    { key: 'cnic', label: 'CNIC' },
    { key: 'phone', label: 'Phone' },
    { key: 'age', label: 'Age' },
  ],
  empty: 'No records found',
  select: 'Select',
  close: 'Close',
  footer: 'BBS HealthMatrix',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  noPatient: 'Please select a patient first (Search O.P.D No).',
  noVitals: 'Please enter at least one vital.',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to save these vitals?',
  nameLabel: 'PATIENT NAME',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample data (date = days from today, so the lists always have records) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* O.P.D patients (Search O.P.D No popup) with their saved vitals */
const OPD_PATIENTS = [
  {
    id: 1,
    opdNo: 'OPD-3301',
    mrNo: '2026/000095',
    prefix: 'Mr.',
    patientName: 'ZARAK KHAN',
    relation: 'S/O',
    relationName: 'GUL KHAN',
    gender: 'Male',
    age: '26',
    ageUnit: 'Years',
    cnic: '53404-5446448-4',
    phone: '03413409279',
    date: daysAgo(0),
    vitals: [
      { refNo: 'VT-0101', date: daysAgo(40), pulse: '84', bp: '130/85', temp: '99.1', resp: '20', weight: '72', height: '172', o2sat: '96', pain: '3' },
      { refNo: 'VT-0118', date: daysAgo(12), pulse: '78', bp: '124/82', temp: '98.6', resp: '18', weight: '71', height: '172', o2sat: '97', pain: '2' },
      { refNo: 'VT-0131', date: daysAgo(0), pulse: '76', bp: '120/80', temp: '98.4', resp: '16', weight: '71', height: '172', o2sat: '98', pain: '1' },
    ],
  },
  {
    id: 2,
    opdNo: 'OPD-3302',
    mrNo: '2026/000101',
    prefix: 'Mrs.',
    patientName: 'AYESHA BIBI',
    relation: 'W/O',
    relationName: 'IMRAN KHAN',
    gender: 'Female',
    age: '32',
    ageUnit: 'Years',
    cnic: '42201-7654321-2',
    phone: '03117654321',
    date: daysAgo(0),
    vitals: [
      { refNo: 'VT-0129', date: daysAgo(0), pulse: '92', bp: '110/70', temp: '100.2', resp: '22', weight: '58', height: '160', o2sat: '95', pain: '5' },
    ],
  },
  {
    id: 3,
    opdNo: 'OPD-3303',
    mrNo: '2026/000102',
    prefix: 'Master',
    patientName: 'HAMZA RAZA',
    relation: 'S/O',
    relationName: 'RAZA HUSSAIN',
    gender: 'Male',
    age: '8',
    ageUnit: 'Years',
    cnic: '',
    phone: '03215550001',
    date: daysAgo(0),
    vitals: [],
  },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
    userPlus: ['M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M3 21a7 7 0 0 1 14 0', 'M19 8v6', 'M16 11h6'],
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z'],
    idCard: ['M3 5h18v14H3z', 'M8 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M5.5 16a3 3 0 0 1 5 0', 'M14 10h4', 'M14 14h4'],
  heart: ['M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z'],
  list: ['M4 6h16', 'M4 12h16', 'M4 18h10'],
  chart: ['M4 20V4', 'M4 20h16', 'M7 15l4-5 3 3 5-6'],
  mic: ['M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'],
  stop: ['M7 7h10v10H7z'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  print: ['M7 8V3h10v5', 'M5 8h14v8H5z', 'M7 14h10v7H7z'],
  check: ['M5 12l5 5L20 7'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
}

export {
  PAGE,
  COUNTERS,
  PATIENT_CARD,
  PATIENT_INFO,
  VITALS,
  EMPTY_VITALS,
  FORM_TEXT,
  MIC_TOAST,
  HISTORY,
  CHART,
  OPD_POPUP,
  DIALOG_TEXT,
  MONTHS,
  OPD_PATIENTS,
  ICONS,
}
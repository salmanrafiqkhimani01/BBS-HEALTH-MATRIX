const PAGE = {
  eyebrow: 'PSYCHIATRIST · CLINICAL REMARKS',
  title: 'Clinical Remarks',
}

/* Clinical remarks saved (by save date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* ---------- Patient strip ---------- */
const PATIENT = {
  searchBtn: 'Search Patient',
  empty: '---',
  mrEmpty: 'MR-0000',
  opdEmpty: 'OPD-0000',
  active: 'ACTIVE',
  socialSaved: 'Social History ✓',
  socialMissing: 'No Social History',
  homeVisits: 'Home Visits',
  remarks: 'Remarks',
  scan: 'SCAN EMR',
}

/* Search OPD Patient popup */
const SEARCH = {
  title: 'Search OPD Patient',
  from: 'From Date',
  to: 'To Date',
  search: 'Search Patient',
  searchHint: 'Name, OPD No or MR No',
  columns: ['Action', 'OPD No', 'Patient Name', 'Service Name', 'Age/Sex', 'Date'],
  select: 'Select',
  empty: 'No records found.',
  footer: 'BBS HealthMatrix',
  close: 'Close',
  monthsBack: 2,
}

/* ---------- Clinical assessment ---------- */
const ASSESSMENT = {
  title: 'Clinical Assessment',
  complaint: 'Presenting Complain',
  complaintHint: 'Symptoms...',
  medication: 'Current Medication',
  medicationHint: 'Ongoing meds...',
  diagnosis: 'Patient Diagnosis',
  diagnosisHint: '-- SELECT DIAGNOSIS TYPE --',
  physician: 'Community Physician Remarks',
  physicianHint: 'Physician notes...',
  doctor: 'Doctor / Psychologist Remarks',
  doctorHint: 'Enter detailed clinical observations here...',
  micStart: 'Start voice typing',
  micStop: 'Stop voice typing',
  mood: 'Current Mood State',
  risk: 'Risk Assessment',
}

const DIAGNOSES = [
  'Anxiety Disorder',
  'Mild Depression',
  'Obsessive Compulsive Disorder',
  'Bipolar Affective Disorder',
  'Schizoaffective Disorder',
]

const MOODS = ['Stable', 'Anxious', 'Depressed']

/* danger = shown in red when picked */
const RISKS = [
  { value: 'No Risk', danger: false },
  { value: 'Self Harm', danger: true },
]

/* ---------- Follow-up management ---------- */
const FOLLOW_UP = {
  title: 'Follow-Up Management',
  option: 'Scheduling Option:',
  systemDefault: 'System Default',
  custom: 'Custom Date',
  suggested: 'Suggested Date',
  customDate: 'Custom Follow-Up Date',
  /* System default follow-up = this many days after today */
  defaultDays: 14,
}

const BUTTONS = {
  print: 'Print Consultation Slip',
  reset: 'Reset',
  save: 'Save Record',
}

/* Starting values */
const DEFAULTS = {
  complaint: '',
  medication: '',
  diagnosis: '',
  physician: '',
  doctor: '',
  mood: 'Stable',
  risk: 'No Risk',
  schedule: 'system',
  customDate: '',
  print: false,
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  requiredMsg: 'Please select a patient first!',
  dateTitle: 'Date Required',
  dateMsg: 'Please pick a custom follow-up date.',
  savedTitle: 'Saved',
  savedMsg: 'Clinical remarks saved successfully.',
  ok: 'OK',
}

const TOAST = {
  reset: 'Form reset',
  noMic: 'Voice typing is not supported in this browser',
  listening: 'Listening... speak now',
}

/* Consultation slip (PDF) */
const SLIP = {
  hospital: 'BBS HealthMatrix',
  title: 'Psychiatry Consultation Slip',
  patient: 'Patient',
  mrNo: 'MR No',
  opdNo: 'OPD No',
  ageSex: 'Age/Sex',
  date: 'Date',
  followUp: 'Follow-Up Date',
  rows: [
    ['complaint', 'Presenting Complain'],
    ['medication', 'Current Medication'],
    ['diagnosis', 'Patient Diagnosis'],
    ['mood', 'Current Mood State'],
    ['risk', 'Risk Assessment'],
    ['doctor', 'Doctor / Psychologist Remarks'],
    ['physician', 'Community Physician Remarks'],
  ],
  footer: 'Design and Developed by BBS HealthMatrix',
}

/* Saved remarks are kept in the browser under STORE (a list, one item per record).
   The other two are read only, to show the links with Social History and Home Visit. */
const STORE = 'hims_clinical_remarks'
const SOCIAL_STORE = 'hims_social_history'
const VISIT_STORE = 'hims_home_visits'

/* ---------- Sample OPD patients (date = yyyy-mm-dd) ---------- */
const PATIENTS = [
  { opdNo: 'O-26-10-0512', mrNo: '2026/000110', title: 'Mr.', name: 'IMRAN ALI', relation: 'S/O', relative: 'ALI AHMED', gender: 'Male', age: '34', dob: '1992-03-14', phone: '03001234567', cnic: '42101-1234567-1', service: 'Psychiatry Consultation', date: '2026-10-21' },
  { opdNo: 'O-26-10-0488', mrNo: '2026/000108', title: 'Mrs.', name: 'SAMINA BIBI', relation: 'W/O', relative: 'TARIQ MEHMOOD', gender: 'Female', age: '41', dob: '1985-07-02', phone: '03217654321', cnic: '42201-7654321-2', service: 'Psychiatry Consultation', date: '2026-10-15' },
  { opdNo: 'O-26-10-0431', mrNo: '2026/000101', title: 'Mr.', name: 'ZARAK KHAN', relation: 'S/O', relative: 'GHULAM MUSTAFA', gender: 'Male', age: '26', dob: '1999-04-12', phone: '03331112233', cnic: '42101-1112223-3', service: 'Psychology Session', date: '2026-10-07' },
  { opdNo: 'O-26-09-2377', mrNo: '2026/000030', title: 'Mr.', name: 'UZAIR KHAN', relation: 'S/O', relative: 'ARIF KHAN', gender: 'Male', age: '22', dob: '2004-02-01', phone: '03215648978', cnic: '89789-4561321-8', service: 'Psychiatry Consultation', date: '2026-09-14' },
  { opdNo: 'O-26-09-2201', mrNo: '2026/000024', title: 'Ms.', name: 'HIRA NAZ', relation: 'D/O', relative: 'NAZIR AHMED', gender: 'Female', age: '19', dob: '2007-01-20', phone: '03451239876', cnic: '42301-9876543-4', service: 'Psychology Session', date: '2026-09-02' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  userSearch: ['M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M3 21a7 7 0 0 1 10-6.3', 'M17.5 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M20 19.5l2 2'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  calendarCheck: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4', 'M9 15l2 2 4-4'],
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2'],
  card: ['M3 5h18v14H3z', 'M7 10h4', 'M7 14h6', 'M15 10h2'],
  qr: ['M3 3h7v7H3z', 'M14 3h7v7h-7z', 'M3 14h7v7H3z', 'M6 6h1v1H6z', 'M17 6h1v1h-1z', 'M6 17h1v1H6z', 'M14 14h3v3h-3z', 'M20 14v3', 'M14 20h3', 'M20 20h1'],
  stethoscope: ['M6 3v6a4 4 0 0 0 8 0V3', 'M10 13v3a5 5 0 0 0 10 0v-2', 'M20 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  mic: ['M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  check: ['M5 12l5 5L20 7'],
}

export { PAGE, COUNTERS, PATIENT, SEARCH, ASSESSMENT, DIAGNOSES, MOODS, RISKS, FOLLOW_UP, BUTTONS, DEFAULTS, DIALOG_TEXT, TOAST, SLIP, STORE, SOCIAL_STORE, VISIT_STORE, PATIENTS, ICONS }
const PAGE = {
  eyebrow: 'PSYCHIATRIST · C.S.C ASSESSMENT',
  title: 'Counselling Session',
}

/* Counselling sessions saved (by save date) */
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
  screened: 'Screening ✓',
  notScreened: 'Not screened yet',
  sessions: 'Sessions',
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

/* ---------- Questions table ----------
   type: text (placeholder, number = digits only) or select (options).
   other: the option that opens an extra "please write" box. */
const TABLE_HEAD = { no: 'Q.No', question: 'Questions', answer: 'Answers' }
const SELECT_HINT = '--SELECT TYPE--'
const OTHER_HINT = 'Please write the problem'

const QUESTIONS = [
  { name: 'pszId', label: 'PSZ ID', type: 'text', placeholder: 'Enter PSZ ID' },
  { name: 'location', label: 'Screening ki Location', type: 'text', placeholder: 'Enter Location Name' },
  { name: 'sessionNo', label: 'Counselling Session No', type: 'text', placeholder: 'Enter Session Number', number: true },
  { name: 'counselor', label: 'Counselor Name', type: 'text', placeholder: "Enter Counselor's Full Name" },
  {
    name: 'feelingBefore',
    label: 'Patient session say pehlay kaisa mehsoos kar rahay thay?',
    type: 'select',
    options: ['Bauhat Bura', 'Bura', 'Na Acha, Na Bura', 'Acha', 'Bauhat Acha'],
  },
  {
    name: 'mainProblem',
    label: 'Patient ka bunyadi masla kia hai?',
    type: 'select',
    options: [
      'Ghar ke afraad se mutaaliq masail / pareshani',
      'Zaati taaluqat main masail',
      'Jismani bimaari, kamzori, ya takleef',
      'Rozmarrah zindagi main masail',
      'Nasha awar ashia ka istimaal',
      'Maali masail',
      'Jinsi masail',
      'Rozgaar ke masaail',
      'Taaleem kay masaail',
      'other',
    ],
    other: { value: 'other', name: 'mainProblemOther' },
  },
  {
    name: 'cooperation',
    label: 'Client ka Taawun',
    type: 'select',
    options: ['Taawn kar rahien hain', 'Bechain hain', 'Taawun nai kar rahien hain'],
  },
  {
    name: 'anxiety',
    label: 'Client kitni zyada ghabrahat main hain?',
    type: 'select',
    options: ['Bahut ghabrahat hai', 'Darmiyani ghabrahat hay', 'Thori bahut ghabrahat hay', 'Kabhi kabhar ghabrah rahien hain'],
  },
  { name: 'hygiene', label: 'Client ki saaf suthrayi', type: 'select', options: ['Bahut Buri', 'Normal', 'Acha'] },
  { name: 'attention', label: 'Client ka dehaan', type: 'select', options: ['Kum', 'Normal', 'Tez'] },
  {
    name: 'feelingAfter',
    label: 'Client Session k baad kaisa mehsoos kar rahay thay?',
    type: 'select',
    options: ['Bohat Bura', 'Bura', 'Neutral', 'Acha', 'Bohat Acha'],
  },
]

/* Every answer starts empty (mainProblemOther is the "other" box) */
const DEFAULTS = { ...Object.fromEntries(QUESTIONS.map((q) => [q.name, ''])), mainProblemOther: '' }

/* Previous sessions of the picked patient */
const HISTORY = {
  title: 'Previous Sessions',
  empty: 'No previous counselling sessions for this patient.',
  columns: ['Session No', 'Date', 'Counselor', 'Before', 'After', 'Main Problem'],
}

const BUTTONS = {
  save: 'Save Record',
  clear: 'Clear',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  requiredMsg: 'Please select a patient first!',
  emptyTitle: 'Answers Required',
  emptyMsg: 'Please answer at least one question before saving.',
  savedTitle: 'Saved',
  savedMsg: 'Counselling session saved successfully.',
  ok: 'OK',
}

const TOAST = {
  cleared: 'Form cleared',
}

/* Saved sessions are kept in the browser under STORE (a list, one item per session).
   SCREEN_STORE is the Screening page's list, used for the "Screening ✓" pill. */
const STORE = 'hims_counselling_sessions'
const SCREEN_STORE = 'hims_screening'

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
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2'],
  card: ['M3 5h18v14H3z', 'M7 10h4', 'M7 14h6', 'M15 10h2'],
  qr: ['M3 3h7v7H3z', 'M14 3h7v7h-7z', 'M3 14h7v7H3z', 'M6 6h1v1H6z', 'M17 6h1v1h-1z', 'M6 17h1v1H6z', 'M14 14h3v3h-3z', 'M20 14v3', 'M14 20h3', 'M20 20h1'],
  history: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4', 'M12 8v5l3 2'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  check: ['M5 12l5 5L20 7'],
}

export { PAGE, COUNTERS, PATIENT, SEARCH, TABLE_HEAD, SELECT_HINT, OTHER_HINT, QUESTIONS, DEFAULTS, HISTORY, BUTTONS, DIALOG_TEXT, TOAST, STORE, SCREEN_STORE, PATIENTS, ICONS }
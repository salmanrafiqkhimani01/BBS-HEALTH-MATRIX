const PAGE = {
  eyebrow: 'PSYCHIATRIST · HOME VISIT',
  title: 'Home Visit',
}

/* Home visits saved (by save date) */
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
  visits: 'Visits',
  socialSaved: 'Social History ✓',
  socialMissing: 'No Social History',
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
   type: select (options) or text (placeholder).
   onlyIf: the box is only open when another answer has this value. */
const TABLE_HEAD = { no: 'Q.No', question: 'Questions', answer: 'Answers' }
const SELECT_HINT = '--SELECT TYPE--'

const IMPROVED_SAME_WORST = ['Improved', 'Same', 'Worst']
const YES_NO = ['Yes', 'No']

const QUESTIONS = [
  { name: 'medicineUsage', label: 'Medicine Usage:', type: 'select', options: ['Regular', 'Irregular'] },
  { name: 'irregularReason', label: 'Reason of Irregular:', type: 'text', placeholder: 'Enter reason if irregular', onlyIf: { name: 'medicineUsage', value: 'Irregular' } },
  { name: 'illnessStatus', label: 'Illness Status:', type: 'select', options: IMPROVED_SAME_WORST },
  { name: 'functioningPlan', label: 'Daily Functioning Plan:', type: 'text', placeholder: 'Enter Plans' },
  { name: 'functioningProgress', label: 'Daily Functioning Progress:', type: 'select', options: IMPROVED_SAME_WORST },
  { name: 'needConsultation', label: 'Need Consultation:', type: 'select', options: ['Immediate', 'Routine'] },
  { name: 'needDaycare', label: 'Need Daycare:', type: 'select', options: YES_NO },
  { name: 'needMedicineReview', label: 'Need Medicine Review:', type: 'select', options: YES_NO },
  { name: 'needTherapies', label: 'Need Therapies:', type: 'select', options: ['None', 'Individual Therapy', 'Family Therapy'] },
  { name: 'familyAttitude', label: 'Family Attitude Toward Patient:', type: 'select', options: ['Helpful', 'Caring', 'Close'] },
  { name: 'natureOfStress', label: 'Nature of Stress:', type: 'select', options: ['Violence', 'Dominating', 'Argumentative'] },
  { name: 'positiveFactor', label: 'Positive Factor:', type: 'select', options: ['Helpful', 'Caring'] },
  {
    name: 'familyUnderstanding',
    label: 'Family Understanding of illness:',
    type: 'select',
    options: [
      'Know nothing about illness',
      'Know symptoms but think due to supernatural',
      'Start thinking it is a medical problem',
      'Bring to psychiatrist & show interest',
      'Fully understands the illness',
    ],
  },
  {
    name: 'familyInvolvement',
    label: 'Family involvement in illness:',
    type: 'select',
    options: [
      "Family feels its patient's own affair",
      'Family sympathetic verbally',
      'Wants to help but not understanding',
      'Brings to hospital but wants rest done by staff',
      'Fully cooperative in all steps',
    ],
  },
]

/* Every answer starts empty */
const DEFAULTS = Object.fromEntries(QUESTIONS.map((q) => [q.name, '']))

const BUTTONS = {
  save: 'Save Visit Data',
  clear: 'Clear',
}

const DIALOG_TEXT = {
  requiredTitle: 'Patient Required',
  requiredMsg: 'Please search and select a patient first.',
  emptyTitle: 'Answers Required',
  emptyMsg: 'Please answer at least one question before saving.',
  savedTitle: 'Saved',
  savedMsg: 'Home visit data saved successfully.',
  ok: 'OK',
}

const TOAST = {
  cleared: 'Form cleared',
}

/* Saved home visits are kept in the browser under this name (a list, one item per visit).
   SOCIAL_STORE is the Social History page's list, used for the "Social History ✓" pill. */
const STORE = 'hims_home_visits'
const SOCIAL_STORE = 'hims_social_history'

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
  home: ['M3 11l9-7 9 7', 'M5 10v10h14V10', 'M10 20v-6h4v6'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2'],
  card: ['M3 5h18v14H3z', 'M7 10h4', 'M7 14h6', 'M15 10h2'],
  qr: ['M3 3h7v7H3z', 'M14 3h7v7h-7z', 'M3 14h7v7H3z', 'M6 6h1v1H6z', 'M17 6h1v1h-1z', 'M6 17h1v1H6z', 'M14 14h3v3h-3z', 'M20 14v3', 'M14 20h3', 'M20 20h1'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  eraser: ['M16 4l4 4-10 10H6l-2-2z', 'M13 7l4 4', 'M6 20h14'],
  check: ['M5 12l5 5L20 7'],
}

export { PAGE, COUNTERS, PATIENT, SEARCH, TABLE_HEAD, SELECT_HINT, QUESTIONS, DEFAULTS, BUTTONS, DIALOG_TEXT, TOAST, STORE, SOCIAL_STORE, PATIENTS, ICONS }
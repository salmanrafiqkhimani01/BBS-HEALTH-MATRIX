const PAGE = {
  eyebrow: 'PSYCHIATRIST · SOCIAL HISTORY',
  title: 'Social History',
}

/* Social histories saved (by save date) */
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

/* ---------- Form ----------
   Each row is a list of fields. span = width out of 12.
   type: radio (options), text (placeholder, rtl = typed right to left), select (options).
   A radio field with "text" also has a text box next to it. */
const FORM_TITLE = 'Social History & Assessment'

const YES_NO = [
  { value: 'yes', label: 'ہاں' },
  { value: 'no', label: 'نہیں' },
]

const ROWS = [
  [
    { type: 'radio', name: 'physicalDisability', label: 'Physical Disability', options: YES_NO, span: 4 },
    { type: 'text', name: 'disabilityDetails', label: 'Details (تفصیل)', span: 8, rtl: true },
  ],
  [
    { type: 'radio', name: 'substanceAbuse', label: 'Substance Abuse (نشہ)', options: YES_NO, span: 4 },
    { type: 'text', name: 'addictionDetails', label: 'Addiction Details (نشیہ کی قسم اور دورانیہ)', placeholder: 'Cigarette, Naswar, Alcohol, Ice etc.', span: 8, rtl: true },
  ],
  [
    { type: 'radio', name: 'medicationUse', label: 'Current Medication Use', options: YES_NO, span: 6, text: { name: 'medicationDetails', placeholder: 'Adwiyaat ki tafseel' } },
    {
      type: 'radio',
      name: 'socialSupport',
      label: 'Social Support (نگہداشت کرنے والا)',
      options: [
        { value: 'present', label: 'موجود' },
        { value: 'none', label: 'کوئی نہیں' },
      ],
      span: 6,
      text: { name: 'caregiver', placeholder: 'Caregiver Name/Relation (رشتہ)' },
    },
  ],
  [
    {
      type: 'radio',
      name: 'houseNature',
      label: 'House Nature',
      options: [
        { value: 'rented', label: 'کرایہ' },
        { value: 'owned', label: 'ذاتی' },
        { value: 'homeless', label: 'بے گھر' },
      ],
      span: 4,
    },
    {
      type: 'radio',
      name: 'structure',
      label: 'Structure (گھر کی بناوٹ)',
      options: [
        { value: 'pakka', label: 'پکا' },
        { value: 'kacha', label: 'کچا' },
      ],
      span: 4,
    },
    {
      type: 'select',
      name: 'familySystem',
      label: 'Family System (خاندانی نظام)',
      options: [
        { value: 'nuclear', label: 'Nuclear (انفرادی)' },
        { value: 'joint', label: 'Joint (مشترکہ)' },
        { value: 'extended', label: 'Extended' },
      ],
      span: 4,
    },
  ],
  [
    { type: 'text', name: 'familyMembers', label: 'Total Family Members', placeholder: 'کل تعداد', span: 3, rtl: true, number: true },
    { type: 'text', name: 'totalRooms', label: 'Total Rooms (کمروں کی تعداد)', placeholder: 'کمرے', span: 3, rtl: true, number: true },
    { type: 'text', name: 'monthlyIncome', label: 'Monthly Income', placeholder: 'ماہانہ آمدنی', span: 3, rtl: true, number: true },
    {
      type: 'select',
      name: 'legalIssues',
      label: 'Legal Issues (قانونی معاملات)',
      options: [
        { value: 'no', label: 'No' },
        { value: 'yes', label: 'Yes (تفصیل لکھیں)' },
      ],
      span: 3,
    },
  ],
  [
    { type: 'text', name: 'sourceRide', label: 'Source Ride', placeholder: 'ذریعہ سواری', span: 3, rtl: true },
    { type: 'text', name: 'education', label: 'Education (تعلیم)', placeholder: 'Primary/Matrix etc.', span: 3, rtl: true },
    { type: 'text', name: 'remarks', label: 'General Remarks (دیگر مشاہدات)', placeholder: 'کوئی اور خاص بات', span: 6, rtl: true },
  ],
]

/* Starting values (the old site's defaults) */
const DEFAULTS = {
  physicalDisability: 'no',
  disabilityDetails: '',
  substanceAbuse: 'no',
  addictionDetails: '',
  medicationUse: 'no',
  medicationDetails: '',
  socialSupport: 'present',
  caregiver: '',
  houseNature: 'rented',
  structure: 'pakka',
  familySystem: 'nuclear',
  familyMembers: '',
  totalRooms: '',
  monthlyIncome: '',
  legalIssues: 'no',
  sourceRide: '',
  education: '',
  remarks: '',
}

const BUTTONS = {
  save: 'Save | Update',
  clear: 'Clear',
}

const DIALOG_TEXT = {
  requiredTitle: 'Patient Required',
  requiredMsg: 'Please search and select a patient first.',
  savedTitle: 'Saved',
  savedMsg: 'Social history saved successfully.',
  updatedMsg: 'Social history updated successfully.',
  ok: 'OK',
}

const TOAST = {
  loaded: 'Saved social history loaded for this patient',
  cleared: 'Form cleared',
}

/* Saved social histories (by OPD No) are kept in the browser under this name */
const STORE = 'hims_social_history'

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
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  userSearch: ['M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M3 21a7 7 0 0 1 10-6.3', 'M17.5 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M20 19.5l2 2'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  users: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M17 4a3.5 3.5 0 0 1 0 7', 'M19 14a6 6 0 0 1 3 7'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2'],
  card: ['M3 5h18v14H3z', 'M7 10h4', 'M7 14h6', 'M15 10h2'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  eraser: ['M16 4l4 4-10 10H6l-2-2z', 'M13 7l4 4', 'M6 20h14'],
  check: ['M5 12l5 5L20 7'],
}

export { PAGE, COUNTERS, PATIENT, SEARCH, FORM_TITLE, ROWS, DEFAULTS, BUTTONS, DIALOG_TEXT, TOAST, STORE, PATIENTS, ICONS }
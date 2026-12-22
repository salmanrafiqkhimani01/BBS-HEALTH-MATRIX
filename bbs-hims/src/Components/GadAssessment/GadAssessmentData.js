const PAGE = {
  eyebrow: 'PSYCHIATRIST · G.A.D ASSESSMENT',
  title: 'General Anxiety Disorder',
}

/* G.A.D assessments saved (by save date) */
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
  screenYes: 'Screening S9: Yes',
  screenNo: 'Screening S9: No',
  notScreened: 'Not screened yet',
  saved: 'G.A.D saved ✓',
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

/* ---------- Questions table (Urdu, right to left) ---------- */
const TABLE_HEAD = { no: 'نمبر', question: 'مریض سے پوچھنے والے سوالات:۔', answer: 'جوابات', yes: 'ہاں', no2: 'نہیں' }

const QUESTIONS = [
  {
    id: 'N1a',
    text: 'کیا آپ معمول کی چیزوں کے بارے میں زیادہ پریشان رہتے ہیں؟ اگر مریض کو سمجھ نہ آئے کہ آپ کیا پوچھنا چاہ رہے ہیں تو ان سے دریافت کریں کہ کیا دوسرے لوگ آپکو یہ کہتے ہیں کہ آپ بہت پریشان رہتے ہیں؟ مثالیں دریافت کریں۔',
  },
  { id: 'N1b', text: 'کیا یہ فکر اور پریشانیاں دن کا زیادہ تر حصہ غالب رہتی ہیں؟' },
  {
    id: 'N1c',
    text: 'کیا مریض گھبراہٹ / تشویش خصوصاً کسی ایک چیز تک محدود ہے یا اس سے پہلے بیان کیے گئے کسی عارضے میں اسے زیادہ اچھے طریقے سے بیان کیا جا سکتا ہے۔',
  },
  { id: 'N2', text: 'کیا آپ کے لئے پریشانیوں پر قابو پانا مشکل ہو جاتا ہے؟' },
  { id: 'N3b', text: 'آپ جسمانی تناؤ کا شکار رہے؟' },
  { id: 'N3c', text: 'تھکاوٹ اور کمزوری محسوس کی؟ یا جلد تھک جاتے تھے؟' },
  { id: 'N3d', text: 'توجہ مرکوز کرنے میں مشکل پیش آئی یا ایسا لگا آپ کا ذہن خالی ہو گیا ہے؟' },
  {
    id: 'N3f',
    text: 'سونے میں مشکل پیش آئی مثلاً نیند دیر سے آئی، آدھی رات کو اٹھ گئے، صبح جلدی بیدار ہو گئے یا نیند پہلے سے زیادہ آنے لگی؟',
  },
  { id: 'N3g', text: 'کیا N3 کے 3 یا اس سے زائد جواب "ہاں" ہیں؟' },
  { id: 'N5', text: 'کیا (سمری ۲) \'رول آؤٹ آرگینک کاز\' کا جواب "ہاں" میں ہے؟' },
]

/* Every answer starts on "No" (same as the old site) */
const DEFAULTS = Object.fromEntries(QUESTIONS.map((q) => [q.id, 'no']))

/* N3g is filled in by itself from these answers (3 or more "Yes" = Yes).
   It can still be changed by hand. */
const N3_GROUP = ['N3b', 'N3c', 'N3d', 'N3f']
const N3_TOTAL = 'N3g'
const N3_NEEDED = 3
const AUTO_TAG = 'Auto'

/* Result guide (the doctor makes the final decision).
   Criteria met when every answer below matches. */
const RESULT = {
  title: 'Assessment Result',
  note: 'Guide only — the doctor confirms the diagnosis.',
  yesCount: 'Yes answers',
  met: 'G.A.D criteria met',
  notMet: 'G.A.D criteria not met',
  rule: { N1a: 'yes', N1b: 'yes', N1c: 'no', N2: 'yes', N3g: 'yes', N5: 'no' },
  checks: [
    { id: 'N1a', label: 'N1a = Yes' },
    { id: 'N1b', label: 'N1b = Yes' },
    { id: 'N1c', label: 'N1c = No' },
    { id: 'N2', label: 'N2 = Yes' },
    { id: 'N3g', label: 'N3g = Yes' },
    { id: 'N5', label: 'N5 = No' },
  ],
}

const BUTTONS = {
  save: 'Save Record',
  clear: 'Clear',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  requiredMsg: 'Please select a patient first!',
  savedTitle: 'Saved',
  savedMsg: 'G.A.D assessment saved successfully.',
  updatedMsg: 'G.A.D assessment updated successfully.',
  ok: 'OK',
}

const TOAST = {
  loaded: 'Saved G.A.D assessment loaded for this patient',
  cleared: 'Form cleared',
}

/* Saved assessments (by OPD No) are kept in the browser under STORE.
   SCREEN_STORE is the Screening page's list; its S9 answer is the worry question. */
const STORE = 'hims_gad_assessment'
const SCREEN_STORE = 'hims_screening'
const SCREEN_QUESTION = 'S9'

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
  clipboard: ['M9 4h6v3H9z', 'M7 5H5v16h14V5h-2', 'M9 12h6', 'M9 16h4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  check: ['M5 12l5 5L20 7'],
}

export { PAGE, COUNTERS, PATIENT, SEARCH, TABLE_HEAD, QUESTIONS, DEFAULTS, N3_GROUP, N3_TOTAL, N3_NEEDED, AUTO_TAG, RESULT, BUTTONS, DIALOG_TEXT, TOAST, STORE, SCREEN_STORE, SCREEN_QUESTION, PATIENTS, ICONS }
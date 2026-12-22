const PAGE = {
  eyebrow: 'PSYCHIATRIST · P.D ASSESSMENT',
  title: 'Psychotic Disorders',
}

/* P.D assessments saved (by save date) */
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
  screenYes: 'Screening S17–S23: Yes',
  screenNo: 'Screening S17–S23: No',
  notScreened: 'Not screened yet',
  saved: 'P.D saved ✓',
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

const STILL_TRUE = 'اگر ہاں تو کیا آپ کو آج کل بھی ان باتوں پر یقین ہے؟'

const QUESTIONS = [
  { id: 'K1a', text: 'کیا کبھی آپ کو اس بات کا یقین ہوا کہ لوگ آپ کی جاسوسی کر رہے ہیں یا کوئی آپ کے خلاف سازش کر رہا ہے یا آپ کو نقصان پہنچانے کی کوشش کر رہا ہے؟' },
  { id: 'K1b', text: STILL_TRUE },
  { id: 'K2a', text: 'کیا کبھی آپ کو اس بات کا یقین ہوا کہ کوئی آپ کا ذہن پڑھ رہا ہے یا کوئی آپ کی سوچیں سن سکتا ہے؟ یا آپ خود کسی کا ذہن پڑھ سکتے ہیں؟' },
  { id: 'K2b', text: STILL_TRUE },
  { id: 'K3a', text: 'کیا کبھی آپ کو یقین رہا ہے کہ کوئی بیرونی طاقت یا شخص آپ کے ذہن میں سوچیں داخل کر رہا ہے یا آپ پر کسی کا سایہ یا قبضہ ہے؟' },
  { id: 'K3b', text: STILL_TRUE },
  { id: 'K4a', text: 'کیا کبھی آپ کو ایسا لگا کہ ٹی وی، ریڈیو یا اخبار کے ذریعے آپ کو کوئی خصوصی پیغام بھیجا جا رہا ہے؟' },
  { id: 'K4b', text: STILL_TRUE },
  { id: 'K5a', text: 'کیا آپ کے دوستوں یا رشتے داروں نے کبھی آپ کے خیالات کو غیر معمولی یا عجیب سمجھا؟ (جیسے عظمت کا وہم یا شدید حسد)' },
  { id: 'K5b', text: 'اگر ہاں تو کیا وہ آج کل بھی آپ کے خیالات کے بارے میں یہی رائے رکھتے ہیں؟' },
  { id: 'K6a', text: 'کیا آپ کو کبھی ایسی آوازیں سنائی دیں جو دوسروں کو نہ سنائی دیتی ہوں؟ (جو آپ پر تبصرہ کرتی ہوں)' },
  { id: 'K6b', text: 'اگر ہاں تو کیا آپ کو یہ آوازیں پچھلے مہینے میں سنائی دیں؟' },
  { id: 'K7a', text: 'کیا آپ کو جاگتے ہوئے ایسی چیزیں نظر آئیں جو دوسرے لوگوں کو نظر نہیں آئیں؟' },
  { id: 'K7b', text: 'اگر ہاں تو کیا پچھلے ماہ میں بھی ایسی چیزیں دکھائی دیں؟' },
  { id: 'K8a', text: 'کیا مریض نے کبھی ماضی میں بے ربط یا الٹی سیدھی باتیں کیں؟' },
  { id: 'K8b', text: 'کیا مریض اب بھی گفتگو میں بے قاعدگی یا بے ربط باتیں کر رہا ہے؟' },
  { id: 'K9', text: 'کیا مریض میں کبھی بھی بدنظم یا جمودی رویے (Catatonic behavior) موجود تھے؟' },
  { id: 'K10a', text: 'کیا ماضی میں کند مزاجی، کم گوئی یا سستی (Negative Symptoms) کی علامات تھیں؟' },
  { id: 'K10b', text: 'کیا ابھی انٹرویو کے دوران کند مزاجی یا کم گوئی کی علامات نمایاں ہیں؟' },
]

/* Every answer starts on "No" (same as the old site) */
const DEFAULTS = Object.fromEntries(QUESTIONS.map((q) => [q.id, 'no']))

/* Each symptom: "ever" question (a) and "still now" question (b).
   b can only be Yes when a is Yes: picking b = Yes also sets a = Yes,
   and picking a = No also sets b = No. K9 has no "now" question. */
const PAIRS = [
  { ever: 'K1a', now: 'K1b', label: 'Persecution' },
  { ever: 'K2a', now: 'K2b', label: 'Mind reading' },
  { ever: 'K3a', now: 'K3b', label: 'Thought insertion' },
  { ever: 'K4a', now: 'K4b', label: 'Special messages' },
  { ever: 'K5a', now: 'K5b', label: 'Strange ideas' },
  { ever: 'K6a', now: 'K6b', label: 'Hearing voices' },
  { ever: 'K7a', now: 'K7b', label: 'Seeing things' },
  { ever: 'K8a', now: 'K8b', label: 'Disorganised speech' },
  { ever: 'K9', now: null, label: 'Catatonic behaviour' },
  { ever: 'K10a', now: 'K10b', label: 'Negative symptoms' },
]


const BUTTONS = {
  save: 'Save Record',
  clear: 'Clear',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  requiredMsg: 'Please select a patient first!',
  savedTitle: 'Saved',
  savedMsg: 'P.D assessment saved successfully.',
  updatedMsg: 'P.D assessment updated successfully.',
  ok: 'OK',
}

const TOAST = {
  loaded: 'Saved P.D assessment loaded for this patient',
  cleared: 'Form cleared',
}

/* Saved assessments (by OPD No) are kept in the browser under STORE.
   SCREEN_STORE is the Screening page's list; S17–S23 are its psychosis questions. */
const STORE = 'hims_pd_assessment'
const SCREEN_STORE = 'hims_screening'
const SCREEN_QUESTIONS = ['S17', 'S18', 'S19', 'S20', 'S21', 'S22', 'S23']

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
  
  close: ['M6 6l12 12', 'M18 6L6 18'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  check: ['M5 12l5 5L20 7'],
}

export { PAGE, COUNTERS, PATIENT, SEARCH, TABLE_HEAD, QUESTIONS, DEFAULTS, PAIRS, BUTTONS, DIALOG_TEXT, TOAST, STORE, SCREEN_STORE, SCREEN_QUESTIONS, PATIENTS, ICONS }
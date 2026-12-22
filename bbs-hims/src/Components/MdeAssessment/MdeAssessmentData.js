const PAGE = {
  eyebrow: 'PSYCHIATRIST · M.D.E ASSESSMENT',
  title: 'Major Depressive Episode (A)',
}

/* M.D.E assessments saved (by save date) */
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
  screenYes: 'Screening S1/S2: Yes',
  screenNo: 'Screening S1/S2: No',
  notScreened: 'Not screened yet',
  saved: 'M.D.E saved ✓',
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
  { id: 'A1', text: 'کیا آپ کبھی دو ہفتوں کے لیے ہر روز یا دن کا زیادہ حصہ مسلسل اداس یا غمگین یا نا امید رہے؟' },
  {
    id: 'A2',
    text: 'کیا کبھی آپ کی دو ہفتوں کے لیے زیادہ تر چیزوں سے دلچسپی کم ہو گئی تھی یا جن چیزوں میں آپ کو اکثر مزا آتا تھا ان میں آپ کو کم مزا آ رہا تھا؟',
  },
  {
    id: 'A3',
    text: 'کیا آپ کی بھوک کم یا زیادہ ہوئی؟ اور کیا ایسا تقریباً روزانہ ہوا؟ کیا آپ کا وزن کسی کوشش کے بغیر کم یا زیادہ ہو گیا؟ (یعنی تبدیلی ایک ماہ میں وزن کا ۵ فیصد، یا ۸۰ کلو کے انسان میں ۸ پونڈ / ۳.۵ کلو ہوتی ہے)۔',
  },
  {
    id: 'A3b',
    text: 'کیا آپ کو تقریباً روزانہ رات کو سونے میں مشکلات کا سامنا کرنا پڑا؟ (مشکل سے نیند آنا، بیچ رات میں اٹھ جانا، صبح جلدی اٹھ جانا یا زیادہ نیند آنا)۔',
  },
  {
    id: 'A3c',
    text: 'کیا آپ پہلے کے مقابلے میں زیادہ سست رفتاری سے بولنے اور حرکت کرنے لگے؟ یا تقریباً روزانہ آپ بے چین رہتے ہیں یا ٹک کر بیٹھنا مشکل ہوتا ہو؟ کیا کسی نے بھی یہی محسوس یا نوٹس کیا؟',
  },
  { id: 'A3d', text: 'کیا تقریباً روزانہ آپ تھکاوٹ محسوس کرنے لگے یا آپ کی جسمانی توانائی کم یا ختم ہو گئی؟' },
  { id: 'A3e', text: 'کیا آپ کے لئے تقریباً روزانہ کسی چیز پر توجہ مرکوز کرنا یا فیصلہ کرنا مشکل ہوا ہو؟' },
  {
    id: 'A3f',
    text: 'کیا آپ کے ذہن میں متواتر موت کے خیالات (مر جانے کا ڈر یہاں شامل نہیں ہے) آئے؟ یا اپنی زندگی ختم کرنے کے خیالات آئے؟ یا اپنی زندگی کو ختم کرنے کا کوئی ارادہ کیا یا منصوبہ بنایا؟ کیا آپ نے کبھی خودکشی کرنے کی کوشش کی؟ اگر کسی ایک کا جواب بھی ہاں میں ہو تو ہاں پر نشان لگائیں۔',
  },
  {
    id: 'A4',
    text: 'کیا ان علامتوں کی وجہ سے آپ کی زندگی میں کسی بھی طرح سے نمایاں مشکلات درپیش آئیں؟ جیسے گھر پر، تعلیمی جگہ پر، کام کاج پر، لوگوں سے تعلقات میں، سماجی طور پر یا کسی بھی طرح سے، اور کیا آپ کی کارکردگی میں پہلے کے مقابلے میں فرق آیا؟',
  },
  {
    id: 'A5a',
    text: 'اداسی کی بیماری کے دوران کیا کبھی ایسا ہوا کہ دو ماہ کے لیے آپ بالکل ٹھیک ہو گئے اور آپ کو اداسی اور دلچسپی کے کم ہونے جیسا کوئی مسئلہ نہ رہا؟',
  },
  { id: 'A5b', text: 'کیا ۵ یا اس سے زائد (اے ون - اے تھری) کے جوابات \'ہاں\' میں تھے اور اے فور کا جواب اسی وقت مناسبت سے \'ہاں\' میں ہے؟' },
  { id: 'A5c', text: 'کیا (سمری ۲) \'رول آؤٹ آرگینک کاز\' کا جواب \'ہاں\' میں ہے؟' },
  { id: 'A5d', text: 'واضح کریں کہ دورہ موجودہ ہے۔' },
  { id: 'A5e', text: 'واضح کریں کہ دورہ ماضی کا ہے۔' },
  { id: 'A5f', text: 'اگر اے فائیو کا جواب ہاں میں ہے تو دورہ بار بار (ریکرنٹ) کا ہے۔' },
]

/* Every answer starts on "No" (same as the old site) */
const DEFAULTS = Object.fromEntries(QUESTIONS.map((q) => [q.id, 'no']))

/* A5b is filled in by itself: Yes when 5 or more of the group are Yes and A4 is Yes.
   It can still be changed by hand. */
const AUTO = {
  target: 'A5b',
  group: ['A1', 'A2', 'A3', 'A3b', 'A3c', 'A3d', 'A3e', 'A3f'],
  needed: 5,
  also: ['A4'],
}
const AUTO_TAG = 'Auto'

/* Only one answer of each pair can be Yes (current episode / past episode) */
const EXCLUSIVE = [['A5d', 'A5e']]

/* When A3f (thoughts of death / suicide) is Yes, point to the Suicidality page */
const SUICIDE_LINK = {
  id: 'A3f',
  text: 'A3f is Yes — thoughts of death or suicide. Please complete the Suicidality Assessment.',
  button: 'Open Suicidality Assessment',
  path: '/psychiatrist/suicidality-assessment',
}

/* Result guide (the doctor makes the final decision).
   Criteria met when every answer below matches. */
const RESULT = {
  title: 'Assessment Result',
  note: 'Guide only — the doctor confirms the diagnosis.',
  yesCount: 'Yes answers',
  met: 'M.D.E criteria met',
  notMet: 'M.D.E criteria not met',
  rule: { A5b: 'yes', A5c: 'no' },
  checks: [
    { id: 'A5b', label: 'A5b = Yes' },
    { id: 'A5c', label: 'A5c = No' },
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
  savedMsg: 'M.D.E assessment saved successfully.',
  updatedMsg: 'M.D.E assessment updated successfully.',
  ok: 'OK',
}

const TOAST = {
  loaded: 'Saved M.D.E assessment loaded for this patient',
  cleared: 'Form cleared',
}

/* Saved assessments (by OPD No) are kept in the browser under STORE.
   SCREEN_STORE is the Screening page's list; S1 and S2 are its depression questions. */
const STORE = 'hims_mde_assessment'
const SCREEN_STORE = 'hims_screening'
const SCREEN_QUESTIONS = ['S1', 'S2']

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
  arrow: ['M5 12h14', 'M13 6l6 6-6 6'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  check: ['M5 12l5 5L20 7'],
}

export { PAGE, COUNTERS, PATIENT, SEARCH, TABLE_HEAD, QUESTIONS, DEFAULTS, AUTO, EXCLUSIVE, SUICIDE_LINK, AUTO_TAG, RESULT, BUTTONS, DIALOG_TEXT, TOAST, STORE, SCREEN_STORE, SCREEN_QUESTIONS, PATIENTS, ICONS }
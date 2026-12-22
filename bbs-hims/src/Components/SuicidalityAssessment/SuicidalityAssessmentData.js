const PAGE = {
  eyebrow: 'PSYCHIATRIST · SUICIDALITY ASSESSMENT',
  title: 'Suicidality',
}

/* Suicidality assessments saved (by save date) */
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
  screenYes: 'Screening S3: Yes',
  screenNo: 'Screening S3: No',
  notScreened: 'Not screened yet',
  mdeYes: 'M.D.E A3f: Yes',
  mdeNo: 'M.D.E A3f: No',
  noMde: 'No M.D.E yet',
  saved: 'Suicidality saved ✓',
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
    id: 'B1',
    text: 'کیا آپ کے ساتھ کوئی حادثہ پیش آیا؟ حادثاتاً اپنی ادویات زیادہ مقدار میں کھا لینا بھی اس میں شامل ہے۔ اگر بی ون کا جواب نہیں ہے تو بی ٹو پر پہنچ جائیں اگر بی ون کا جواب ہاں میں ہے تو (بی ون اے) پوچھیں۔',
  },
  {
    id: 'B1a',
    text: 'کیا آپ نے کسی حادثے میں خود کو نقصان پہنچانے کا ارادہ کیا یا منصوبہ بنایا ہو؟ چاہے واضح خطرات کو نظر انداز کیا ہو یا خود جان بوجھ کر حادثہ کیا ہو؟ اگر (بی ون اے) کا جواب نہیں ہے تو (بی ٹو) پر پہنچ جائیں اگر (بی ون اے) کا جواب ہاں میں ہے تو (بی ون بی) پوچھیں۔',
  },
  { id: 'B1b', text: 'کیا آپ کسی حادثے کے سبب مرنے کا ارادہ رکھتے تھے؟' },
  {
    id: 'B2',
    text: 'کیا آپ نے چاہے ایک لمحے کے لئے ہی (سہی مگر) سوچا کہ بہتر ہے کہ آپ کو موت آجائے یا خواہش کی کہ آپ مر جائیں یا آپ کو مر جانا چاہیے۔',
  },
  {
    id: 'B3',
    text: 'کیا آپ نے چاہے ایک لمحے کے لیے ہی اپنے آپ کو نقصان پہنچانے، تکلیف دینے یا زخمی کرنے کے بارے میں سوچا؟ جس کے ساتھ کم از کم کچھ ارادہ ہو یا اس بات کی معلومات ہو کہ نتیجتاً آپ کی جان جا سکتی ہے۔ یا آپ نے خودکشی کرنے کا سوچا ہو؟ اگر (بی ٹو) اور (بی تھری) کے جوابات نہیں میں ہیں تو (بی فور) پر پہنچ جائیں ورنہ پوچھیں۔',
  },
  { id: 'B3a', text: 'کبھی کبھار یہ سوچیں آئی ہیں؟' },
  { id: 'B3b', text: 'اکثر یہ سوچیں آئی ہیں؟' },
  { id: 'B3c', text: 'بہت اکثر یہ سوچیں آئی ہیں؟' },
  { id: 'B3d', text: 'ان سوچوں کی شدت ہلکی ہوتی ہے۔' },
  { id: 'B3e', text: 'ان سوچوں کی شدت درمیانی ہوتی ہے۔' },
  { id: 'B3f', text: 'ان سوچوں کی شدت شدید ہوتی ہے۔' },
  {
    id: 'B4',
    text: 'کیا آپ کو آواز یا آوازیں سنائی دیتی ہوں جو آپ کو خود کو مار ڈالنے کا کہتی ہوں یا آپ نے خودکشی کے متعلق خواب دیکھا ہو؟ (یا آپ نے ایسا خواب دیکھا ہو جس میں خودکشی کا مواد ہو)۔',
  },
  { id: 'B4a', text: 'اگر بی فور کا جواب ہاں ہے تو کیا وہ آواز تھی یا آوازیں تھیں؟' },
  { id: 'B5', text: 'کیا آپ کے ذہن نے خودکشی کرنے کا کوئی طریقہ کار سوچا ہے؟' },
  { id: 'B6', text: 'کیا آپ نے ذہن میں خودکشی کرنے کا کوئی ذریعہ سوچا ہے؟ (کس سے۔ کس ذریعے سے)۔' },
  { id: 'B10', text: 'کیا آپ نے خودکشی کرنے کے ارادے پر عمل کرنے کا سوچا؟' },
  { id: 'B11a', text: 'کیا اس وقت خودکشی کے ذریعے مرنے کا ارادہ تھا؟' },
  { id: 'B11b', text: 'کیا اس وقت مستقبل میں خودکشی کے ذریعے مرنے کا ارادہ تھا؟' },
  { id: 'B12', text: 'کیا آپ نے خود کو مارنے کی ضرورت یا تحریک محسوس کی یا خود کو جلد یا بدیر مارنے کا منصوبہ بنایا؟' },
  { id: 'B12a', text: 'کیا آپ کا احساس خود کو مارنے کا تھا؟' },
  { id: 'B13', text: 'کیا آپ کو خود کو مارنے کی اس تحریک کو روکنے میں مشکل ہوئی؟' },
  {
    id: 'B14',
    text: 'کیا آپ نے خودکشی کرنے کے کوئی اقدامات اٹھائے جن میں آپ کو مرنے کی امید ہو یا مرنے کا ارادہ ہو؟ اس میں وہ وقت بھی شامل ہے جب آپ خود کو مارنے جا رہے تھے لیکن مداخلت ہو گئی۔',
  },
  { id: 'B15', text: 'کیا آپ نے خود کو جان بوجھ کر زخمی کیا جس میں آپ کا خود کو جان سے مارنے کا ارادہ نہیں تھا؟' },
  { id: 'B16', text: 'کیا آپ نے خودکشی کرنے کی کوشش کی (یا خود کو جان سے مارنے کی کوشش کی)؟' },
  { id: 'B17', text: 'اگلے تین ماہ میں اس بات کے کتنے امکانات ہیں کہ آپ خود کو مارنے کی کوشش کریں گے؟ (0% سے زائد پر \'ہاں\' منتخب کریں)' },
]

/* Every answer starts on "No" (same as the old site) */
const DEFAULTS = Object.fromEntries(QUESTIONS.map((q) => [q.id, 'no']))

/* Only one answer in each group can be Yes:
   how often the thoughts come, and how strong they are */
const EXCLUSIVE = [
  ['B3a', 'B3b', 'B3c'],
  ['B3d', 'B3e', 'B3f'],
]

/* A "Yes" on any of these is shown as a high-risk answer (intent, plan, urge, attempt) */
const HIGH_RISK = ['B1b', 'B10', 'B11a', 'B11b', 'B12', 'B13', 'B14', 'B16', 'B17']

/* Risk summary (the doctor makes the final decision) */
const RESULT = {
  title: 'Risk Summary',
  note: 'Guide only — the doctor makes the final risk assessment.',
  yesCount: 'Yes answers',
  levels: {
    none: 'No risk answers',
    some: 'Some risk answers — review with the doctor',
    high: 'High-risk answers present — urgent review',
  },
  alert: 'Yes answers on intent, plan, urge or attempt:',
}

const BUTTONS = {
  save: 'Save Record',
  clear: 'Clear',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  requiredMsg: 'Please select a patient first!',
  savedTitle: 'Saved',
  savedMsg: 'Suicidality assessment saved successfully.',
  updatedMsg: 'Suicidality assessment updated successfully.',
  ok: 'OK',
}

const TOAST = {
  loaded: 'Saved suicidality assessment loaded for this patient',
  cleared: 'Form cleared',
}

/* Saved assessments (by OPD No) are kept in the browser under STORE.
   Read only: the Screening page (S3) and the M.D.E page (A3f). */
const STORE = 'hims_suicidality_assessment'
const SCREEN_STORE = 'hims_screening'
const SCREEN_QUESTIONS = ['S3']
const MDE_STORE = 'hims_mde_assessment'
const MDE_QUESTION = 'A3f'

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

export { PAGE, COUNTERS, PATIENT, SEARCH, TABLE_HEAD, QUESTIONS, DEFAULTS, EXCLUSIVE, HIGH_RISK, RESULT, BUTTONS, DIALOG_TEXT, TOAST, STORE, SCREEN_STORE, SCREEN_QUESTIONS, MDE_STORE, MDE_QUESTION, PATIENTS, ICONS }
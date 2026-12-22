const PAGE = {
  eyebrow: 'PSYCHIATRIST · O.C.D ASSESSMENT',
  title: 'Obsessive Compulsive Disorder (G)',
}

/* O.C.D assessments saved (by save date) */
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
  screenYes: 'Screening S10/S11: Yes',
  screenNo: 'Screening S10/S11: No',
  notScreened: 'Not screened yet',
  saved: 'O.C.D saved ✓',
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
    id: 'G1a',
    text: 'کیا پچھلے مہینے کے دوران بار بار آنے والے خیالات، تحاریک، تصورات سے پریشان ہوئے جو آپکی مرضی کے خلاف ہو، ناخوشگوار اور غیر مناسب ہو یا زبردستی دماغ میں داخل ہوا ہو اور آپکے لئے تکلیف دہ ہو؟ مثلاً یہ خیال کہ آپ گندے ہیں یا یہ خوف کہ آپکو جراثیم لگ جائیں گے یا آپ سے دوسروں کو لگ جائیں گے یا آپ کسی کو نا چاہتے ہوئے نقصان پہنچا دیں گے یا یہ خوف کہ آپ ان سوچوں پر جلد بازی میں عمل کر بیٹھیں گے - یا یہ خوف کہ کسی قسم کی غلطی کے ذمہ دار آپ ہوں گے یا جنسی نوعیت کے وسوسے، تصور اور تحریکات یا چیزیں جمع کرنا یا مذہبی وسوسے وغیرہ؟',
  },
  {
    id: 'G1b',
    text: 'پچھلے مہینے کے دوران کیا آپنے ان خیالات یا تحاریک یا تصورات کو دبانے کی کوشش کی یا ان سے چھٹکارا حاصل کرنے کی کوشش میں آپ نے دھیان کسی اور سوچ یا کام میں لگایا؟',
  },
  { id: 'G2', text: 'کیا نظر انداز کرنے کی اور چھٹکارا حاصل کرنے کی کوشش کے باوجود خیالات آپ کے ذہن میں بار بار آجاتے ہیں؟' },
  {
    id: 'G3a',
    text: 'پچھلے ماہ کے دوران کیا آپکو کوئی کام بار بار کرنا پڑا جبکہ آپ نے روکنے کی کوشش کی مگر رک نہ سکے اور مجبور ہو گئے جیسے زیادہ دھلائی یا صفائی کرنا، چیزوں کا بار بار گننا یا چیک کرنا دہرانا، چیزوں کو خاص ترتیب سے رکھنا یا اسی طرح کے کوئی دوسرے توہماتی مناسک؟',
  },
  {
    id: 'G3b',
    text: 'آپ نے یہ مناسک (افعال) بے چینی یا بے آرامی یا پریشانی سے بچنے یا کم کرنے یا کچھ برا ہونے سے بچنے کیلیے کیے اور کیا یہ (آپ کے خیال میں) مناسک زیادہ اور بلاوجہ ہیں؟',
  },
  { id: 'G3c', text: 'کیا (G1a اور G1b) یا (G3a اور G3b) دونوں کے جواب "ہاں" ہیں؟' },
  {
    id: 'G4a',
    text: 'کیا پچھلے ایک ماہ سے یہ وسوسوں کی سوچیں اور جبری برتاؤ سے آپ کے روز کے معمولات یا گھر پر، تعلیمی جگہ پر، کام کاج پر، سماجی طور پر یا تعلقات میں یا کسی اور اہم طریقے سے نمایاں طور پر متاثر ہوئے ہیں یا یہ آپ کا ایک دن میں ایک گھنٹے سے زیادہ وقت لیتے ہیں؟ اور (چیک کریں کہ وسوسوں اور جبری برتاؤ کی علامات انفیکشن ہونے کے تین ہفتوں کے اندر تو نمایاں نہیں ہوئی ہیں)؟',
  },
  { id: 'G4b', text: 'اگر سمری نمبر ۲ کا جواب ہاں میں ہے۔ (رول آؤٹ آرگینیسٹی)؟' },
]

/* Every answer starts on "No" (same as the old site) */
const DEFAULTS = Object.fromEntries(QUESTIONS.map((q) => [q.id, 'no']))

/* G3c is filled in by itself: Yes when (G1a and G1b) or (G3a and G3b) are both Yes.
   It can still be changed by hand. */
const AUTO_PAIRS = [
  ['G1a', 'G1b'],
  ['G3a', 'G3b'],
]
const AUTO_TOTAL = 'G3c'
const AUTO_TAG = 'Auto'

/* Result guide (the doctor makes the final decision).
   Criteria met when every answer below matches. */
const RESULT = {
  title: 'Assessment Result',
  note: 'Guide only — the doctor confirms the diagnosis.',
  yesCount: 'Yes answers',
  met: 'O.C.D criteria met',
  notMet: 'O.C.D criteria not met',
  rule: { G3c: 'yes', G4a: 'yes', G4b: 'no' },
  checks: [
    { id: 'G3c', label: 'G3c = Yes' },
    { id: 'G4a', label: 'G4a = Yes' },
    { id: 'G4b', label: 'G4b = No' },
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
  savedMsg: 'O.C.D assessment saved successfully.',
  updatedMsg: 'O.C.D assessment updated successfully.',
  ok: 'OK',
}

const TOAST = {
  loaded: 'Saved O.C.D assessment loaded for this patient',
  cleared: 'Form cleared',
}

/* Saved assessments (by OPD No) are kept in the browser under STORE.
   SCREEN_STORE is the Screening page's list; S10 and S11 are its O.C.D questions. */
const STORE = 'hims_ocd_assessment'
const SCREEN_STORE = 'hims_screening'
const SCREEN_QUESTIONS = ['S10', 'S11']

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

export { PAGE, COUNTERS, PATIENT, SEARCH, TABLE_HEAD, QUESTIONS, DEFAULTS, AUTO_PAIRS, AUTO_TOTAL, AUTO_TAG, RESULT, BUTTONS, DIALOG_TEXT, TOAST, STORE, SCREEN_STORE, SCREEN_QUESTIONS, PATIENTS, ICONS }
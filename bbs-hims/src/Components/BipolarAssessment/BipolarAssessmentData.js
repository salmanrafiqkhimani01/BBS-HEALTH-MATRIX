const PAGE = {
  eyebrow: 'PSYCHIATRIST · BIPOLAR DISORDER ASSESSMENT',
  title: 'Bipolar Disorder',
}

/* Bipolar assessments saved (by save date) */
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
  screenYes: 'Screening S4/S5: Yes',
  screenNo: 'Screening S4/S5: No',
  notScreened: 'Not screened yet',
  saved: 'Bipolar saved ✓',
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
    id: 'C1a',
    text: 'کیا آپ کے خاندان میں جنون و یاسیت یا بائی پولر کی بیماری ہے۔ یا خاندان کے کسی فرد کے مزاج میں اتار چڑھاؤ آتا ہو جس کا انہوں نے دوائیوں کے ذریعے علاج کروایا ہو جیسے کہ لیتھیم، ایپیوال وغیرہ؟',
  },
  {
    id: 'C1b',
    text: 'کیا کبھی آپ کی زندگی میں ایسا دور آیا جب آپ خوشی یا موج کی حالت میں رہے ہوں یا آپ میں بہت توانائی آگئی ہو یا آپ خود کو کوئی بڑی چیز سمجھنے لگے ہوں۔ جس سے آپ مشکلات میں پھنس گئے ہوں یا دوسرے لوگوں کو خیال ہو کہ آپ میں کوئی تبدیلی آگئی ہے؟ (مگر اس وقت کو شامل نہ کریں جس میں آپ شراب یا ادویات کے اثر میں تھے)۔ اگر مریض آپکی بات سمجھ نہیں پا رہا ہو تو اسے بتائیں کہ خوشی یا موج سے مراد: بہت اچھا موڈ، زیادہ توانائی، زیادہ پھرتی، نیند کی بہت کم طلب، سوچوں میں تیزی، نئے خیالات کی بہتات، کام کرنے کی صلاحیت، امنگ، تخلیقی صلاحیت اور جلد بازی کے برتاؤ میں اضافہ ہے۔ زیادہ بات چیت یا زیادہ کام کرنا یا زیادہ پیسے خرچ کرنا۔ اگر اس سوال کا جواب نہیں ہے تو اگلے سوال کے خانے میں بھی نہیں کو سلیکٹ کریں۔ ورنہ پوچھیں۔',
  },
  { id: 'C1c', text: 'کیا آپ آج کل خوشی یا جوش کی کیفیت یا توانائی میں اضافہ محسوس کر رہے ہیں؟' },
  {
    id: 'C2a',
    text: 'کیا کبھی ایسا ہوا ہے کہ آپ لگاتار کئی دن چڑچڑے پن کا شکار رہے ہوں یہاں تک کہ گھر سے باہر لوگوں سے آپ کی تکرار (تو تو میں میں) ہو گئی ہو یا لڑائی جھگڑے تک نوبت آگئی ہو یا آپ کسی پر چیخے چلائے ہوں؟ کیا آپ کو یا دوسرے لوگوں کو لگا کہ آپ عام لوگوں کی نسبت زیادہ چڑچڑے یا غصیلے ہو گئے ہوں، چاہے آپ خود کو اس وقت ٹھیک ہی کیوں نہ سمجھ رہے ہوں؟',
  },
  { id: 'C2b', text: 'کیا آپ آج کل متواتر چڑچڑے پن کا شکار ہیں؟' },
  { id: 'C3a', text: 'کیا آپ نے یہ محسوس کیا کہ آپ وہ کچھ کر سکتے ہیں جو دوسرے نہیں کر سکتے یا یہ کہ آپ ایک اہم شخصیت ہیں؟' },
  { id: 'C3b', text: 'آپ نے نیند کی طلب پہلے سے کم محسوس کی مثلاً چند گھنٹے کی نیند آپ کے لیے کافی تھی؟' },
  { id: 'C3c', text: 'آپ نے یہ محسوس کیا کہ آپ بغیر رکے بہت زیادہ بولنے لگے یا بات کرتے رہنے کا دباؤ محسوس کرنے لگے؟' },
  { id: 'C3d', text: 'آپ کے ذہن میں سوچیں تیز تیز آنے لگیں یا آپ بات کرتے ہوئے اپنا موضوع جلدی جلدی بدلنے لگے۔' },
  { id: 'C3e', text: 'آپ کی توجہ آسانی سے منتشر ہو جاتی ہو اور کوئی چھوٹی سی چھوٹی بات بھی آپ کی توجہ ہٹا دیتی ہو؟' },
  {
    id: 'C3f',
    text: 'آپ کے کام کاج پر، تعلیمی ادارے میں، سماجی طور پر یا جنسی طور پر سرگرمیوں میں نمایاں تیزی آگئی ہو؟ یا آپ جسمانی یا ذہنی طور پر بے چین ہو گئے ہوں؟ ان سرگرمیوں کی تیزی بامقصد یا بغیر کسی مقصد کے ہو سکتی ہے۔',
  },
  {
    id: 'C3g',
    text: 'آپ مسرت انگیز سرگرمیوں میں اتنے گم ہو جانا چاہتے ہوں کہ خطرات اور نتائج کو نظر انداز کر دیا ہو؟ مثلاً فضول خرچی، خطرناک ڈرائیونگ یا جنسی سرگرمی میں صحیح غلط میں فرق نہ کیا ہو۔',
  },
  {
    id: 'C4',
    text: 'کیا ان علامات کی وجہ سے گھر پر، کام کاج کی جگہ پر، سماجی طور پر، باہمی تعلقات میں، تعلیمی جگہ پر یا کسی اور طریقے سے نمایاں مسائل کا سامنا کرنا پڑا؟',
  },
  { id: 'C5', text: 'کیا ان علامات کی وجہ سے آپ کے گزشتہ معاملات میں واضح تبدیلی آئی اور آپ پہلے سے مختلف ہو گئے؟' },
  { id: 'C6a', text: 'یہ علامات زیادہ سے زیادہ لگاتار تین دن تک رہیں۔' },
  { id: 'C6b', text: 'یہ علامات زیادہ سے زیادہ لگاتار چار، پانچ یا چھ دن تک رہیں یا اس سے زیادہ۔' },
  { id: 'C6c', text: 'یہ علامات زیادہ سے زیادہ لگاتار سات دن تک رہیں یا اس سے زیادہ۔' },
  { id: 'C7', text: 'کیا ان مسائل کی وجہ سے آپ کو ہسپتال میں داخل ہونا پڑا؟' },
]

/* Every answer starts on "No" (same as the old site) */
const DEFAULTS = Object.fromEntries(QUESTIONS.map((q) => [q.id, 'no']))

/* "Ever" question and its "nowadays" question.
   Picking now = Yes also sets ever = Yes, and ever = No also sets now = No
   (C1b says: if No, also select No in the next question). */
const PAIRS = [
  { ever: 'C1b', now: 'C1c' },
  { ever: 'C2a', now: 'C2b' },
]

const BUTTONS = {
  save: 'Save Record',
  clear: 'Clear',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  requiredMsg: 'Please select a patient first!',
  savedTitle: 'Saved',
  savedMsg: 'Bipolar disorder assessment saved successfully.',
  updatedMsg: 'Bipolar disorder assessment updated successfully.',
  ok: 'OK',
}

const TOAST = {
  loaded: 'Saved bipolar assessment loaded for this patient',
  cleared: 'Form cleared',
}

/* Saved assessments (by OPD No) are kept in the browser under STORE.
   SCREEN_STORE is the Screening page's list; S4 and S5 are its mania / irritability questions. */
const STORE = 'hims_bipolar_assessment'
const SCREEN_STORE = 'hims_screening'
const SCREEN_QUESTIONS = ['S4', 'S5']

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
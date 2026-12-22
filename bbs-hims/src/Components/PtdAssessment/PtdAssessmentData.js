const PAGE = {
  eyebrow: 'PSYCHIATRIST · P.T.D ASSESSMENT',
  title: 'Post Traumatic Disorder',
}

/* P.T.D assessments saved (by save date) */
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
  screenYes: 'Screening S12–S14: Yes',
  screenNo: 'Screening S12–S14: No',
  notScreened: 'Not screened yet',
  saved: 'P.T.D saved ✓',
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
  { id: 'H1', text: 'کیا کبھی آپ کے ساتھ ایسا واقعہ پیش آیا یا آپ نے دیکھا یا اس میں کسی طرح ملوث ہوئے جو کہ ہولناک ہو، جس میں کسی کی جان چلی گئی ہو، یا ایسا ہونے کا شدید امکان ہو یا آپ یا کوئی اور شدید زخمی ہو گیا ہو یا جنسی تشدد کا شکار ہوا ہو؟ مثلاً کوئی بڑا حادثہ، جنسی یا جسمانی حملہ، دہشت گردی کا واقعہ یا کسی نے یرغمال بنا لیا ہو، آگ لگ گئی ہو، کوئی لاش دیکھی ہو، کسی عزیز یا دوست کی اچانک موت، جنگ یا کوئی قدرتی آفت وغیرہ۔' },
  { id: 'H2', text: 'اس حادثے کے بعد کیا آپ نے اس واقعے کو بہت دردناک طریقے سے بار بار ذہنی طور پر محسوس کیا؟ جیسے واقعہ سے متعلق ڈراؤنے خواب کی صورت میں، شدید خیال کی صورت میں یا بطور یادِ ماضی یا کوئی ذہنی یا جسمانی علامت کی صورت میں یا یہ لگا کہ یہ واقعہ دوبارہ ہو رہا ہے اور آپ کو اس کی وجہ سے اذیت ہوئی۔' },
  { id: 'H3a', text: 'پچھلے ماہ کے دوران کیا آپ نے مستقل اس واقعے کے بارے میں سوچنے یا ان تمام چیزوں سے بچنے کی کوشش کی جو آپ کو اس واقعے کی یاد دلاتی ہیں؟' },
  { id: 'H3b', text: 'کیا آپ مسلسل ان لوگوں سے، باتوں سے، جگہوں سے، حالات سے، کاموں سے یا ان چیزوں سے بچنے کی کوشش کرتے ہیں جو اس واقعے کی پریشان کن یادوں کو تازہ کر دیں؟' },
  { id: 'H4a', text: 'پچھلے ایک ماہ کے دوران کیا آپ کو اس واقعے کا کوئی اہم حصہ یا بات یاد کرنے میں مشکل ہوئی ہے؟ (لیکن یہ سر کی چوٹ، شراب یا نشہ آور دواؤں کی وجہ سے نہ ہوں)۔' },
  { id: 'H4b', text: 'کیا آپ مستقل بغیر کسی وجہ کے اپنے بارے میں، دوسروں کے بارے میں یا دنیا کے بارے میں منفی خیالات رکھنے لگے ہیں؟' },
  { id: 'H4c', text: 'کیا آپ مستقل بغیر کسی وجہ کے اپنے آپ کو یا دوسروں کو اس واقعے، حادثے کا ذمہ دار قرار دینے لگے ہیں؟' },
  { id: 'H4d', text: 'کیا آپ مستقل منفی سوچ رکھنے لگے ہیں (جیسا کہ ڈر، خوف، غصہ یا شرمندگی)؟' },
  { id: 'H4e', text: 'کیا آپ کی دلچسپی ان کاموں میں کم ہو گئی ہے جو پہلے آپ کے لئے اہم اور بامعنی تھے؟' },
  { id: 'H4f', text: 'کیا آپ خود کو دوسروں سے الگ اور بیگانہ محسوس کرنے لگے ہیں؟' },
  { id: 'H4g', text: 'کیا آپ اچھا محسوس نہیں کر پا رہے ہیں (جیسا کہ خوشی، اطمینان یا محبت بھرے احساسات)؟' },
  { id: 'H5a', text: 'پچھلے مہینے کے دوران کیا آپ خصوصاً چڑچڑے ہو گئے ہوں یا کم اکسانے یا بغیر اکسائے (وِد لٹل اور نو پرووکیشن) بھی آپ پر غصے کا دورہ آ جاتا ہو؟' },
  { id: 'H5b', text: 'کیا آپ زیادہ لاپروا ہو گئے ہوں یا اپنی تباہی آپ کرنے لگے ہوں؟' },
]

/* Every answer starts on "No" (same as the old site) */
const DEFAULTS = Object.fromEntries(QUESTIONS.map((q) => [q.id, 'no']))

/* This page has no linked "ever / nowadays" questions */
const PAIRS = []

const BUTTONS = {
  save: 'Save Record',
  clear: 'Clear',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  requiredMsg: 'Please select a patient first!',
  savedTitle: 'Saved',
  savedMsg: 'P.T.D assessment saved successfully.',
  updatedMsg: 'P.T.D assessment updated successfully.',
  ok: 'OK',
}

const TOAST = {
  loaded: 'Saved P.T.D assessment loaded for this patient',
  cleared: 'Form cleared',
}

/* Saved assessments (by OPD No) are kept in the browser under STORE.
   SCREEN_STORE is the Screening page's list; S12–S14 are its trauma questions. */
const STORE = 'hims_ptd_assessment'
const SCREEN_STORE = 'hims_screening'
const SCREEN_QUESTIONS = ['S12', 'S13', 'S14']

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
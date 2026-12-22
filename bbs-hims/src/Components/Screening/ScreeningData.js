const PAGE = {
  eyebrow: 'PSYCHIATRIST · SCREENING',
  title: 'Screening',
}

/* Screenings saved (by save date) */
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
  socialSaved: 'Social History ✓',
  socialMissing: 'No Social History',
  screened: 'Screening saved ✓',
  notScreened: 'Not screened yet',
}

/* English / Urdu switch */
const LANGUAGE = {
  en: 'ENGLISH',
  ur: 'اردو',
  switchLabel: 'Show questions in Urdu',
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

/* ---------- Questions table (text for both languages) ---------- */
const TABLE_HEAD = {
  en: { no: 'No.', question: 'Questions to ask the patient:', answer: 'Answers', yes: 'Yes', no2: 'No' },
  ur: { no: 'نمبر', question: 'مریض سے پوچھنے والے سوالات:۔', answer: 'جوابات', yes: 'ہاں', no2: 'نہیں' },
}

const QUESTIONS = [
  {
    id: 'S1',
    en: 'In the past two weeks, have you felt mostly sad, down, or hopeless every day?',
    ur: 'کیا کبھی دو ہفتوں کے لیے آپ ہر روز زیادہ تر حصہ مسلسل اُداس یا غمگین یا نا اُمید رہے؟',
  },
  {
    id: 'S2',
    en: 'In the past two weeks, have you lost interest or pleasure in daily activities?',
    ur: 'کیا کبھی دو ہفتوں کے لیے آپکی دلچسپی روزمرہ کے معاملات میں کم ہو گئی ہو۔',
  },
  {
    id: 'S3',
    en: 'Have you ever thought that you would be better off dead, even for a moment?',
    ur: 'کیا کبھی آپ نے کبھی ایک لمحہ کے لیے یہ سوچا ہو کہ آپکا مر جانا بہتر ہے۔',
  },
  {
    id: 'S4',
    en: 'Have you ever experienced a period in life when you felt extremely happy, energetic, or unusually important, causing problems for yourself or noticed changes by others? (Without substance use)',
    ur: 'کیا کبھی آپ کی زندگی میں ایسا دور آیا جب: آپ خوش یا موج کی حالت میں رہے ہوں یا آپ میں بہت توانائی آگئی ہو یا آپ خود کو کوئی بڑی چیز سمجھنے لگے ہوں جس سے آپ مسائل میں پھنس گئے ہوں یا دوسرے لوگوں کا خیال ہو کہ آپ میں کوئی تبدیلی آگئی ہے؟ (کسی نشہ کے بغیر)۔',
  },
  {
    id: 'S5',
    en: 'Have you ever been irritable for several days in a row, to the point of arguing with people outside your home or yelling at someone? Did you or others feel you were more irritable or angry than usual, even if you thought it was fine at the time?',
    ur: 'کیا کبھی ایسا ہوا ہے کہ آپ لگاتار کئی دن چڑچڑاپن کا شکار رہے ہوں یہاں تک کہ گھر سے باہر لوگوں سے آپ کی تکرار (تو تو میں میں) ہوئی ہو یا آپ کسی پر چیخے چلائے ہوں؟ کیا آپ کو یا دوسرے لوگوں کو لگا کہ آپ عام لوگوں کی نسبت زیادہ چڑچڑے یا غصیلے ہوئے ہوں، چاہے آپ اس وقت ٹھیک ہی کیوں نہ سمجھ رہے ہوں؟',
  },
  {
    id: 'S6',
    en: 'Have you ever experienced a sudden episode of panic, fear, or anxiety when most people would not feel it? Did it reach its peak within 10 minutes of starting?',
    ur: 'کیا آپ پر ایک یا ایک سے زیادہ دفعہ کوئی ایسی کیفیت طاری ہوئی ہو کہ آپ کو اچانک گھبراہٹ، خوف یا بے چینی محسوس ہونے لگی ہو جبکہ زیادہ تر لوگ ایسا محسوس نہیں کرتے ہوں؟ کیا یہ کیفیت شروع ہونے کے بعد 10 منٹ تک انتہا تک پہنچ گئی تھی؟',
  },
  {
    id: 'S7',
    en: 'Do you feel anxious or panicked when standing in a crowd or a line, far from home or alone at home, crossing a bridge, or being in a bus, train, car, etc., where escape is difficult and no one is around to help?',
    ur: 'کیا ہجوم یا قطار میں کھڑے ہوئے، گھر سے دور یا گھر پر اکیلے، پل سے گزرتے ہوئے، بس، ٹرین، کار وغیرہ میں جہاں سے آپ آسانی سے نہ نکل سکتے ہوں اور آپ کی مدد کے لیے کوئی موجود نہ ہو تو آپ کو پریشانی یا گھبراہٹ ہو جاتی ہو کہ آپ کو گھبراہٹ کا دورہ پڑ جائے گا؟',
  },
  {
    id: 'S8',
    en: 'In the past month, have you constantly worried that people are watching you, that you are the center of attention, or that people will embarrass you? For example, while speaking in front of others, talking, eating in public, or performing tasks in front of others?',
    ur: 'پچھلے ماہ میں کیا آپ کو یہ مسلسل فکر یا اندیشہ تھا کہ لوگ آپ کو دیکھ رہے ہیں؟ آپ لوگوں کی توجہ کا مرکز ہیں؟ یا یہ کہ لوگ آپ کی تذلیل کریں گے؟ مثلاً جب آپ لوگوں کے سامنے تقریر کر رہے ہیں، بات کر رہے ہیں یا باہر کسی مجمع میں کھانا کھاتے ہوئے یا دوسروں کے سامنے کچھ پڑھ لکھ رہے ہوں؟',
  },
  {
    id: 'S9',
    en: 'Over the past six months, have you been more worried than usual or have many things been bothering you? If unclear, ask if others say that you worry a lot. Do these worries occupy most of your day?',
    ur: 'کیا پچھلے چھ ماہ کے دوران آپ زیادہ فکرمند رہے ہوں یا بہت زیادہ چیزیں آپ کو پریشان کرتی رہی ہوں؟ اگر مریض کو سمجھ نہ آئے تو دریافت کریں کہ کیا دوسرے لوگ کہتے ہیں کہ آپ بہت پریشان رہتے ہیں؟ کیا یہ فکریں دن کا زیادہ تر حصہ غالب رہتی ہیں؟',
  },
  {
    id: 'S10',
    en: 'In the past month, have you been troubled by recurring thoughts, impulses, or images that go against your will? For example, thoughts of being dirty, fear of germs, fear of harming someone, or religious or sexual obsessions?',
    ur: 'کیا پچھلے مہینے کے دوران آپ بار بار آنے والے خیالات، تحریک (امپلس)، یا تصورات سے پریشان ہوئے جو آپ کی مرضی کے خلاف ہوں؟ مثلاً یہ خیال کہ آپ گندے ہیں، جراثیم کا خوف، کسی کو نقصان پہنچانے کا ڈر، یا مذہبی و جنسی نوعیت کے وسوسے؟',
  },
  {
    id: 'S11',
    en: "In the past month, have you repeatedly had to perform certain tasks, even when you tried to stop but couldn't? For example, excessive washing or cleaning, repeatedly counting, checking, repeating, arranging things in a special order, or other similar superstitious rituals?",
    ur: 'کیا پچھلے مہینے کے دوران آپ کو کوئی کام بار بار کرنا پڑا جبکہ آپ نے روکنے کی کوشش کی مگر رک نہ سکے اور مجبور ہو گئے جیسے زیادہ دھلائی یا صفائی کرنا، چیزوں کا بار بار گننا یا چیک کرنا یا دہرانا، چیزوں کو خاص ترتیب سے رکھنا یا اسی طرح کے کوئی دوسرے توہماتی مناسک (سپرسٹیشس رچوئلز)؟',
  },
  {
    id: 'S12',
    en: 'Have you ever experienced, witnessed, or been involved in a traumatic event where someone was killed, severely injured, sexually assaulted, or there was a high risk of such outcomes? Examples include a major accident, sexual or physical assault, terrorism, kidnapping, fire, seeing a dead body, sudden death of a loved one, war, or a natural disaster.',
    ur: 'کیا کبھی آپ کے ساتھ ایسا کوئی واقعہ پیش آیا یا آپ نے دیکھا یا اس میں کسی طرح ملوث ہوئے جو کہ ہولناک ہو، جس میں کسی کی جان چلی گئی ہو، یا ایسا ہونے کا شدید امکان ہو یا آپ یا کوئی اور شدید زخمی ہو گیا ہو یا جنسی تشدد کا شکار ہوا ہو؟ مثلاً کوئی بڑا حادثہ، جنسی یا جسمانی حملہ، دہشت گردی کا واقعہ یا کسی نے یرغمال بنا لیا ہو، آگ لگ گئی ہو، کوئی لاش دیکھی ہو، کسی عزیز یا دوست کی اچانک موت، جنگ یا کوئی قدرتی آفت وغیرہ۔',
  },
  {
    id: 'S13',
    en: 'After this incident, have you repeatedly and painfully re-experienced the event mentally? For example, in distressing dreams, intense thoughts, mental or physical symptoms, or feeling like the event is happening again, causing you suffering.',
    ur: 'اس حادثے کے بعد کیا آپ نے اس واقعے کو بہت دردناک طریقے سے بار بار ذہنی طور پر محسوس کیا ہو؟ جیسے واقعہ سے متعلق ڈراؤنے خواب کی صورت میں، شدید خیال کی صورت میں یا کوئی ذہنی یا جسمانی علامت میں یا یہ لگا کہ یہ واقعہ دوبارہ ہو رہا ہے اور آپ کو اس کی وجہ سے اذیت ہوئی۔',
  },
  {
    id: 'S14',
    en: 'In the past month, have you tried to avoid thinking about this event or avoiding things that remind you of it?',
    ur: 'پچھلے ماہ کیا آپ نے اس واقعے کے بارے میں سوچنے یا ان تمام چیزوں سے بچنے کی کوشش کی جو آپ کو اس واقعے کی یاد دلاتی ہیں؟',
  },
  {
    id: 'S15',
    en: 'In the past 12 months, on three or more occasions, did you drink three or more alcoholic drinks within three hours?',
    ur: 'کیا پچھلے ۱۲ ماہ میں آپ نے تین یا تین سے زیادہ مواقع پہ تین گھنٹے کے اندر تین یا تین سے زیادہ شراب کے گلاس پیئے۔',
  },
  {
    id: 'S16',
    en: 'In the past 12 months, have you ever used substances such as cannabis, opiates, crystal meth, heroin, or any other substance more than once to feel better or improve your mood?',
    ur: 'کیا پچھلے ۱۲ ماہ کے دوران آپ نے کبھی ایک سے زیادہ مرتبہ ترنگ میں آنے کے لیے، بہتر محسوس کرنے کے لیے یا اپنے موڈ کو بہتر کرنے کے لیے ان میں سے کسی شے کا استعمال کیا؟ چرس، افیون، کرسٹل، ہیروئن یا کوئی اور چیز',
  },
  {
    id: 'S17',
    en: 'Have you ever been convinced that people are spying on you, plotting against you, or trying to harm you?',
    ur: 'کیا کبھی آپ کو اس بات کا یقین ہوا کہ لوگ آپ کی جاسوسی کر رہے ہیں یا کوئی آپ کے خلاف سازش کر رہا ہے یا آپ کو نقصان پہنچانے کی کوشش کر رہا ہے؟',
  },
  {
    id: 'S18',
    en: 'Do you believe that people can know what is in your mind and hear your thoughts without being told, or that you can hear the thoughts of others without them telling you?',
    ur: 'کیا آپ کو یقین ہے کہ لوگ آپ کے دماغ میں موجود باتوں کو بغیر بتائے جان سکتے ہیں اور آپ کے خیالات کو سن سکتے ہیں یا آپ دوسروں کے دماغ کے خیالات کو بغیر بتائے جان سکتے ہیں اور سن سکتے ہیں۔',
  },
  {
    id: 'S19',
    en: 'Do you believe that some external force controls you, puts thoughts in your mind, or forces your brain to act?',
    ur: 'کیا آپ کو یقین ہے کہ کوئی بیرونی قوت آپکو کنٹرول کرتی ہے یا آپ کے دماغ میں خیالات ڈالتی ہے۔ یا آپکے دماغ کو عمل کرنے پر مجبور کرتی ہے۔',
  },
  {
    id: 'S20',
    en: 'Do you receive messages through TV, radio, or newspapers?',
    ur: 'کیا آپ کو ٹی وی، ریڈیو یا اخبار کے ذریعے پیغامات آتے ہیں۔',
  },
  {
    id: 'S21',
    en: 'Do your friends or relatives think that your thoughts are strange?',
    ur: 'کیا آپ کے دوست یا عزیز سمجھتے ہیں کہ آپ کے خیالات عجیب و غریب ہیں۔',
  },
  {
    id: 'S22',
    en: 'Have you ever heard supernatural or unheard voices that others cannot hear?',
    ur: 'کیا آپ کو کبھی ایسی غیبی آوازیں آئیں جو دوسرے لوگ نہیں سن سکتے۔',
  },
  {
    id: 'S23',
    en: 'Have you ever seen things while awake that others cannot see?',
    ur: 'کیا آپکو کبھی جاگتے میں ایسی چیزیں دکھائی دیتی ہیں جو دوسرے لوگ نہیں دیکھ سکتے۔',
  },
]

/* Every answer starts on "No" (same as the old site) */
const DEFAULTS = Object.fromEntries(QUESTIONS.map((q) => [q.id, 'no']))

/* Follow-up assessments suggested when these questions are answered "Yes".
   They open the matching Psychiatrist pages. */
const SUGGESTIONS = {
  title: 'Suggested Assessments',
  hint: 'Based on the "Yes" answers above',
  none: 'No "Yes" answers — no assessment suggested.',
  yesCount: 'Yes answers',
  list: [
    { label: 'M.D.E Assessment', path: '/psychiatrist/mde-assessment', ids: ['S1', 'S2'] },
    { label: 'Suicidality Assessment', path: '/psychiatrist/suicidality-assessment', ids: ['S3'] },
    { label: 'G.A.D Assessment', path: '/psychiatrist/gad-assessment', ids: ['S9'] },
    { label: 'O.C.D Assessment', path: '/psychiatrist/ocd-assessment', ids: ['S10', 'S11'] },
  ],
}

const BUTTONS = {
  save: 'Save Screening',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  requiredMsg: 'Please select a patient first!',
  savedTitle: 'Saved',
  savedMsg: 'Screening saved successfully.',
  updatedMsg: 'Screening updated successfully.',
  ok: 'OK',
}

const TOAST = {
  loaded: 'Saved screening loaded for this patient',
}

/* Saved screenings (by OPD No) are kept in the browser under STORE.
   SOCIAL_STORE is the Social History page's list, used for the pill. */
const STORE = 'hims_screening'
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
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2'],
  card: ['M3 5h18v14H3z', 'M7 10h4', 'M7 14h6', 'M15 10h2'],
  clipboard: ['M9 4h6v3H9z', 'M7 5H5v16h14V5h-2', 'M9 12h6', 'M9 16h4'],
  arrow: ['M5 12h14', 'M13 6l6 6-6 6'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  check: ['M5 12l5 5L20 7'],
}

export { PAGE, COUNTERS, PATIENT, LANGUAGE, SEARCH, TABLE_HEAD, QUESTIONS, DEFAULTS, SUGGESTIONS, BUTTONS, DIALOG_TEXT, TOAST, STORE, SOCIAL_STORE, PATIENTS, ICONS }
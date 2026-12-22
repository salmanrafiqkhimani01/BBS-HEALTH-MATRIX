/* Gynae & Obstetrics Clinical Workspace (Wards > Gynae Obstetrics) */
const PAGE = {
  eyebrow: 'WARDS · GYNAE OBSTETRICS',
  title: 'Gynae & Obstetrics Clinical Workspace',
}

/* Header counters: gynae admissions (by admission date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Patient strip at the top */
const STRIP = {
  name: 'Patient Name:',
  mrNo: 'MRNo:',
  ipdNo: 'IPDNo:',
  admitted: 'Date Of Admission:',
  empty: '---',
  select: 'Select Admission',
}

/* ---------- Search A.D.M.No popup ---------- */
const ADM_SEARCH = {
  title: 'Search A.D.M.No',
  from: 'From Date:',
  to: 'To Date:',
  search: 'Search:',
  columns: ['Action', 'M.R.No', 'I.P.D No', 'Patient Name', 'Guardian', 'Address', 'Ward', 'Age', 'Gender', 'Date&Time'],
  pick: 'Select',
  empty: 'No records found.',
  footer: 'BBS HealthMatrix',
}

/* yyyy-mm-dd of "n days ago" (sample admissions stay near today) */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (x) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* Admitted gynae patients shown in Search A.D.M.No */
const ADMISSIONS = [
  { mrNo: '2026/000112', ipdNo: 'I-2026/000009', name: 'Mrs. SAMINA BIBI', guardian: 'TARIQ MEHMOOD', address: 'Gulshan-e-Iqbal, Karachi', ward: 'Gynea and Obstetrics', age: '41', gender: 'Female', date: daysAgo(0), time: '10:15' },
  { mrNo: '2026/000115', ipdNo: 'I-2026/000010', name: 'Ms. HIRA NAZ', guardian: 'NAZIR AHMED', address: 'Malir, Karachi', ward: 'Gynea and Obstetrics', age: '19', gender: 'Female', date: daysAgo(1), time: '14:40' },
  { mrNo: '2026/000118', ipdNo: 'I-2026/000011', name: 'Mrs. RUBINA ASLAM', guardian: 'MUHAMMAD ASLAM', address: 'North Nazimabad, Karachi', ward: 'Gynea and Obstetrics', age: '29', gender: 'Female', date: daysAgo(3), time: '09:05' },
  { mrNo: '2026/000120', ipdNo: 'W-2026/000003', name: 'Mrs. NASREEN AKHTAR', guardian: 'GHULAM RASOOL', address: 'Korangi, Karachi', ward: 'Gynea and Obstetrics', age: '36', gender: 'Female', date: daysAgo(5), time: '18:20' },
]

/* ---------- Tabs ---------- */
const TABS = [
  { key: 'history', label: 'Obstetric History', short: 'History', icon: 'file' },
  { key: 'exam', label: 'Examination', short: 'Examination', icon: 'stethoscope' },
  { key: 'baby', label: 'Baby Notes', short: 'Baby Notes', icon: 'baby' },
  { key: 'procedure', label: 'Procedure Note', short: 'Procedure Note', icon: 'doctor' },
]

/*
  Form cards. Each card: key, title, icon, cols (grid columns), fields, half (true = sits next to the next half card).
  Field: key, label, type ('text' | 'date' | 'time' | 'select' | 'textarea' | 'check' | 'radio' | 'readonly'),
         span (columns), ph (placeholder), options, from (readonly: value from the picked patient), newRow (start a new line).
*/
const SECTIONS = {
  history: [
    {
      key: 'sheet', title: 'History Sheet - Obstetrics', icon: 'file', cols: 5,
      fields: [
        { key: 'parity', label: 'Parity' },
        { key: 'lcb', label: 'L.C.B.', type: 'date' },
        { key: 'lmp', label: 'L.M.P.', type: 'date' },
        { key: 'education', label: 'Education Of Patient' },
        { key: 'husbandOccupation', label: 'Husband Occupation' },
        { key: 'coMorbidity', label: 'Known Co-Morbidity', span: 2 },
        { key: 'admissionMode', label: 'Mode Of Admission', type: 'select', options: ['ER', 'OPD'], ph: 'Select' },
        { key: 'historyDate', label: 'Date', type: 'date' },
        { key: 'historyTime', label: 'Time', type: 'time' },
      ],
    },
    { key: 'complaints', title: 'Presenting Complaints', icon: 'chatPlus', half: true, fields: [{ key: 'complaints', type: 'textarea', ph: 'Enter presenting complaints...' }] },
    { key: 'hopc', title: 'History of Presenting Complaint', icon: 'history', half: true, fields: [{ key: 'hopc', type: 'textarea', ph: 'Enter detailed H.O.P.C...' }] },
    { key: 'pregnancies', title: 'Past Obstetrical History', icon: 'table', table: true },
    { key: 'gyn', title: 'Past Gynaecological History', icon: 'female', half: true, fields: [{ key: 'gynHistory', type: 'textarea' }] },
    { key: 'family', title: 'Family History', icon: 'family', half: true, fields: [{ key: 'familyHistory', type: 'textarea' }] },
    { key: 'drug', title: 'Drug History & Allergies', icon: 'pill', half: true, fields: [{ key: 'drugHistory', type: 'textarea' }] },
    { key: 'personal', title: 'Personal History', icon: 'userClock', half: true, fields: [{ key: 'personalHistory', type: 'textarea' }] },
  ],
  exam: [
    {
      key: 'vitals', title: 'General Physical Examination / Vitals', icon: 'heartPulse', cols: 5,
      fields: [
        { key: 'bp', label: 'B.P.' },
        { key: 'pulse', label: 'Pulse' },
        { key: 'respRate', label: 'Respiratory Rate' },
        { key: 'temperature', label: 'Temperature' },
        { key: 'chest', label: 'Chest', ph: 'Chest examination' },
      ],
    },
    {
      key: 'signs', title: 'General Physical Signs', icon: 'userCheck', cols: 3, half: true, wider: true,
      fields: [
        { key: 'anemia', label: 'Anemia' },
        { key: 'clubbing', label: 'Clubbing' },
        { key: 'jaundice', label: 'Jaundice' },
        { key: 'cyanosis', label: 'Cyanosis' },
        { key: 'dehydration', label: 'Dehydration' },
        { key: 'edema', label: 'Edema' },
        { key: 'cvp', label: 'C.V.P.' },
        { key: 'breast', label: 'Breast Examination', span: 2 },
      ],
    },
    {
      key: 'systemic', title: 'Systemic Examination', icon: 'lungs', cols: 1, half: true,
      fields: [
        { key: 'cvs', label: 'C.V.S.' },
        { key: 'respiratory', label: 'Respiratory' },
        { key: 'cns', label: 'C.N.S.' },
      ],
    },
    {
      key: 'abdominal', title: 'Obstetric Examination - Per Abdominal', icon: 'pregnant', cols: 3, half: true,
      fields: [
        { key: 'sfh', label: 'SFH' },
        { key: 'fhs', label: 'FHS' },
        { key: 'fm', label: 'FM' },
        { key: 'lie', label: 'LIE' },
        { key: 'presentation', label: 'Presentation' },
        { key: 'engagement', label: 'Engagement' },
      ],
    },
    {
      key: 'bishop', title: 'Bishop / Cervical Assessment', icon: 'list', cols: 3, half: true,
      fields: [
        { key: 'bishopScore', label: 'Bishop Score' },
        { key: 'dilatation', label: 'Dilatation' },
        { key: 'cervixLength', label: 'Length Of Cervix' },
        { key: 'consistency', label: 'Consistency' },
        { key: 'presentingPart', label: 'Presenting Part' },
        { key: 'station', label: 'Station' },
        { key: 'membranes', label: 'Membranes', span: 3 },
      ],
    },
    { key: 'risk', title: 'Risk Factors', icon: 'alert', half: true, fields: [{ key: 'riskFactors', type: 'textarea' }] },
    { key: 'diagnosis', title: 'Differential Diagnosis / Diagnosis', icon: 'notePlus', half: true, fields: [{ key: 'diagnosis', type: 'textarea' }] },
    {
      key: 'plan', title: 'Plan and Initial Management', icon: 'clipboardCheck', cols: 2,
      fields: [
        { key: 'plan', type: 'textarea', span: 2 },
        { key: 'houseOfficer', label: 'House Officer' },
        { key: 'seniorDoctor', label: 'Postgraduate / Senior Doctor' },
      ],
    },
  ],
  baby: [
    {
      key: 'identification', title: 'Birth / Baby Identification', icon: 'cart', cols: 6,
      fields: [
        { key: 'babyCrIpd', label: 'C.R. / IPD No', type: 'readonly', from: 'ipdNo' },
        { key: 'babyOf', label: "Baby Of Patient's Name", type: 'readonly', from: 'name', span: 2 },
        { key: 'gestationalAge', label: 'Gestational Age' },
        { key: 'babyProcedure', label: 'Procedure', span: 3, newRow: true },
        { key: 'babyIndication', label: 'Indication', span: 3 },
      ],
    },
    {
      key: 'otTeam', title: 'Clinical / OT Team', icon: 'doctor', cols: 4,
      fields: [
        { key: 'babySurgeon', label: 'Surgeon Name' },
        { key: 'babyAssistant', label: 'Assistant' },
        { key: 'babyAnesthetist', label: 'Anesthetist' },
        { key: 'babyOtStaff', label: 'O.T. Staff' },
      ],
    },
    {
      key: 'outcome', title: 'Outcome & Resuscitation', icon: 'heartCheck', cols: 3,
      fields: [
        { key: 'outcome', label: 'Outcome', span: 2 },
        { key: 'resuscitation', label: 'Resuscitation', type: 'radio', options: ['Routine Case', 'Special Case'] },
        { key: 'o2Inhalation', label: 'O2 Inhalation', type: 'check', newRow: true },
        { key: 'vitaminK', label: 'Vitamin K', type: 'check' },
        { key: 'babyIntubated', label: 'Baby Intubated', type: 'check' },
        { key: 'babySuctioning', label: 'Baby Suctioning Done', type: 'check' },
        { key: 'shiftedNicu', label: 'Baby Shifted To NICU', type: 'check' },
      ],
    },
    {
      key: 'handover', title: 'Baby Handover', icon: 'handshake', cols: 3,
      fields: [
        { key: 'handedTo', label: 'Baby Handed Over To' },
        { key: 'handedBy', label: 'Handed Over By Dr/Nurse' },
        { key: 'babyDoctor', label: 'Name Of Doctor' },
        { key: 'babySignature', label: 'Signature / Authentication', span: 3 },
      ],
    },
  ],
  procedure: [
    {
      key: 'note', title: 'Procedure Note', icon: 'doctor', cols: 6,
      fields: [
        { key: 'procPatient', label: 'Name Of Patient', type: 'readonly', from: 'name', span: 2 },
        { key: 'procWdo', label: 'W/D/O', type: 'readonly', from: 'guardian' },
        { key: 'procCrIpd', label: 'CR / IPD No', type: 'readonly', from: 'ipdNo' },
        { key: 'procProcedure', label: 'Procedure', span: 3, newRow: true },
        { key: 'procIndication', label: 'Indication', span: 3 },
      ],
    },
    {
      key: 'procTeam', title: 'Procedure Team', icon: 'team', cols: 4,
      fields: [
        { key: 'procSurgeon', label: 'Surgeon' },
        { key: 'procAssistant', label: 'Assistant' },
        { key: 'procOtStaff', label: 'O.T. Staff / Technician' },
        { key: 'procAnesthesia', label: 'Anesthesia / Anesthetist' },
      ],
    },
    {
      key: 'timeOut', title: 'Time Out', icon: 'userCheck', cols: 4, half: true,
      fields: [
        { key: 'timeOutTime', label: 'Time', type: 'time' },
        { key: 'timeOutBy1', label: 'Done By 1' },
        { key: 'timeOutBy2', label: 'Done By 2' },
        { key: 'timeOutBy3', label: 'Done By 3' },
      ],
    },
    {
      key: 'signOut', title: 'Sign Out', icon: 'signOut', cols: 4, half: true,
      fields: [
        { key: 'signOutTime', label: 'Time', type: 'time' },
        { key: 'signOutBy1', label: 'Done By 1' },
        { key: 'signOutBy2', label: 'Done By 2' },
        { key: 'signOutBy3', label: 'Done By 3' },
      ],
    },
    {
      key: 'operative', title: 'Operative / Procedure Details', icon: 'pen', cols: 12,
      fields: [
        { key: 'tissuePathology', label: 'Tissue For Pathology', type: 'select', options: ['Yes', 'No'], ph: 'Select', span: 3 },
        { key: 'tissueType', label: 'Type Of Tissue', span: 5 },
        { key: 'ebl', label: 'EBL', span: 2 },
        { key: 'postOpUop', label: 'Post OP U.O.P.', span: 2 },
        { key: 'swabBefore', label: 'Swab Count Before', span: 3 },
        { key: 'swabBeforeBy', label: 'Before Count By', span: 3 },
        { key: 'swabEnd', label: 'Swab Count End', span: 3 },
        { key: 'swabEndBy', label: 'End Count By', span: 3 },
      ],
    },
    { key: 'findings', title: 'Findings', icon: 'searchPlus', half: true, fields: [{ key: 'findings', type: 'textarea' }] },
    {
      key: 'steps', title: 'Surgical Steps', icon: 'listNumbers', cols: 2, half: true,
      fields: [
        { key: 'aaaMeasures', label: 'AAA Measures' },
        { key: 'incision', label: 'Incision' },
        { key: 'surgicalSteps', type: 'textarea', span: 2 },
      ],
    },
    {
      key: 'postOp', title: 'Post-Operative Orders', icon: 'clipboard', cols: 3,
      fields: [
        { key: 'monitorVitals', label: 'Monitor Vitals / Input & Output', type: 'check' },
        { key: 'watchBleeding', label: 'Watch For P/V Bleeding', type: 'check' },
        { key: 'painFree', label: 'Keep Patient Pain Free', type: 'check' },
        { key: 'npo', label: 'NPO Till / Hours' },
        { key: 'foley', label: "Foley's Catheter For" },
        { key: 'drain', label: 'Drain' },
      ],
    },
    {
      key: 'treatment', title: 'Treatment / Post-Procedure Orders', icon: 'medKit', cols: 12,
      fields: [
        { key: 'treatment', type: 'textarea', ph: 'Enter treatment / medication orders...', span: 12 },
        { key: 'procDoctor', label: 'Name Of Doctor', span: 6 },
        { key: 'procDesignation', label: 'Designation', span: 3 },
        { key: 'procSignature', label: 'Signature / Authentication', span: 3 },
      ],
    },
  ],
}

/* Baby Notes banner */
const BABY_BANNER = {
  title: 'Baby Notes',
  sub: 'Delivery outcome and immediate newborn documentation',
  badge: 'Baby #1',
}

/* Past Obstetrical History table (one row per pregnancy) */
const PREGNANCY = {
  add: 'Add Pregnancy',
  remove: 'Remove',
  columns: [
    { key: 'year', label: 'Year' },
    { key: 'place', label: 'Place of Delivery' },
    { key: 'duration', label: 'Duration of Pregnancy' },
    { key: 'labor', label: 'Labor Duration' },
    { key: 'type', label: 'Type of Delivery' },
    { key: 'complications', label: 'Maternal / Fetal Complications' },
    { key: 'sex', label: 'Sex of Baby' },
    { key: 'weight', label: 'Baby Weight' },
    { key: 'health', label: 'Present Health of Baby' },
  ],
}

/* Back / next buttons under each tab */
const NAV = {
  continueTo: 'Continue to',
  complete: 'Complete Documentation',
}

/* Bottom bar + messages */
const ACTIONS = {
  clear: 'Clear Clinical Form',
  print: 'Print Current Form',
  saveTab: 'Save Current Tab',
  saveRecord: 'Save Gynae Record',
  clearTitle: 'Clear Clinical Form?',
  clearText: 'Entered clinical information will be cleared.',
  clearYes: 'Clear',
  cancel: 'Cancel',
  printTitle: 'Gynae Print',
  printText: 'Gynae print report will be connected after save verification.',
  ipdTitle: 'IPD Missing',
  ipdText: 'IPD No is not available.',
  ok: 'OK',
  tabSaved: 'saved successfully',
  recordSaved: 'Gynae record saved successfully',
  cleared: 'Clinical form cleared',
  loaded: 'Admission selected',
}

/* Saved gynae records (one per IPD No) are kept in the browser under this key */
const STORE = 'hims_gynae_records'

const ICONS = {
  
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  file: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M12 11v6', 'M9 14h6'],
  stethoscope: ['M5 3v6a5 5 0 0 0 10 0V3', 'M10 14v2a5 5 0 0 0 10 0v-2', 'M20 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  baby: ['M12 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', 'M7 11l5 2 5-2', 'M12 13v4', 'M9 21l3-4 3 4'],
  doctor: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M5 21a7 7 0 0 1 14 0', 'M12 15v4', 'M10 17h4'],
  chatPlus: ['M4 5h16v11H9l-5 4z', 'M12 8v5', 'M9.5 10.5h5'],
  history: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4', 'M12 8v5l3 2'],
  table: ['M4 5h16v14H4z', 'M4 10h16', 'M4 15h16', 'M10 5v14'],
  female: ['M12 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10z', 'M12 13v8', 'M9 18h6'],
  family: ['M3 11l9-7 9 7', 'M5 10v10h14V10', 'M9 20v-5h6v5'],
  pill: ['M10 4a5 5 0 0 1 7 7l-6 6a5 5 0 0 1-7-7z', 'M7.5 7.5l7 7'],
  userClock: ['M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M3 21a7 7 0 0 1 10-6.3', 'M17 14a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M17 16v2l1.5 1'],
  heartPulse: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z', 'M8 11h2l1-2 2 4 1-2h2'],
  userCheck: ['M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M3 21a7 7 0 0 1 12-5', 'M15 19l2 2 4-4'],
  lungs: ['M12 4v8', 'M12 12c-2 0-3-2-5-2-2 0-3 3-3 7 0 2 1 3 3 3 3 0 5-2 5-5', 'M12 12c2 0 3-2 5-2 2 0 3 3 3 7 0 2-1 3-3 3-3 0-5-2-5-5'],
  pregnant: ['M11 2.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M10 21v-6l-1-5h4c2 0 3 2 3 4s-1 3-3 3v4'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6l1 1 2-2', 'M4 12l1 1 2-2', 'M4 18l1 1 2-2'],
  alert: ['M12 3l10 18H2z', 'M12 10v5', 'M12 18h.01'],
  notePlus: ['M6 4h12v16H6z', 'M12 9v6', 'M9 12h6'],
  clipboardCheck: ['M9 4h6v3H9z', 'M7 5H5v16h14V5h-2', 'M9 13l2 2 4-4'],
  cart: ['M5 8h14l-1.5 7h-11z', 'M5 8L4 4H2', 'M8 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z', 'M16 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z'],
  heartCheck: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z', 'M9 11l2 2 4-4'],
  handshake: ['M3 12l4-4 4 2 3-2 7 5', 'M7 16l3 3 2-2 2 2 4-4', 'M3 12v4h3'],
  team: ['M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20a6 6 0 0 1 12 0', 'M17 7a2.5 2.5 0 1 1 0 5', 'M18 14a5 5 0 0 1 3 6'],
  signOut: ['M10 4H5v16h5', 'M15 8l4 4-4 4', 'M19 12H9'],
  pen: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  searchPlus: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4', 'M11 8v6', 'M8 11h6'],
  listNumbers: ['M10 6h10', 'M10 12h10', 'M10 18h10', 'M4 5h1v3', 'M4 11h2l-2 3h2', 'M4 17h2v3H4'],
  clipboard: ['M9 4h6v3H9z', 'M7 5H5v16h14V5h-2', 'M9 12h6', 'M9 16h4'],
  medKit: ['M4 7h16v13H4z', 'M9 7V4h6v3', 'M12 10v7', 'M8.5 13.5h7'],
  plus: ['M12 5v14', 'M5 12h14'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
  left: ['M19 12H5', 'M11 6l-6 6 6 6'],
  right: ['M5 12h14', 'M13 6l6 6-6 6'],
  check: ['M5 12l5 5L20 7'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  printer: ['M7 8V3h10v5', 'M5 17H3v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7h-2', 'M7 14h10v7H7z'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  upload: ['M7 18a4 4 0 0 1-.6-8A6 6 0 0 1 18 9a4 4 0 0 1 0 9', 'M12 12v8', 'M9 15l3-3 3 3'],
  question: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6', 'M12 17h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v6', 'M12 7.5h.01'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
}

export { PAGE, COUNTERS, ECG, STRIP, ADM_SEARCH, ADMISSIONS, TABS, SECTIONS, BABY_BANNER, PREGNANCY, NAV, ACTIONS, STORE, ICONS }
const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D · O.P.D E.M.R (CONSULTANT)',
  title: 'AI Powered OPD Consultation',
  subtitle: 'Smart Clinical Dashboard • AI Hospital System',
  print: 'Print',
  pdf: 'PDF',
  share: 'Share',
  linkCopied: 'Link Copied',
}

/* Patient shown when the page is opened from the sidebar
   (opening it with the E.M.R button on Consultant Wise Patient Record fills in that patient) */
const DEFAULT_PATIENT = {
  name: 'Muhammad Ali',
  mrNo: '100125',
  opdNo: 'OPD-240523-00125',
  age: '28 Years',
  phone: '0300-1234567',
  cnic: '35202-1234567-1',
  city: 'Karachi',
  occupation: 'Software Engineer',
}

const PATIENT_TEXT = {
  empty: '---',
  mrLabel: 'MR NO :',
  online: 'Online',
    openSearch: 'Search O.P.D No',
  years: 'Years',
}

/* Info row under the patient name: key = field of the patient, icon = ICONS key */
const PATIENT_INFO = [
  { key: 'age', icon: 'user' },
  { key: 'phone', icon: 'phone' },
  { key: 'cnic', icon: 'idCard' },
  { key: 'city', icon: 'pin' },
  { key: 'occupation', icon: 'briefcase' },
]

/* ---------- Consultation details ---------- */
const DETAILS = {
  title: 'Consultation Details',
  opdNo: 'OPD No',
  department: 'Department',
  doctor: 'Doctor',
  visitType: 'Visit Type',
  status: 'Status',
  token: 'Token',
}

const DEPARTMENTS = ['Cardiology', 'ENT', 'Orthopedic']
const DOCTORS = ['Dr. Ahsan Khan']
const VISIT_TYPES = ['Follow Up', 'New']
const PATIENT_STATUS = 'Stable'
const START_TOKEN = 27

/* ---------- Clinical Alerts ---------- */
const ALERTS = {
  title: 'Clinical Alerts',
  list: [
    { text: 'Penicillin Allergy Detected', level: 'danger' },
    { text: 'High Blood Pressure Risk', level: 'warn' },
  ],
}

/* ---------- Live Vitals (tone = icon colour: coral, coralDark, green, navy, stone) ---------- */
const VITALS = {
  title: 'Live Vitals',
  refresh: 'Refresh vitals',
  updated: 'Vitals Updated',
  rows: [
    { key: 'bp', label: 'Blood Pressure', unit: '', icon: 'drop', tone: 'coral' },
    { key: 'pulse', label: 'Pulse', unit: '/min', icon: 'bolt', tone: 'coralDark' },
    { key: 'temp', label: 'Temperature', unit: '°F', icon: 'thermo', tone: 'navy' },
    { key: 'spo2', label: 'SPO2', unit: '%', icon: 'lungs', tone: 'green' },
    { key: 'weight', label: 'Weight', unit: ' KG', icon: 'scale', tone: 'stone' },
    { key: 'height', label: 'Height', unit: ' CM', icon: 'ruler', tone: 'navy' },
    { key: 'bmi', label: 'BMI', unit: '', icon: 'calc', tone: 'stone' },
    { key: 'sugar', label: 'Sugar Random', unit: ' mg/dl', icon: 'syringe', tone: 'coralDark' },
  ],
}

const START_VITALS = {
  bp: '120/80',
  pulse: '78',
  temp: '98.6',
  spo2: '98',
  weight: '72',
  height: '175',
  bmi: '23.5',
  sugar: '145',
}

/* ---------- Tabs ---------- */
/* cols = columns in the tab, span = columns a field takes */
const TABS = [
  {
    key: 'info',
    label: 'Patient Info',
    cols: 2,
    fields: [
      { name: 'complaint', label: 'Chief Complaint', type: 'textarea', placeholder: 'Enter symptoms' },
      { name: 'hpi', label: 'History of Present Illness', type: 'textarea' },
    ],
  },
  {
    key: 'exam',
    label: 'Examination',
    cols: 3,
    fields: [
      { name: 'general', label: 'General', type: 'text' },
      { name: 'cvs', label: 'CVS', type: 'text' },
      { name: 'chest', label: 'Chest', type: 'text' },
    ],
  },
  {
    key: 'rx',
    label: 'Prescription',
    cols: 4,
    fields: [
      { name: 'medicine', label: 'Medicine', type: 'text', placeholder: 'Medicine Name', span: 2 },
      { name: 'dosage', label: 'Dosage', type: 'select', options: ['1+0+1', '1+1+1'] },
      { name: 'days', label: 'Days', type: 'number' },
    ],
  },
  { key: 'ai', label: 'AI Tools' },
  {
    key: 'billing',
    label: 'Billing',
    cols: 3,
    fields: [
      { name: 'fee', label: 'Consultation Fee', type: 'number' },
      { name: 'lab', label: 'Lab Charges', type: 'number' },
      { name: 'total', label: 'Total', type: 'total' },
    ],
  },
]

const START_FORM = {
  complaint: '',
  hpi: '',
  general: 'Patient Conscious',
  cvs: 'S1 S2 Normal',
  chest: 'Clear Bilaterally',
  medicine: '',
  dosage: '1+0+1',
  days: '5',
  fee: '1500',
  lab: '500',
}

const CURRENCY = 'Rs.'

/* AI Tools tab */
const AI_TOOLS = {
  outputLabel: 'AI Output',
  list: [
    { key: 'diagnosis', label: 'Diagnosis Suggestion', icon: 'stethoscope', toast: 'AI Diagnosis Generated' },
    { key: 'soap', label: 'SOAP Note Generator', icon: 'note', toast: 'SOAP Note Generated' },
    { key: 'drug', label: 'Drug Interaction', icon: 'pill', toast: 'Drug Interaction Checked' },
    { key: 'icd', label: 'ICD-10 Suggestion', icon: 'code', toast: 'ICD-10 Suggested' },
  ],
}

/* Text the AI tools write (sample text until the AI service is connected) */
const AI_TEXT = {
  diagnosis: 'AI Analysis:\n\nNo major abnormality detected.\nFurther clinical assessment recommended.',
  soapTitle: 'SOAP NOTE',
  s: 'S:',
  o: 'O:',
  a: 'A:',
  p: 'P:',
  noComplaint: 'Patient complaints not recorded.',
  assessment: 'Clinically stable. Further assessment recommended.',
  noMedicine: 'No medicine prescribed.',
  daysWord: 'days',
  drugTitle: 'Drug Interaction Check:',
  drugNone: 'No medicine entered to check.',
  drugOk: 'No major interaction found for',
  drugAllergy: 'Note: patient is allergic to',
  icd: 'ICD-10 Suggestions:\n\nI10 - Essential (primary) hypertension\nE11.9 - Type 2 diabetes mellitus without complications\nR69 - Illness, unspecified',
  summaryTitle: 'Clinical Summary:',
}

/* Buttons under the tabs */
const ACTIONS = {
  print: 'Print',
  labOrder: 'Lab Order',
  radiology: 'Radiology',
  save: 'Save Record',
  saved: 'Saved',
  labToast: 'Lab Order Created',
  radiologyToast: 'Radiology Order Created',
  savedToast: 'Patient Record Saved Successfully',
}

/* ---------- AI Assistant ---------- */
const ASSISTANT = {
  title: 'AI Assistant',
  quick: [
    { key: 'diagnosis', label: 'Suggest Diagnosis', icon: 'stethoscope' },
    { key: 'drug', label: 'Drug Interaction', icon: 'pill' },
    { key: 'soap', label: 'Generate SOAP Note', icon: 'note' },
    { key: 'icd', label: 'ICD-10 Suggestion', icon: 'clipboard' },
    { key: 'summary', label: 'Clinical Summary', icon: 'brain' },
  ],
  hello: 'Hello Doctor 👋',
  reply: 'Further clinical assessment recommended.',
  placeholder: 'Ask anything...',
  send: 'Send',
}

/* ---------- Patient Summary ---------- */
const SUMMARY = {
  title: 'Patient Summary',
  bloodGroupLabel: 'Blood Group',
  bloodGroup: 'B+ Positive',
  chronicLabel: 'Chronic Diseases',
  chronic: [
    { name: 'Hypertension', tone: 'danger' },
    { name: 'Diabetes', tone: 'warn' },
  ],
  allergiesLabel: 'Allergies',
  allergies: 'Penicillin, Dust',
}

const DIALOG_TEXT = {
  title: 'Are you sure?',
  message: 'Are you sure to save this consultation record?',
  nameLabel: 'PATIENT NAME',
  yes: 'Yes',
  no: 'No',
}

/* ---------- Search O.P.D No popup (opened from the avatar / MR / OPD pills) ---------- */
const OPD_POPUP = {
  title: 'Search O.P.D No',
  from: 'From Date:',
  to: 'To Date:',
  search: 'Search',
  columns: [
    { key: 'action', label: 'Action' },
    { key: 'opdNo', label: 'O.P.D No' },
    { key: 'mrNo', label: 'M.R.No' },
    { key: 'name', label: 'Patient Name' },
    { key: 'relationName', label: 'Relative Name' },
    { key: 'gender', label: 'Gender' },
    { key: 'cnic', label: 'CNIC' },
    { key: 'phone', label: 'Phone' },
    { key: 'age', label: 'Age' },
  ],
  empty: 'No records found',
  select: 'Select',
  close: 'Close',
  footer: 'BBS HealthMatrix',
}

/* O.P.D patients for the popup (date = days from today, so the popup always has records) */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const PATIENTS = [
  { id: 1, opdNo: 'OPD-240523-00125', mrNo: '100125', name: 'Muhammad Ali', relationName: 'Ahmed Ali', gender: 'Male', age: '28 Years', phone: '0300-1234567', cnic: '35202-1234567-1', city: 'Karachi', occupation: 'Software Engineer', date: daysAgo(0) },
  { id: 2, opdNo: 'O-26-10-3712', mrNo: '2026/000095', name: 'Mr. ZARAK KHAN', relationName: 'GUL KHAN', gender: 'Male', age: '26 Years', phone: '03413409279', cnic: '53404-5446448-4', city: 'SUKKUR', occupation: '', date: daysAgo(0) },
  { id: 3, opdNo: 'O-26-10-3709', mrNo: '2026/000101', name: 'Mrs. AYESHA BIBI', relationName: 'IMRAN KHAN', gender: 'Female', age: '32 Years', phone: '03117654321', cnic: '42201-7654321-2', city: 'LARKHANA', occupation: 'Teacher', date: daysAgo(0) },
  { id: 4, opdNo: 'O-26-09-3699', mrNo: '2026/000076', name: 'QWER', relationName: '', gender: 'Male', age: '22 Years', phone: '03218648978', cnic: '', city: '2', occupation: '', date: daysAgo(19) },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z'],
  idCard: ['M3 5h18v14H3z', 'M8 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M5.5 16a3 3 0 0 1 5 0', 'M14 10h4', 'M14 14h4'],
  pin: ['M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z', 'M12 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  briefcase: ['M3 7h18v13H3z', 'M8 7V4h8v3', 'M3 12h18'],
  clipboard: ['M8 4h8v3H8z', 'M6 5H5v16h14V5h-1', 'M9 12h6', 'M9 16h6'],
  alert: ['M12 3l10 18H2z', 'M12 10v5', 'M12 18h.01'],
  heart: ['M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  drop: ['M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z'],
  bolt: ['M13 2L4 14h7l-1 8 9-12h-7z'],
  thermo: ['M10 4a2 2 0 0 1 4 0v10a4 4 0 1 1-4 0z', 'M12 9v7'],
  lungs: ['M12 4v8', 'M12 12c-2 0-3-3-5-3-2 0-3 3-3 7 0 3 2 4 4 4s4-2 4-5', 'M12 12c2 0 3-3 5-3 2 0 3 3 3 7 0 3-2 4-4 4s-4-2-4-5'],
  scale: ['M4 5h16v15H4z', 'M9 10a3 3 0 0 1 6 0', 'M12 10l1-2'],
  ruler: ['M7 3h10v18H7z', 'M7 7h4', 'M7 11h3', 'M7 15h4'],
  calc: ['M6 3h12v18H6z', 'M9 7h6', 'M9 12h.01', 'M12 12h.01', 'M15 12h.01', 'M9 16h.01', 'M12 16h.01', 'M15 16h.01'],
  syringe: ['M18 3l3 3', 'M16 5l3 3', 'M17 6L8 15', 'M10 9l5 5', 'M8 15l-3 3', 'M4 20l1-2'],
  stethoscope: ['M6 3v6a4 4 0 0 0 8 0V3', 'M10 13v3a5 5 0 0 0 10 0v-2', 'M20 12a2 2 0 1 0 0 .01'],
  note: ['M7 3h7l5 5v13H7z', 'M14 3v5h5', 'M10 13h6', 'M10 17h6'],
  pill: ['M9 15l6-6', 'M4.5 13.5a5 5 0 0 1 7-7l6 6a5 5 0 0 1-7 7z'],
  code: ['M9 8l-5 4 5 4', 'M15 8l5 4-5 4'],
  brain: ['M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1z', 'M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1'],
  robot: ['M5 8h14v11H5z', 'M12 4v4', 'M9 13h.01', 'M15 13h.01', 'M9 16h6'],
  print: ['M7 8V3h10v5', 'M5 8h14v8H5z', 'M7 14h10v7H7z'],
  pdf: ['M7 3h7l5 5v13H7z', 'M14 3v5h5', 'M9 14h2a1.5 1.5 0 0 0 0-3H9v6'],
  share: ['M18 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M6 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M18 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M8.6 10.5l6.8-3.9', 'M8.6 13.5l6.8 3.9'],
  pencil: ['M4 20h4L19 9l-4-4L4 16z'],
  scan: ['M4 8V4h4', 'M16 4h4v4', 'M20 16v4h-4', 'M8 20H4v-4', 'M8 9h8v6H8z'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  check: ['M5 12l5 5L20 7'],
  send: ['M4 12l16-8-6 16-2-6z', 'M12 14l8-10'],
    close: ['M6 6l12 12', 'M18 6L6 18'],
  idBadge: ['M4 5h16v14H4z', 'M8 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0', 'M6 16a4 4 0 0 1 8 0', 'M15 10h3', 'M15 13h3'],
}

export {
  PAGE,
  DEFAULT_PATIENT,
  PATIENT_TEXT,
  PATIENT_INFO,
  DETAILS,
  DEPARTMENTS,
  DOCTORS,
  VISIT_TYPES,
  PATIENT_STATUS,
  START_TOKEN,
  ALERTS,
  VITALS,
  START_VITALS,
  TABS,
  START_FORM,
  CURRENCY,
  AI_TOOLS,
  AI_TEXT,
  ACTIONS,
  ASSISTANT,
  SUMMARY,
  DIALOG_TEXT,
    OPD_POPUP,
  PATIENTS,
  ICONS,
}
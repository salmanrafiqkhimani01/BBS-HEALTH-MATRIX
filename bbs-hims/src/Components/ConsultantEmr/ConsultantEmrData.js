const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D · CONSULTANT E.M.R',
  title: 'OPD Consultant',
}

/* Header counters: worked out from the patients and saved consultations */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'saved', label: 'SAVED' },
]

/* ---------- Left column ---------- */
const SEARCH_CARD = {
  title: 'Patient Search',
  label: 'Search Patient',
  button: 'Search O.P.D No',
  emptyName: 'Patient Name',
  emptySub: 'Age / Gender',
}

/* Rows under the patient name: key = field of the patient */
const PATIENT_ROWS = [
  { key: 'mrNo', label: 'M.R No' },
  { key: 'opdNo', label: 'O.P.D No' },
  { key: 'phone', label: 'Mobile' },
  { key: 'cnic', label: 'CNIC' },
  { key: 'blood', label: 'Blood' },
]

const PREVIOUS = {
  title: 'Previous Visits',
  columns: [
    { key: 'date', label: 'Date' },
    { key: 'complaint', label: 'Complaint' },
  ],
  empty: 'No previous visit',
  viewAll: 'View All History',
}

const DOCUMENTS = {
  title: 'Documents',
  choose: 'Choose File',
  noFile: 'No file chosen',
  upload: 'Upload Document',
  empty: 'No document uploaded',
}

/* ---------- OPD Visit Information ---------- */
const VISIT = {
  title: 'OPD Visit Information',
  opdNo: 'OPD No',
  visitDate: 'Visit Date',
  department: 'Department',
  doctor: 'Doctor',
  visitType: 'Visit Type',
  tokenNo: 'Token No',
  roomNo: 'Room No',
  priority: 'Priority',
}

const DEPARTMENTS = ['Medicine', 'Cardiology', 'Surgery', 'Orthopedic', 'ENT', 'Eye', 'Gynae', 'Paeds']
const DEPARTMENT_PLACEHOLDER = 'Select Department'
const DOCTORS = ['Dr. Ahmad Khan', 'Dr. Sana Ali', 'Dr. Farhan Raza']
const DOCTOR_PLACEHOLDER = 'Select Doctor'

const VISIT_TYPES = [
  { key: 'New', icon: 'plusCircle' },
  { key: 'Follow-Up', icon: 'history' },
  { key: 'Emergency', icon: 'ambulance' },
]

const PRIORITIES = [
  { key: 'Normal', icon: 'checkCircle' },
  { key: 'Urgent', icon: 'alertCircle' },
  { key: 'Critical', icon: 'alert' },
]

const DEFAULT_ROOM = 'OPD Room'

/* ---------- Clinical Consultation ---------- */
const CONSULT = {
  title: 'Clinical Consultation',
}

const TABS = [
  { key: 'info', label: 'Patient Info', icon: 'user' },
  { key: 'vitals', label: 'Vitals', icon: 'heart' },
  { key: 'exam', label: 'Examination', icon: 'stethoscope' },
  { key: 'orders', label: 'Orders', icon: 'flask' },
  { key: 'rx', label: 'Prescription', icon: 'edit' },
  { key: 'history', label: 'History', icon: 'history' },
]

/* Patient Info tab */
const INFO = {
  complaint: 'Chief Complaint',
  complaintHint: 'Enter chief complaint',
  hpi: 'History Of Present Illness',
  hpiHint: 'Enter HPI',
  pastHistory: 'Past History',
}

const PAST_HISTORY = ['Diabetes', 'Hypertension', 'Asthma', 'TB', 'Heart Disease', 'Hepatitis', 'Surgery', 'Allergy']

/* Vitals tab: key, label, placeholder (BMI is worked out from Weight + Height) */
const VITAL_FIELDS = [
  { key: 'bp', label: 'BP', hint: '120/80' },
  { key: 'pulse', label: 'Pulse', hint: '/min' },
  { key: 'temp', label: 'Temperature', hint: '°F' },
  { key: 'rr', label: 'Resp. Rate', hint: '/min' },
  { key: 'spo2', label: 'SPO2', hint: '%' },
  { key: 'weight', label: 'Weight', hint: 'Kg' },
  { key: 'height', label: 'Height', hint: 'cm' },
  { key: 'bmi', label: 'BMI', auto: true },
  { key: 'sugar', label: 'Sugar Random', hint: 'mg/dl' },
]

const VITALS_TABLE = {
  columns: [
    { key: 'sno', label: 'S.No' },
    { key: 'bp', label: 'BP' },
    { key: 'pulse', label: 'Pulse' },
    { key: 'temp', label: 'Temp' },
    { key: 'rr', label: 'RR' },
    { key: 'spo2', label: 'SPO2' },
    { key: 'weight', label: 'Weight' },
    { key: 'height', label: 'Height' },
    { key: 'bmi', label: 'BMI' },
    { key: 'sugar', label: 'Sugar' },
    { key: 'action', label: 'Action' },
  ],
  empty: 'No vitals added',
  add: 'Add Vitals',
}

/* Examination tab */
const EXAM_FIELDS = [
  { key: 'general', label: 'General Examination' },
  { key: 'cvs', label: 'CVS' },
  { key: 'chest', label: 'Chest' },
  { key: 'abdomen', label: 'Abdomen' },
  { key: 'cns', label: 'CNS' },
  { key: 'local', label: 'Local Examination' },
]

const DIAGNOSIS = {
  provisional: 'Provisional Diagnosis',
  final: 'Final Diagnosis',
  icd: 'ICD Code',
  icdPlaceholder: 'Select ICD',
}

const ICD_CODES = ['I20.8 - Other forms of angina pectoris', 'E11 - Type 2 diabetes mellitus', 'I10 - Essential hypertension', 'J45 - Asthma']

/* Orders tab */
const ORDERS = {
  lab: 'Lab Orders',
  labPlaceholder: 'Select Lab Test',
  addLab: 'Add Lab Order',
  labType: 'Lab',
  radiology: 'Radiology Orders',
  radiologyPlaceholder: 'Select Radiology',
  addRadiology: 'Add Radiology Order',
  radiologyType: 'Radiology',
  columns: [
    { key: 'sno', label: 'S.No' },
    { key: 'type', label: 'Order Type' },
    { key: 'service', label: 'Service' },
    { key: 'action', label: 'Action' },
  ],
  empty: 'No order added',
}

const LAB_TESTS = ['CBC', 'FBS', 'LFT', 'RFT', 'Lipid Profile']
const RADIOLOGY_TESTS = ['X-Ray', 'Ultrasound', 'CT Scan', 'MRI', 'ECG']

/* Prescription tab */
const RX_FIELDS = [
  { key: 'medicine', label: 'Medicine', hint: 'Medicine name' },
  { key: 'dose', label: 'Dose', hint: '1 Tab' },
  { key: 'frequency', label: 'Frequency', hint: 'BD / OD' },
  { key: 'duration', label: 'Duration', hint: '5 Days' },
  { key: 'instruction', label: 'Instruction', hint: '' },
]

const EMPTY_RX = { medicine: '', dose: '', frequency: '', duration: '', instruction: 'After meal' }

const RX_TABLE = {
  add: 'Add medicine',
  columns: [
    { key: 'sno', label: 'S.No' },
    { key: 'medicine', label: 'Medicine' },
    { key: 'dose', label: 'Dose' },
    { key: 'frequency', label: 'Frequency' },
    { key: 'duration', label: 'Duration' },
    { key: 'instruction', label: 'Instruction' },
    { key: 'action', label: 'Action' },
  ],
  empty: 'No medicine added',
}

/* Empty values for the consultation inputs (one object, one change handler) */
const EMPTY_FORM = {
  complaint: '',
  hpi: '',
  general: '',
  cvs: '',
  chest: '',
  abdomen: '',
  cns: '',
  local: '',
  provisional: '',
  final: '',
  icd: '',
  labPick: '',
  radPick: '',
  advice: '',
  followNotes: '',
  followDate: '',
}

const EMPTY_VITALS = { bp: '', pulse: '', temp: '', rr: '', spo2: '', weight: '', height: '', sugar: '' }

/* History tab */
const HISTORY = {
  columns: [
    { key: 'date', label: 'Date' },
    { key: 'doctor', label: 'Doctor' },
    { key: 'complaint', label: 'Complaint' },
    { key: 'diagnosis', label: 'Diagnosis' },
    { key: 'prescription', label: 'Prescription' },
  ],
  empty: 'No history found',
}

/* Under every tab */
const FOOTER_FIELDS = {
  advice: 'Advice / Instructions',
  adviceHint: 'Enter advice / instructions',
  followNotes: 'Followup/Notes',
  followNotesHint: 'Follow-up notes',
  followDate: 'Follow-Up',
}

const ACTIONS = {
  save: 'Save',
  savePrint: 'Save & Print',
  rxPrint: 'Prescription Print',
  labOrder: 'Lab Order',
  radiologyOrder: 'Radiology Order',
  next: 'Next Patient',
  remove: 'Remove',
}

/* ---------- Right column ---------- */
const CURRENT_VITALS = {
  title: 'Current Vitals',
  rows: [
    { key: 'bp', label: 'BP' },
    { key: 'pulse', label: 'Pulse' },
    { key: 'temp', label: 'Temp' },
    { key: 'rr', label: 'RR' },
    { key: 'spo2', label: 'SPO2' },
    { key: 'weight', label: 'Weight' },
    { key: 'height', label: 'Height' },
    { key: 'bmi', label: 'BMI' },
  ],
  add: 'Add Vitals',
}

const SIDE_TEXT = {
  labTitle: 'Recent Lab Results',
  labEmpty: 'No recent result',
  medTitle: 'Current Medicines',
  medEmpty: 'No current medicine',
  notesTitle: 'Notes',
  notesHint: 'Quick notes',
}

/* ---------- Search O.P.D No popup ---------- */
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
    { key: 'doctor', label: 'Doctor' },
  ],
  empty: 'No OPD record found.',
  select: 'Select',
  close: 'Close',
  footer: 'BBS HealthMatrix',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  noPatient: 'Please select a patient first.',
  noLab: 'Please select Lab service.',
  noRadiology: 'Please select Radiology service.',
  noMedicine: 'Medicine name is required.',
  noVitals: 'Please enter at least one vital.',
  noFile: 'Please choose a file first.',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to save this consultation?',
  nameLabel: 'PATIENT NAME',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
  savedToast: 'Consultation saved successfully',
  uploadedToast: 'Document uploaded',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample O.P.D patients (date = days from today, so the popup always has records) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const PATIENTS = [
  {
    id: 1,
    opdNo: 'O-26-10-3712',
    mrNo: '2026/000095',
    name: 'Mr. ZARAK KHAN',
    relationName: 'GUL KHAN',
    gender: 'Male',
    age: '26 Years',
    phone: '03413409279',
    cnic: '53404-5446448-4',
    blood: 'B+',
    doctor: 'Dr. Ahmad Khan',
    department: 'Medicine',
    token: '12',
    date: daysAgo(0),
    visits: [
      { date: daysAgo(30), doctor: 'Dr. Ahmad Khan', complaint: 'Fever, body ache', diagnosis: 'Viral fever', prescription: 'Tab Panadol 1 Tab BD 5 Days' },
      { date: daysAgo(75), doctor: 'Dr. Sana Ali', complaint: 'Cough', diagnosis: 'URTI', prescription: 'Syp Hydryllin 2 tsp TDS 5 Days' },
    ],
    labs: [
      { test: 'CBC', result: 'Hb 13.8 g/dl (Normal)' },
      { test: 'FBS', result: '96 mg/dl (Normal)' },
    ],
  },
  {
    id: 2,
    opdNo: 'O-26-10-3709',
    mrNo: '2026/000101',
    name: 'Mrs. AYESHA BIBI',
    relationName: 'IMRAN KHAN',
    gender: 'Female',
    age: '32 Years',
    phone: '03117654321',
    cnic: '42201-7654321-2',
    blood: 'O+',
    doctor: 'Dr. Sana Ali',
    department: 'Gynae',
    token: '13',
    date: daysAgo(0),
    visits: [{ date: daysAgo(14), doctor: 'Dr. Sana Ali', complaint: 'Lower abdominal pain', diagnosis: 'UTI', prescription: 'Cap Ciproxin 500mg BD 5 Days' }],
    labs: [{ test: 'Urine R/E', result: 'Pus cells 8-10 /HPF' }],
  },
  {
    id: 3,
    opdNo: 'O-26-10-3715',
    mrNo: '2026/000102',
    name: 'Master HAMZA RAZA',
    relationName: 'RAZA HUSSAIN',
    gender: 'Male',
    age: '8 Years',
    phone: '03215550001',
    cnic: '',
    blood: '',
    doctor: 'Dr. Farhan Raza',
    department: 'Paeds',
    token: '14',
    date: daysAgo(0),
    visits: [],
    labs: [],
  },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  userPlus: ['M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M3 21a7 7 0 0 1 14 0', 'M19 8v6', 'M16 11h6'],
  history: ['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5', 'M12 8v4l3 2'],
  upload: ['M12 16V4', 'M7 9l5-5 5 5', 'M4 20h16'],
  file: ['M7 3h7l5 5v13H7z', 'M14 3v5h5'],
  doc: ['M7 3h7l5 5v13H7z', 'M14 3v5h5', 'M10 13h6', 'M10 17h6'],
  heart: ['M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z'],
  stethoscope: ['M6 3v6a4 4 0 0 0 8 0V3', 'M10 13v3a5 5 0 0 0 10 0v-2', 'M20 12a2 2 0 1 0 0 .01'],
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3', 'M7 15h10'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M14 6l4 4'],
  plus: ['M12 5v14', 'M5 12h14'],
  plusCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 8v8', 'M8 12h8'],
  ambulance: ['M3 7h11v10H3z', 'M14 10h4l3 3v4h-7', 'M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M8.5 9v4', 'M6.5 11h4'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  alertCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 8v5', 'M12 16h.01'],
  alert: ['M12 3l10 18H2z', 'M12 10v5', 'M12 18h.01'],
  pills: ['M9 15l6-6', 'M4.5 13.5a5 5 0 0 1 7-7l6 6a5 5 0 0 1-7 7z'],
  note: ['M5 4h14v12l-4 4H5z', 'M15 20v-4h4'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  print: ['M7 8V3h10v5', 'M5 8h14v8H5z', 'M7 14h10v7H7z'],
  image: ['M4 5h16v14H4z', 'M4 16l5-5 4 4 3-3 4 4', 'M15 9h.01'],
  next: ['M5 6l7 6-7 6z', 'M13 6l7 6-7 6z'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
  eye: ['M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  check: ['M5 12l5 5L20 7'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
}

export {
  PAGE,
  COUNTERS,
  SEARCH_CARD,
  PATIENT_ROWS,
  PREVIOUS,
  DOCUMENTS,
  VISIT,
  DEPARTMENTS,
  DEPARTMENT_PLACEHOLDER,
  DOCTORS,
  DOCTOR_PLACEHOLDER,
  VISIT_TYPES,
  PRIORITIES,
  DEFAULT_ROOM,
  CONSULT,
  TABS,
  INFO,
  PAST_HISTORY,
  VITAL_FIELDS,
  VITALS_TABLE,
  EXAM_FIELDS,
  DIAGNOSIS,
  ICD_CODES,
  ORDERS,
  LAB_TESTS,
  RADIOLOGY_TESTS,
  RX_FIELDS,
  EMPTY_RX,
  RX_TABLE,
  EMPTY_FORM,
  EMPTY_VITALS,
  HISTORY,
  FOOTER_FIELDS,
  ACTIONS,
  CURRENT_VITALS,
  SIDE_TEXT,
  OPD_POPUP,
  DIALOG_TEXT,
  MONTHS,
  PATIENTS,
  ICONS,
}
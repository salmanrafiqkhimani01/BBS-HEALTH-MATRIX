/* Patient Portal (L.M.S > Patient Portal) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · L.M.S · PATIENT PORTAL',
  title: 'Patient Portal',
  board: 'Digital Health Services',
  boardSub: '{n} services for the patient',
  groupsTitle: 'Health & Clinical Groups',
  servicesCount: '{n} SERVICES',
}

/* Header counters: patients by last activity date */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* ---------- Service cards (color = icon color; no blue in the theme) ---------- */
const GROUPS = [
  {
    key: 'clinical',
    title: 'Health & Clinical Services',
    icon: 'grid',
    cards: ['summary', 'profile', 'timeline', 'lab', 'radiology', 'medicines', 'vaccines', 'vitals', 'rx', 'discharge', 'cardio', 'neuro', 'eye', 'endo'],
  },
  {
    key: 'online',
    title: 'Online Services',
    icon: 'calCheck',
    cards: ['appointment', 'sample', 'home'],
  },
]

/* Group filter in the dark panel (no cards = all clinical services) */
const CATEGORIES = [
  { key: 'all', title: 'All services' },
  { key: 'overview', title: 'Overview', cards: ['summary', 'profile', 'timeline', 'vitals'] },
  { key: 'diagnostics', title: 'Diagnostics', cards: ['lab', 'radiology', 'cardio', 'neuro'] },
  { key: 'treatment', title: 'Treatment', cards: ['medicines', 'vaccines', 'rx', 'discharge'] },
  { key: 'specialty', title: 'Specialty', cards: ['eye', 'endo'] },
]

/* title = card title, modal = popup title (when different), sub = card subtitle */
const SERVICES = {
  summary: { title: 'Health Summary', sub: 'Quick clinical overview', icon: 'medkit', color: '#E11D48' },
  profile: { title: 'Health Profile', sub: 'Complete health record', icon: 'stetho', color: '#15803D' },
  timeline: { title: 'Visit Timeline', sub: 'Complete visit history', icon: 'users3', color: '#EAB308' },
  lab: { title: 'Laboratory', modal: 'Laboratory Reports', sub: 'Reports, graph and PDF', icon: 'flask', color: '#6D28D9' },
  radiology: { title: 'Radiology', modal: 'Radiology Reports', sub: 'Imaging reports', icon: 'xray', color: '#1F2937' },
  medicines: { title: 'Medicines', sub: 'Medication history', icon: 'pill', color: '#EAB308' },
  vaccines: { title: 'Vaccines', sub: 'Immunization record', icon: 'syringe', color: '#15803D' },
  vitals: { title: 'Vital Signs', sub: 'Vitals and trends', icon: 'heartPulse', color: '#E11D48' },
  rx: { title: 'e-Prescriptions', sub: 'Prescription history', icon: 'rx', color: '#15803D' },
  discharge: { title: 'Discharge Summary', sub: 'Admission discharge record', icon: 'filePlus', color: '#C2410C' },
  cardio: { title: 'Cardiopulmonary', modal: 'Cardiopulmonary Investigations', sub: 'Cardiac & pulmonary record', icon: 'heartPulse', color: '#C2410C' },
  neuro: { title: 'Neurophysiology', sub: 'Neurological studies', icon: 'brain', color: '#6D28D9' },
  eye: { title: 'Ophthalmology', sub: 'Eye care record', icon: 'eye', color: '#1F2937' },
  endo: { title: 'Endoscopy', modal: 'Endoscopy Procedures', sub: 'Procedure reports', icon: 'microscope', color: '#15803D' },
  appointment: { title: 'Clinic Appointment', sub: 'Book and track visits', icon: 'doctor', color: '#EAB308' },
  sample: { title: 'Lab Sample Collection', sub: 'Request sample collection', icon: 'tube', color: '#15803D' },
  home: { title: 'Home Health Service', sub: 'Home care requests', icon: 'homePlus', color: '#E11D48' },
}

/* Health Profile tiles (click opens that service for the same patient) */
const PROFILE = {
  tag: 'Clinical Departments',
  tiles: ['lab', 'radiology', 'medicines', 'vaccines', 'cardio', 'neuro', 'eye', 'endo', 'rx'],
}

/* ---------- Select Patient popup ---------- */
const PICKER = {
  title: 'Select Patient',
  tag: 'Recent Patients',
  hint: 'Search by MR No, Patient Name or Phone',
  search: 'Search',
  loaded: '{n} patient(s) loaded.',
  empty: 'No patient record found.',
  years: '{n} YEARS',
  last: 'Last Activity:',
  view: 'View Patient',
}

const MODAL = {
  mr: 'MR No:',
  loaded: 'Patient Loaded',
  close: 'Close',
}

/* ---------- Common filter / search labels ---------- */
const FILTER = { from: 'From Date', to: 'To Date', search: 'Search' }

/* ---------- Table services (filters + columns + empty text) ----------
   filter type: date (from/to on row.at), text (search all values), select (match on row[key]) */
const TABLES = {
  lab: {
    rows: 'lab',
    filters: [
      { key: 'from', label: 'From Date', type: 'from' },
      { key: 'to', label: 'To Date', type: 'to' },
      { key: 'q', label: 'Search', type: 'text', hint: 'Test name, LAB No or Department' },
    ],
    searchIcon: true,
    columns: [
      { key: 'at', label: 'Date', type: 'date' },
      { key: 'lab', label: 'LAB No' },
      { key: 'test', label: 'Test', type: 'bold' },
      { key: 'department', label: 'Department' },
      { key: 'status', label: 'Status', type: 'status' },
      { key: 'report', label: 'Report', type: 'report' },
    ],
    empty: 'No laboratory report loaded.',
  },
  radiology: {
    rows: 'radiology',
    filters: [
      { key: 'from', label: 'From Date', type: 'from' },
      { key: 'to', label: 'To Date', type: 'to' },
      { key: 'q', label: 'Search', type: 'text', hint: 'MRI, CT Scan, X-Ray, Ultrasound, Department or Doctor' },
    ],
    searchIcon: true,
    columns: [
      { key: 'at', label: 'Date', type: 'date' },
      { key: 'modality', label: 'Modality', type: 'pill' },
      { key: 'exam', label: 'Exam', type: 'sub', sub: 'opd' },
      { key: 'department', label: 'Department' },
      { key: 'doctor', label: 'Reporting Doctor' },
      { key: 'status', label: 'Status', type: 'status' },
      { key: 'report', label: 'Report', type: 'report' },
    ],
    empty: 'No radiology report loaded.',
  },
  rx: {
    rows: 'rx',
    filters: [
      { key: 'from', label: 'From Date', type: 'from' },
      { key: 'to', label: 'To Date', type: 'to' },
      { key: 'q', label: 'Doctor / Department', type: 'text', hint: 'Search Doctor or Department' },
    ],
    searchIcon: true,
    columns: [
      { key: 'at', label: 'Date', type: 'date' },
      { key: 'doctor', label: 'Doctor' },
      { key: 'department', label: 'Department' },
      { key: 'diagnosis', label: 'Diagnosis' },
      { key: 'medicines', label: 'Medicines' },
      { key: 'report', label: 'Action', type: 'report' },
    ],
    empty: 'No e-Prescription loaded.',
  },
  discharge: {
    rows: 'discharge',
    filters: [],
    columns: [
      { key: 'ipd', label: 'IPD No' },
      { key: 'at', label: 'Admission Date', type: 'date' },
      { key: 'dischargeAt', label: 'Discharge Date', type: 'date' },
      { key: 'consultant', label: 'Consultant' },
      { key: 'ward', label: 'Ward' },
      { key: 'diagnosis', label: 'Diagnosis' },
      { key: 'report', label: 'Summary', type: 'report' },
    ],
    empty: 'No discharge summary loaded.',
  },
  cardio: {
    rows: 'cardio',
    filters: [
      { key: 'from', label: 'From Date', type: 'from' },
      { key: 'to', label: 'To Date', type: 'to' },
      { key: 'investigation', label: 'Investigation', type: 'select', all: 'All', options: ['ECG', 'Echocardiography', 'ETT', 'Holter Monitoring', 'Pulmonary Function Test'] },
    ],
    columns: [
      { key: 'at', label: 'Date', type: 'date' },
      { key: 'investigation', label: 'Investigation', type: 'bold' },
      { key: 'doctor', label: 'Doctor' },
      { key: 'department', label: 'Department' },
      { key: 'status', label: 'Status', type: 'status' },
      { key: 'report', label: 'Report', type: 'report' },
    ],
    empty: 'No cardiopulmonary report loaded.',
  },
  neuro: {
    rows: 'neuro',
    filters: [
      { key: 'study', label: 'Study', type: 'select', all: 'All Studies', options: ['EEG', 'EMG', 'NCS', 'Evoked Potential'], wide: true },
      { key: 'from', label: 'From Date', type: 'from' },
      { key: 'to', label: 'To Date', type: 'to' },
    ],
    columns: [
      { key: 'at', label: 'Date', type: 'date' },
      { key: 'study', label: 'Study', type: 'bold' },
      { key: 'doctor', label: 'Doctor' },
      { key: 'department', label: 'Department' },
      { key: 'status', label: 'Status', type: 'status' },
      { key: 'report', label: 'Report', type: 'report' },
    ],
    empty: 'No neurophysiology report loaded.',
  },
  endo: {
    rows: 'endo',
    filters: [
      { key: 'procedure', label: 'Procedure', type: 'select', all: 'All Procedures', options: ['Upper GI Endoscopy', 'Colonoscopy', 'ERCP', 'Bronchoscopy'], wide: true },
      { key: 'from', label: 'From Date', type: 'from' },
      { key: 'to', label: 'To Date', type: 'to' },
    ],
    columns: [
      { key: 'at', label: 'Date', type: 'date' },
      { key: 'procedure', label: 'Procedure', type: 'bold' },
      { key: 'doctor', label: 'Doctor' },
      { key: 'department', label: 'Department' },
      { key: 'status', label: 'Status', type: 'status' },
      { key: 'report', label: 'Report', type: 'report' },
    ],
    empty: 'No endoscopy report loaded.',
  },
}

/* ---------- Health Summary ---------- */
const SUMMARY = {
  boxes: [
    { title: 'Glucose', icon: 'drop', color: '#DC2626', fields: [{ key: 'fasting', label: 'Fasting' }, { key: 'random', label: 'Random' }] },
    { title: 'Blood Pressure', icon: 'heartPulse', color: '#E11D48', fields: [{ key: 'systolic', label: 'Systolic' }, { key: 'diastolic', label: 'Diastolic' }] },
    { title: 'Measurements', icon: 'ruler', color: '#15803D', fields: [{ key: 'height', label: 'Height' }, { key: 'weight', label: 'Weight' }] },
  ],
  tag: 'Clinical Summary',
  items: [
    { key: 'allergies', title: 'Allergies', empty: 'No known allergies.' },
    { key: 'lab', title: 'Latest Lab Result', empty: 'Latest final laboratory result will appear here.' },
    { key: 'radiology', title: 'Latest Radiology Exam', empty: 'Latest radiology exam will appear here.' },
    { key: 'medications', title: 'Medications Being Taken', empty: 'Current medications will appear here.' },
    { key: 'vaccines', title: 'Due Vaccines', empty: 'Due vaccines will appear here.' },
  ],
}

/* ---------- Visit Timeline ---------- */
const TIMELINE = {
  selected: 'Selected Patient',
  info: [
    { key: 'phone', label: 'PHONE' },
    { key: 'blood', label: 'BLOOD GROUP' },
    { key: 'dob', label: 'DATE OF BIRTH' },
  ],
  searchLabel: 'Search Visits',
  hint: 'Search by doctor, department, visit type or date',
  search: 'Search',
  location: 'Location',
  opdNo: 'OPD No:',
  emptyTitle: 'No OPD Visit Found',
  emptyText: 'No HEAD_CODE 3 OPD visit record was found for this patient.',
}

/* ---------- Medicines ---------- */
const MEDICINES = {
  currentTag: 'Current Medicines',
  columns: ['Medicine', 'Dose', 'Frequency', 'Route', 'Start Date', 'Doctor', 'Status'],
  empty: 'No current medicine record loaded.',
  historyTag: 'Medication History',
  historyEmpty: 'Medication history will appear here.',
}

/* ---------- Vaccines ---------- */
const VACCINES = {
  historyTag: 'Vaccination History',
  columns: ['Vaccine', 'Dose', 'Date', 'Center'],
  empty: 'No vaccine history loaded.',
  dueTag: 'Due Vaccines',
  dueEmpty: 'No due vaccine data loaded.',
}

/* ---------- Vital Signs ---------- */
const VITALS = {
  latestTag: 'Latest Vital Signs',
  latest: [
    { key: 'pulse', label: 'Pulse', unit: 'bpm', icon: 'heartPulse', color: '#E11D48' },
    { key: 'bp', label: 'Blood Pressure', unit: 'mmHg', icon: 'stetho', color: '#6D28D9' },
    { key: 'temp', label: 'Temperature', unit: 'recorded value', icon: 'thermo', color: '#EAB308' },
    { key: 'resp', label: 'Resp. Rate', unit: 'breaths/min', icon: 'lungs', color: '#15803D' },
    { key: 'spo2', label: 'SpO₂', unit: '%', icon: 'drop', color: '#C2410C' },
    { key: 'pain', label: 'Pain Grade', unit: 'score', icon: 'sad', color: '#DC2626' },
  ],
  measureTag: 'Latest Measurements',
  measures: [
    { key: 'height', label: 'Height', icon: 'ruler', color: '#15803D' },
    { key: 'weight', label: 'Weight', icon: 'scale', color: '#6D28D9' },
    { key: 'bmi', label: 'BMI', icon: 'calc', color: '#EAB308' },
  ],
  hint: 'Search BP, pulse, nurse, patient no or medical history',
  historyTag: 'Vital Signs History',
  columns: [
    { key: 'at', label: 'Date & Time', type: 'dateSec' },
    { key: 'type', label: 'Type', type: 'dot' },
    { key: 'patientNo', label: 'Patient No' },
    { key: 'pulse', label: 'Pulse', type: 'bold' },
    { key: 'bp', label: 'BP', type: 'bold' },
    { key: 'temp', label: 'Temp' },
    { key: 'resp', label: 'Resp.' },
    { key: 'spo2', label: 'SpO₂' },
    { key: 'height', label: 'Height' },
    { key: 'weight', label: 'Weight' },
    { key: 'bmi', label: 'BMI' },
    { key: 'pain', label: 'Pain' },
    { key: 'nurse', label: 'Nurse/User' },
    { key: 'history', label: 'Clinical History', type: 'wrap' },
  ],
  empty: 'No vital signs record found.',
}

/* ---------- Ophthalmology ---------- */
const EYE = {
  fields: [
    { key: 'date', label: 'Visit Date', type: 'date' },
    { key: 'right', label: 'Right Eye', hint: 'Visual Acuity' },
    { key: 'left', label: 'Left Eye', hint: 'Visual Acuity' },
    { key: 'consultant', label: 'Consultant', hint: '' },
  ],
  historyTag: 'Eye Examination History',
  empty: 'No ophthalmology examination loaded.',
}

/* ---------- Clinic Appointment ---------- */
const APPOINTMENT = {
  tab: 'Upcoming',
  specialty: 'Specialty',
  specialtyHint: 'Select Specialty',
  doctor: 'Doctor',
  doctorHint: 'Select Doctor',
  date: 'Appointment Date',
  searchSlots: 'Search Slots',
  slotsTitle: 'Available Slots',
  empty: 'No upcoming appointment loaded.',
}

/* Specialty → doctors (from the visit records) */
const SPECIALTIES = [
  { name: 'General Medicine', doctors: ['FIDA HUSSAIN SHAIKH (PROF)'] },
  { name: 'Physiotherapy', doctors: ['KIRAN HAFEEZ'] },
  { name: 'Radiology', doctors: ['SHAMS SOLANGI'] },
]

const SLOTS = ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM']

/* ---------- Lab Sample Collection / Home Health Service ---------- */
const REQUESTS = {
  sample: { tab: 'Pending', empty: 'No pending Lab Sample Request.' },
  home: { tab: 'Pending', empty: 'No Home Health Service Request.' },
}

const ALERT = { ok: 'OK' }

const MSG = {
  slots: { title: 'Required', text: 'Please select Specialty, Doctor and Appointment Date.' },
  booked: 'Appointment booked for {date} {slot}',
}

/* Appointments booked here are kept in the browser */
const STORE = 'hims_patient_portal_appointments'

/* ---------- Patients (same as the old site) ---------- */
const PATIENTS = [
  { mr: '2026/000118', name: 'FGFDSGFDSGFDS', short: 'FGFDSGFDSGFDS', age: 67, gender: 'Male', phone: '03000000000', blood: '-', dob: '1959-10-29', last: '2026-11-06T12:14' },
  { mr: '2026/000124', name: 'ZAIN', short: 'ZAIN', age: 34, gender: 'Male', phone: '03212315645', blood: '-', dob: '1992-03-14', last: '2026-11-05T22:40' },
  { mr: '2026/000122', name: 'QWERT', short: 'QWERT', age: 99, gender: 'Male', phone: '03879008780', blood: '-', dob: '1927-01-01', last: '2026-11-05T22:39' },
  { mr: '2026/000113', name: 'MR. ABCD S/O EFGH', short: 'ABCD', age: 22, gender: 'Male', phone: '00000000000', blood: '-', dob: '2004-06-10', last: '2026-11-04T00:00' },
  { mr: '2026/000119', name: 'MR. WASIM S/O AKRAM', short: 'WASIM', age: 35, gender: 'Male', phone: '03215645645', blood: '-', dob: '1991-02-02', last: '2026-11-03T00:00' },
  { mr: '2026/000110', name: 'MR. UZAIR KHAN S/O ARIF KHAN', short: 'UZAIR KHAN', age: 28, gender: 'Male', phone: '03001234567', blood: '-', dob: '1998-08-21', last: '2026-11-02T00:00' },
  { mr: '2026/000108', name: 'MRS. SANA W/O IMRAN', short: 'SANA', age: 31, gender: 'Female', phone: '03331234567', blood: '-', dob: '1995-04-11', last: '2026-11-01T00:00' },
  { mr: '2026/000104', name: 'MR. BILAL S/O RASHID', short: 'BILAL', age: 45, gender: 'Male', phone: '03451234567', blood: '-', dob: '1981-12-05', last: '2026-10-30T17:14' },
  { mr: '2026/000101', name: 'MS. AYESHA D/O NAEEM', short: 'AYESHA', age: 19, gender: 'Female', phone: '03121234567', blood: '-', dob: '2007-07-19', last: '2026-10-28T00:00' },
  { mr: '2026/000097', name: 'MR. HAMZA S/O TARIQ', short: 'HAMZA', age: 52, gender: 'Male', phone: '03011234567', blood: '-', dob: '1974-09-09', last: '2026-10-25T00:00' },
]

/* Records per MR No (empty services show the old site's empty text) */
const RECORDS = {
  '2026/000118': {
    visits: [
      { at: '2026-11-06T12:14', type: 'OPD', status: 'Consultation', doctor: 'KIRAN HAFEEZ', department: 'Physiotherapy', location: '01', opd: 'O-26-11-0030' },
      { at: '2026-11-05T16:51', type: 'OPD', status: 'Registered', doctor: 'OPD Consultation', department: 'Physiotherapy', location: '01', opd: 'O-26-11-0020' },
      { at: '2026-11-04T18:54', type: 'OPD', status: 'Registered', doctor: 'OPD Consultation', department: 'Physiotherapy', location: '01', opd: 'O-26-11-0019' },
      { at: '2026-10-30T17:14', type: 'OPD', status: 'Registered', doctor: 'FIDA HUSSAIN SHAIKH (PROF)', department: 'General Medicine', location: '01', opd: 'O-26-10-0005' },
      { at: '2026-10-30T16:23', type: 'OPD', status: 'Registered', doctor: 'OPD Consultation', department: 'General Medicine', location: '01', opd: 'O-26-10-0004' },
    ],
  },
  '2026/000124': {
    radiology: [
      { at: '2026-11-05T22:40', modality: 'ULTRASOUND', exam: 'Ultrasound Abdomen And Chest', opd: 'O-26-11-0029', department: 'ULTRASOUND', doctor: 'SHAMS SOLANGI', status: 'PENDING' },
      { at: '2026-11-05T22:40', modality: 'ULTRASOUND', exam: 'Ultrasound Axilla', opd: 'O-26-11-0029', department: 'ULTRASOUND', doctor: 'SHAMS SOLANGI', status: 'PENDING' },
      { at: '2026-11-05T22:40', modality: 'ULTRASOUND', exam: 'Ultrasound Back Swelling', opd: 'O-26-11-0029', department: 'ULTRASOUND', doctor: 'SHAMS SOLANGI', status: 'PENDING' },
      { at: '2026-11-05T22:21', modality: 'X-RAY', exam: 'Barium X-Ray', opd: 'O-26-11-0023', department: 'X-RAY', doctor: 'OPD Consultation', status: 'PENDING' },
      { at: '2026-11-05T22:21', modality: 'X-RAY', exam: 'Bone X-Ray', opd: 'O-26-11-0023', department: 'X-RAY', doctor: 'OPD Consultation', status: 'PENDING' },
      { at: '2026-11-05T22:21', modality: 'X-RAY', exam: 'Dental X-Ray', opd: 'O-26-11-0023', department: 'X-RAY', doctor: 'OPD Consultation', status: 'PENDING' },
      { at: '2026-11-05T17:50', modality: 'ULTRASOUND', exam: 'Ultrasound Anomaly', opd: 'O-26-11-0022', department: 'ULTRASOUND', doctor: 'FIDA HUSSAIN SHAIKH (PROF)', status: 'PENDING' },
    ],
  },
  '2026/000119': {
    vitals: [
      { at: '2026-11-03T15:38:46', type: 'OPD', patientNo: 'O-26-11-0004', pulse: '132', bp: '13', temp: '13', resp: '13', spo2: '13', height: '13', weight: '13', bmi: '-', pain: '13', nurse: 'HIMS', history: 'This hello hello hello hello hello who is my type Like this hello hello hello hello this is' },
      { at: '2026-11-03T15:38:02', type: 'OPD', patientNo: 'O-26-11-0004', pulse: '23', bp: '424', temp: '24', resp: '24', spo2: '24', height: '24', weight: '24', bmi: '-', pain: '24', nurse: 'HIMS', history: 'Us Uso Uso an auto Uso an automatic Uso an automatically' },
    ],
  },
}

const ICONS = {
  grid: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
  calCheck: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v5', 'M16 3v5', 'M9 15l2 2 4-4'],
  userCog: ['M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M3 21v-1a6 6 0 0 1 9-5', 'M18 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M18 13v1', 'M18 20v1', 'M15 17h1', 'M20 17h1'],
  medkit: ['M5 5h14v14H5z', 'M12 8v8', 'M8 12h8'],
  stetho: ['M6 3v6a4 4 0 0 0 8 0V3', 'M10 13v2a5 5 0 0 0 10 0v-2', 'M20 11a2 2 0 1 0 0 0.01'],
  users3: ['M12 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M5 13a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M19 13a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M12 8v3', 'M5 13v-2h14v2'],
  flask: ['M9 3h6', 'M10 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2L14 9V3', 'M7 15h10'],
  xray: ['M5 4h14v16H5z', 'M12 6v12', 'M8 9h8', 'M8 12h8', 'M8 15h8'],
  pill: ['M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7z', 'M7 7l7 7'],
  syringe: ['M18 2l4 4', 'M16 4l4 4', 'M17 7L7 17l-3 1 1-3L15 5z', 'M10 9l2 2', 'M8 11l2 2', 'M4 20l2-2'],
  heartPulse: ['M20.8 5.6a5 5 0 0 0-8.8-1.6 5 5 0 0 0-8.8 1.6C2 10.5 12 20 12 20s10-9.5 8.8-14.4z', 'M3 12h5l2-3 3 6 2-3h6'],
  rx: ['M6 3h9l4 4v14H6z', 'M9 10h3a2 2 0 0 1 0 4H9v-4', 'M9 18v-4', 'M12 14l4 4', 'M16 14l-4 4'],
  filePlus: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M12 11v6', 'M9 14h6'],
  brain: ['M12 5a3 3 0 0 0-6 1 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1z', 'M12 5a3 3 0 0 1 6 1 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1z', 'M12 5v15'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  microscope: ['M6 21h12', 'M9 17h6', 'M12 17a5 5 0 0 0 5-5', 'M10 3l3 1-3 8-3-1z', 'M9 11l-1 3'],
  doctor: ['M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21a8 8 0 0 1 16 0', 'M12 15v4', 'M10 17h4'],
  tube: ['M14 3l7 7', 'M16 5L6 15a3 3 0 0 0 4 4l10-10', 'M9 12h6'],
  homePlus: ['M3 11l9-8 9 8', 'M5 10v10h14V10', 'M12 12v6', 'M9 15h6'],
  chevron: ['M9 6l6 6-6 6'],
  chevronDown: ['M6 9l6 6 6-6'],
  users: ['M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M2 21v-1a7 7 0 0 1 14 0v1', 'M16 3a4 4 0 0 1 0 8', 'M22 21v-1a7 7 0 0 0-4-6'],
  history: ['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5', 'M12 7v5l3 3'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  user: ['M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21a8 8 0 0 1 16 0'],
  userCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M6.5 18a6 6 0 0 1 11 0'],
  hourglass: ['M6 3h12', 'M6 21h12', 'M7 3c0 5 5 6 5 9s-5 4-5 9', 'M17 3c0 5-5 6-5 9s5 4 5 9'],
  gender: ['M10 14a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M10 14v7', 'M7 18h6', 'M13 7l5-5', 'M14 2h4v4'],
  phone: ['M5 3h4l2 5-3 2a11 11 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z'],
  card: ['M3 6h18v12H3z', 'M7 10h4', 'M7 14h8'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v5', 'M16 3v5'],
  calX: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v5', 'M16 3v5', 'M10 13l4 4', 'M14 13l-4 4'],
  file: ['M6 3h9l4 4v14H6z', 'M14 3v5h5'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  calOk: ['M4 6h16v14H4z', 'M8 3v5', 'M16 3v5', 'M8 14l3 3 5-6'],
  folder: ['M3 6h6l2 2h10v11H3z', 'M3 11h18'],
  drop: ['M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z'],
  ruler: ['M3 17L17 3l4 4L7 21z', 'M7 13l2 2', 'M10 10l2 2', 'M13 7l2 2'],
  thermo: ['M10 4a2 2 0 0 1 4 0v10a4 4 0 1 1-4 0z', 'M12 9v7'],
  lungs: ['M12 4v8', 'M12 10c-2 0-3-2-5-2-2 0-3 4-3 8 0 2 1 3 3 3 3 0 5-2 5-5', 'M12 10c2 0 3-2 5-2 2 0 3 4 3 8 0 2-1 3-3 3-3 0-5-2-5-5'],
  sad: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 16a5 5 0 0 1 8 0', 'M9 10h.01', 'M15 10h.01'],
  scale: ['M5 5h14v14H5z', 'M9 10a3 3 0 0 1 6 0', 'M12 10l1-2'],
  calc: ['M6 3h12v18H6z', 'M8 6h8v4H8z', 'M9 14h.01', 'M12 14h.01', 'M15 14h.01', 'M9 17h.01', 'M12 17h.01', 'M15 17h.01'],
  gauge: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 12l4-4', 'M7 15h10'],
  bag: ['M5 8h14l-1 12H6z', 'M9 8V6a3 3 0 0 1 6 0v2'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
}

export {
  PAGE, COUNTERS, ECG, GROUPS, CATEGORIES, SERVICES, PROFILE, PICKER, MODAL, FILTER, TABLES, SUMMARY, TIMELINE,
  MEDICINES, VACCINES, VITALS, EYE, APPOINTMENT, SPECIALTIES, SLOTS, REQUESTS, ALERT, MSG, STORE, PATIENTS, RECORDS, ICONS,
}
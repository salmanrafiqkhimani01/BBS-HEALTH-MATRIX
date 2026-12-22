const PAGE = {
  eyebrow: 'E.H.I.M.S · PHYSIOTHERAPY',
  title: 'Physiotherapy',
}

/* Header counters: worked out from the saved records */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Patient card (empty values show as ---) */
const PATIENT_TEXT = {
  empty: '---',
  mrEmpty: 'MR-0000',
  opdEmpty: 'OPD-0000',
  openSearch: 'Search OPD Patient',
}

/* Info row under the patient name: key = field of the patient, icon = ICONS key */
const PATIENT_INFO = [
  { key: 'ageSex', icon: 'user' },
  { key: 'dateTime', icon: 'calendar' },
  { key: 'contact', icon: 'phone' },
  { key: 'cnic', icon: 'idCard' },
]

const FORM_TEXT = {
  title: 'Vitals',
  saveAll: 'Save All',
  clear: 'Clear',
  add: 'Add row',
  remove: 'Remove row',
  romTitle: 'Range of Motion (ROM)',
  ligamentTitle: 'Ligament Assessment',
}

/* Accordion sections (numbers kept as on the old site) */
const SECTIONS = [
  { key: 'vitals', label: '1. VITALS', icon: 'heart' },
  { key: 'symptoms', label: '2. SYMPTOMS / OBSERVATIONS / DIAGNOSIS', icon: 'clipboard' },
  { key: 'ligament', label: '6. LIGAMENT TEARS & ROM', icon: 'bone' },
  { key: 'treatment', label: '3. TREATMENT PLAN (MODALITIES / EXERCISES / GYM)', icon: 'run' },
]

const RESPONSES = ['positive', 'Negative']

const GRADES = ['Grade I: Mild sprain', 'Grade II: Moderate sprain', 'Grade III: Severe sprain (Complete)']
const GRADE_PLACEHOLDER = '- Select Grade -'

/* Joint / Ligament suggestions for the search box */
const LIGAMENTS = [
  'Knee - ACL (Anterior Cruciate)',
  'Knee - PCL (Posterior Cruciate)',
  'Knee - MCL (Medial Collateral)',
  'Knee - LCL (Lateral Collateral)',
  'Ankle - ATFL (Anterior Talofibular)',
  'Ankle - CFL (Calcaneofibular)',
  'Ankle - Deltoid',
  'Shoulder - Rotator Cuff',
  'Shoulder - Glenohumeral',
  'Elbow - UCL (Ulnar Collateral)',
  'Wrist - Scapholunate',
  'Spine - Lumbar Ligaments',
]

/* Editable row tables: columns of each table */
const TABLES = {
  vitals: [
    { key: 'bp', label: 'BP' },
    { key: 'pulse', label: 'PULSE' },
    { key: 'temp', label: 'TEMP' },
    { key: 'spo2', label: 'SpO2' },
    { key: 'notes', label: 'Notes', wide: true },
  ],
  symptoms: [
    { key: 'symptom', label: 'Symptoms', hint: 'Type symptom...', wide: true },
    { key: 'observation', label: 'Observations', hint: 'Type observation...', wide: true },
    { key: 'diagnosis', label: 'Diagnosis Test', hint: 'Type diagnosis...', wide: true },
    { key: 'response', label: 'Response', options: RESPONSES },
  ],
  ligaments: [
    { key: 'ligament', label: 'Joint / Ligament', hint: 'Search Ligament..', list: 'ligaments', wide: true },
    { key: 'grade', label: 'Grade / Status', options: GRADES, placeholder: GRADE_PLACEHOLDER },
  ],
  modalities: [
    { key: 'type', label: 'Type', wide: true },
    { key: 'dur', label: 'Dur.' },
  ],
  exercises: [
    { key: 'type', label: 'Type', wide: true },
    { key: 'dur', label: 'Dur.' },
  ],
  gym: [
    { key: 'type', label: 'Type', wide: true },
    { key: 'dur', label: 'Dur.' },
  ],
}

/* Treatment Plan blocks */
const TREATMENT = [
  { key: 'modalities', title: 'MODALITIES' },
  { key: 'exercises', title: 'EXERCISES' },
  { key: 'gym', title: 'GYM ACTIVITY' },
]

/* ---------- Range of Motion ---------- */
const ROM = {
  movement: 'Movement',
  scale: 'Intensity / Scale',
  placeholder: '---Select---',
}

const MOVEMENTS = [
  'Flexion',
  'Extension',
  'Abduction',
  'Adduction',
  'Medial Rotation',
  'Lateral Rotation',
  'Rotation (Right)',
  'Rotation (Left)',
  'Side Flexion (Right)',
  'Side Flexion (Left)',
  'Wrist (Ulnar Deviation)',
  'Wrist (Radial Deviation)',
  'Forearm (Pronation)',
  'Forearm (Supination)',
  'Ankle (Dorsiflexion)',
  'Ankle (Plantarflexion)',
  'Foot (Inversion)',
  'Foot (Eversion)',
]

const ROM_SCALES = ['No Movement', 'Restricted', 'Limited Range', 'Normal', 'Full Range', 'Min Range', 'Max Range', 'Complete Range with pain', 'Complete Range without pain']

/* ---------- Search OPD Patient popup ---------- */
const POPUP = {
  title: 'Search OPD Patient',
  from: 'From Date',
  to: 'To Date',
  search: 'Search Patient',
  columns: [
    { key: 'opdNo', label: 'O.P.D No' },
    { key: 'mrNo', label: 'M.R No' },
    { key: 'name', label: 'Patient Name' },
    { key: 'service', label: 'Service Name' },
    { key: 'ageSex', label: 'Age/Sex' },
    { key: 'contact', label: 'Contact' },
    { key: 'dateTime', label: 'Date & Time' },
    { key: 'action', label: 'Action' },
  ],
  empty: 'No records found.',
  select: 'Select',
  close: 'Close',
  footer: 'BBS HealthMatrix',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  noPatient: 'Please select a patient first.',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to save this physiotherapy record?',
  nameLabel: 'PATIENT NAME',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
  savedToast: 'Physiotherapy record saved',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample data (date = days from today) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const PATIENTS = [
  { id: 1, opdNo: 'O-26-10-3721', mrNo: '2026/000095', name: 'Mr. ZARAK KHAN', relation: 'S/O GUL KHAN', service: 'Physiotherapy Session', ageSex: '26 Y / Male', contact: '03413409279', cnic: '53404-5446448-4', date: daysAgo(0), time: '09:40' },
  { id: 2, opdNo: 'O-26-10-3724', mrNo: '2026/000101', name: 'Mrs. AYESHA BIBI', relation: 'W/O IMRAN KHAN', service: 'Physiotherapy Assessment', ageSex: '32 Y / Female', contact: '03117654321', cnic: '42201-7654321-2', date: daysAgo(0), time: '10:15' },
  { id: 3, opdNo: 'O-26-10-3690', mrNo: '2026/000088', name: 'Mr. ABDUL REHMAN', relation: 'S/O ABDUL KARIM', service: 'Physiotherapy Session', ageSex: '67 Y / Male', contact: '03453456789', cnic: '45502-3456789-7', date: daysAgo(3), time: '11:30' },
]

/* Records already saved (for the header counters) */
const SAVED = [
  { id: 1, date: daysAgo(0) },
  { id: 2, date: daysAgo(6) },
  { id: 3, date: daysAgo(40) },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  userPlus: ['M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M3 21a7 7 0 0 1 14 0', 'M19 8v6', 'M16 11h6'],
  calendar: ['M4 6h16v15H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z'],
  idCard: ['M3 5h18v14H3z', 'M8 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M5.5 16a3 3 0 0 1 5 0', 'M14 10h4', 'M14 14h4'],
  heart: ['M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z'],
  clipboard: ['M8 4h8v3H8z', 'M6 5H5v16h14V5h-1', 'M9 12h6', 'M9 16h6'],
  bone: ['M7 7a2.5 2.5 0 1 0-3 3l10 10a2.5 2.5 0 1 0 3-3 2.5 2.5 0 1 0 3-3L10 4a2.5 2.5 0 1 0-3 3z'],
  run: ['M13 4a2 2 0 1 0 0 .01', 'M7 21l3-6 3 2v5', 'M10 15l1-6 4 3h4', 'M6 11l3-3h3'],
  activity: ['M3 12h4l3-8 4 16 3-8h4'],
  chevDown: ['M6 9l6 6 6-6'],
  plus: ['M12 5v14', 'M5 12h14'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  check: ['M5 12l5 5L20 7'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
}

export {
  PAGE,
  COUNTERS,
  PATIENT_TEXT,
  PATIENT_INFO,
  FORM_TEXT,
  SECTIONS,
  LIGAMENTS,
  TABLES,
  TREATMENT,
  ROM,
  MOVEMENTS,
  ROM_SCALES,
  POPUP,
  DIALOG_TEXT,
  MONTHS,
  PATIENTS,
  SAVED,
  ICONS,
}
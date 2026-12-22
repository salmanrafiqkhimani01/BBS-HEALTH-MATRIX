const PAGE = {
  eyebrow: 'E.H.I.M.S · EMERGENCY · E.R VITALS',
  title: 'E.R Vitals',
  selectPatient: 'Select ER Patient',
}

const PATIENT_TEXT = {
  empty: '---',
  mrEmpty: 'MR-0000',
  erEmpty: 'ER-0000',
  openSearch: 'Search ER patient',
}

/* Info rows under the patient name: key = field of the ER patient, icon = ICONS key */
const PATIENT_INFO = [
  { key: 'gender', icon: 'user' },
  { key: 'dateTime', icon: 'calendar' },
  { key: 'phone', icon: 'phone' },
  { key: 'cnic', icon: 'idCard' },
  { key: 'complaint', icon: 'clipboard', label: 'Complaint:' },
  { key: 'address', icon: 'pin', label: 'Address:' },
]

const SECTIONS = {
  vitals: 'Triage & Vital Signs',
  primary: 'Primary Assessment',
  doctor: 'Doctor Clinical Assessment',
  disposition: 'Disposition & Plan',
  checklist: 'Completion Checklist',
  history: 'Previous Vitals',
}

const OXYGEN_SUPPORT = ['Room Air', 'Nasal Cannula', 'Face Mask', 'Non-Rebreather Mask', 'BiPAP', 'Ventilator']
const CONSCIOUS_LEVELS = ['Alert', 'Voice', 'Pain', 'Unresponsive']

/*
  Vital sign fields, row by row (4 per row).
  unit = input with a unit box on the right, bp = SYS / DIA, gcs = E V M + Total, pain = 0-10 slider
  No field is required (sir's rule). min / max = allowed range (the backend checks the same ranges).
  Temperature is always in Fahrenheit (sir's rule).
*/
const VITAL_ROWS = [
  [
    { name: 'temperature', label: 'Temperature', type: 'unit', unit: '°F', min: 85, max: 115, step: 0.1 },
    { name: 'pulse', label: 'Pulse', type: 'unit', unit: 'bpm', min: 0, max: 300, step: 1 },
    { name: 'respRate', label: 'Respiratory Rate', type: 'unit', unit: '/min', min: 0, max: 80, step: 1 },
    { name: 'bp', label: 'Blood Pressure', type: 'bp' },
  ],
  [
    { name: 'spo2', label: 'SpO₂', type: 'unit', unit: '%', min: 0, max: 100, step: 0.1 },
    { name: 'sugar', label: 'Random Blood Sugar', type: 'unit', unit: 'mg/dl', min: 10, max: 1000, step: 0.1 },
    { name: 'gcs', label: 'GCS (E / V / M)', type: 'gcs' },
    { name: 'pain', label: 'Pain Score', type: 'pain' },
  ],
  [
    { name: 'oxygenSupport', label: 'Oxygen Support', type: 'select', options: OXYGEN_SUPPORT },
    { name: 'oxygenFlow', label: 'Oxygen Flow', type: 'unit', unit: 'L/min', min: 0, max: 60, step: 0.1 },
    { name: 'consciousLevel', label: 'Conscious Level', type: 'select', options: CONSCIOUS_LEVELS },
    { name: 'takenBy', label: 'Taken By', type: 'text', placeholder: 'Your name (when empty)', maxLength: 120 },
  ],
]

/* Blood pressure limits (SYS must be higher than DIA) */
const BP_LIMITS = { sys: { min: 0, max: 300 }, dia: { min: 0, max: 200 } }

const BP_TEXT = { sys: 'SYS', dia: 'DIA', total: 'Total', painMax: '/10' }

/* GCS limits: Eye 1-4, Verbal 1-5, Motor 1-6 */
const GCS_FIELDS = [
  { name: 'gcsE', max: 4, label: 'Eye' },
  { name: 'gcsV', max: 5, label: 'Verbal' },
  { name: 'gcsM', max: 6, label: 'Motor' },
]

const STATUS_TEXT = {
  clinical: 'CLINICAL STATUS',
  triage: 'TRIAGE LEVEL',
  shock: 'SHOCK INDEX',
  disposition: 'DISPOSITION',
  awaiting: 'Awaiting Vitals',
  recorded: 'Vitals Recorded',
  notCalculated: 'Not Calculated',
  noShock: '--',
  pending: 'Assessment Pending',
}

/* Saved as the level number (1-5) */
const TRIAGE_LEVELS = [
  'Level 1 - Resuscitation',
  'Level 2 - Emergency',
  'Level 3 - Urgent',
  'Level 4 - Less Urgent',
  'Level 5 - Non Urgent',
]

/* Coloured quick buttons under the status cards; clicking one sets Triage Level */
const TRIAGE_BUTTONS = [
  { label: 'RESUSCITATION', level: 'Level 1 - Resuscitation', tone: 'resus' },
  { label: 'EMERGENCY', level: 'Level 2 - Emergency', tone: 'emergency' },
  { label: 'URGENT', level: 'Level 3 - Urgent', tone: 'urgent' },
  { label: 'NON-URGENT', level: 'Level 5 - Non Urgent', tone: 'nonUrgent' },
]

const PRIMARY = [
  { name: 'airway', letter: 'A', label: 'Airway', options: ['Patent', 'At Risk', 'Obstructed', 'Intubated'] },
  { name: 'breathing', letter: 'B', label: 'Breathing', options: ['Normal', 'Distressed', 'Laboured', 'Apnoeic'] },
  { name: 'circulation', letter: 'C', label: 'Circulation', options: ['Stable', 'Poor Perfusion', 'Shock', 'Cardiac Arrest'] },
  /* D shares the Conscious Level value: both are saved in the one AVPU column */
  { name: 'consciousLevel', letter: 'D', label: 'Consciousness', options: CONSCIOUS_LEVELS },
]

const DOCTOR_FIELDS = {
  doctor: { name: 'doctor', label: 'Consultant / ER Doctor', placeholder: 'Search ER doctor' },
  assessedAt: { name: 'assessedAt', label: 'Assessment Date / Time' },
  diagnosis: { name: 'diagnosis', label: 'Provisional Diagnosis', placeholder: 'Enter provisional diagnosis' },
  treatment: { name: 'treatment', label: 'Immediate Treatment', placeholder: 'Emergency treatment / medication / procedure' },
  notes: { name: 'notes', label: 'Clinical Notes', placeholder: 'Clinical examination and assessment notes' },
}

const CONDITIONS = ['Critical', 'Unstable', 'Stable']

/* The 4 disposition buttons. status = what shows in the DISPOSITION card. fields = the box that opens under the buttons */
const DISPOSITIONS = [
  {
    key: 'admit',
    label: 'Admit',
    icon: 'bed',
    status: 'Proceed to Admission',
    fields: [
      {
        name: 'admissionType',
        label: 'Admission Type',
        type: 'select',
        placeholder: 'Select Admission Type',
        options: ['IPD', 'ICU', 'HDU', 'CCU', 'Emergency OT'],
      },
      /* Wards come from the database (active wards of this location); the ward code is saved */
      { name: 'ward', label: 'Recommended Ward', type: 'combo', placeholder: 'Search ward', source: 'wards' },
      { name: 'bedPriority', label: 'Bed Priority', type: 'select', options: ['Emergency', 'Urgent', 'Routine'] },
      { name: 'admissionReason', label: 'Admission Reason', type: 'textarea' },
    ],
  },
  {
    key: 'observation',
    label: 'Observation',
    icon: 'clock',
    status: 'ER Observation',
    fields: [
      {
        name: 'observationArea',
        label: 'Observation Area',
        type: 'select',
        placeholder: 'Select',
        options: ['ER Observation Bay', 'Monitored Bed', 'Resuscitation Area', 'Isolation'],
      },
      {
        name: 'observationHours',
        label: 'Observation Hours',
        type: 'select',
        options: ['2 Hours', '4 Hours', '6 Hours', '12 Hours', '24 Hours'],
        half: true,
      },
      { name: 'reassessment', label: 'Reassessment', type: 'datetime-local', half: true },
    ],
  },
  {
    key: 'discharge',
    label: 'Discharge',
    icon: 'walk',
    status: 'Discharge',
    fields: [
      {
        name: 'dischargeCondition',
        label: 'Condition At Discharge',
        type: 'select',
        placeholder: 'Select',
        options: ['Stable', 'Improved', 'Symptom Free', 'Unchanged'],
      },
      { name: 'followUpDate', label: 'Follow-Up Date', type: 'date' },
      { name: 'dischargeInstructions', label: 'Discharge Instructions', type: 'textarea' },
    ],
  },
  {
    key: 'refer',
    label: 'Refer',
    icon: 'ambulance',
    status: 'Referral',
    fields: [
      { name: 'referralFacility', label: 'Referral Facility', type: 'text', maxLength: 150 },
      { name: 'acceptingDoctor', label: 'Accepting Doctor', type: 'text', maxLength: 120 },
      { name: 'transport', label: 'Transport', type: 'select', options: ['Ambulance', 'Advanced Ambulance', 'Private Vehicle'] },
      { name: 'referralReason', label: 'Referral Reason', type: 'textarea' },
    ],
  },
]

const DISPOSITION_TEXT = {
  condition: 'Condition',
  triage: 'Triage Level',
  select: 'Select',
  plan: 'Disposition Plan',
  planPlaceholder: 'Treatment / monitoring / transfer plan',
  search: 'Search...',
  noMatch: 'No results found',
}

const CHECKLIST = [
  { name: 'stabilized', label: 'Patient Stabilized' },
  { name: 'counselled', label: 'Relative Counselled' },
  { name: 'handover', label: 'Handover Completed' },
  { name: 'documents', label: 'Documents Complete' },
]

const HISTORY_COLUMNS = [
  '#',
  'TAKEN AT',
  'TEMPERATURE',
  'PULSE',
  'RESP.',
  'BP',
  'SPO₂',
  'PAIN',
  'GCS',
  'CONDITION',
  'TRIAGE',
  'DISPOSITION',
  'DOCTOR',
  'TAKEN BY',
]

const HISTORY_TEXT = {
  noPatient: 'Select an ER patient.',
  empty: 'No vitals recorded for this patient yet.',
}

const BAR_TEXT = {
  noPatient: 'Select ER patient to start assessment',
  ready: 'Assessment for',
  clear: 'Clear',
  save: 'Save / Update',
  saving: 'Saving...',
}

const EMPTY_FORM = {
  temperature: '',
  pulse: '',
  respRate: '',
  sys: '',
  dia: '',
  spo2: '',
  sugar: '',
  gcsE: '4',
  gcsV: '5',
  gcsM: '6',
  pain: '0',
  oxygenSupport: 'Room Air',
  oxygenFlow: '',
  consciousLevel: 'Alert',
  takenBy: '',
  airway: 'Patent',
  breathing: 'Normal',
  circulation: 'Stable',
  doctor: '',
  assessedAt: '',
  diagnosis: '',
  treatment: '',
  notes: '',
  condition: '',
  triage: '',
  disposition: '',
  admissionType: '',
  ward: '',
  bedPriority: 'Emergency',
  admissionReason: '',
  observationArea: '',
  observationHours: '2 Hours',
  reassessment: '',
  dischargeCondition: '',
  followUpDate: '',
  dischargeInstructions: '',
  referralFacility: '',
  acceptingDoctor: '',
  transport: 'Ambulance',
  referralReason: '',
  plan: '',
  stabilized: false,
  counselled: false,
  handover: false,
  documents: false,
}

const ER_MODAL = {
  title: 'Search E.M.R.No',
  fromDate: 'From Date:',
  toDate: 'To Date:',
  search: 'Search',
  columns: ['ACTION', 'DATE & TIME', 'E.R NO', 'M.R.NO', 'PATIENT NAME', 'RELATIVE NAME', 'AGE', 'PHONE', 'COMPLAIN', 'ADDRESS'],
  empty: 'No ER patient found.',
  loading: 'Loading...',
  select: 'Select patient',
  footer: 'BBS HealthMatrix',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  isRequired: 'is required.',
  noPatient: 'Please select an ER patient first.',
  nothing: 'Please enter at least one value before saving.',
  outOfRange: 'must be between',
  bpBoth: 'Please enter both blood pressure values (SYS and DIA).',
  bpOrder: 'Systolic BP must be higher than diastolic BP.',
  gcsAll: 'Please enter all three GCS values (E, V and M).',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to save these vitals?',
  nameLabel: 'PATIENT NAME',
  close: 'Close',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  vitals: '/api/er-vitals',
  lookups: '/api/er-vitals/lookups',
  patients: '/api/er-vitals/patients',
  previous: '/api/er-vitals/previous',
}

const MSG = {
  saved: 'Vitals saved successfully.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  userPlus: ['M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M3 21a7 7 0 0 1 14 0', 'M19 8v6', 'M16 11h6'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  calendar: ['M4 6h16v15H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  phone: ['M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z'],
  idCard: ['M3 5h18v14H3z', 'M8 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M5.5 16a3 3 0 0 1 5 0', 'M14 10h4', 'M14 14h4'],
  clipboard: ['M8 4h8v3H8z', 'M6 5H5v16h14V5h-1', 'M9 12h6', 'M9 16h6'],
  pin: ['M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z', 'M12 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  vitals: ['M3 12h4l3-7 4 14 3-7h4'],
  stethoscope: ['M6 3v6a4 4 0 0 0 8 0V3', 'M10 13v3a5 5 0 0 0 10 0v-2', 'M20 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  doctor: ['M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0', 'M12 15v4', 'M10 17h4'],
  exit: ['M14 4h5v16h-5', 'M10 8l-4 4 4 4', 'M6 12h10'],
  checklist: ['M4 6l1.5 1.5L8 5', 'M4 12l1.5 1.5L8 11', 'M4 18l1.5 1.5L8 17', 'M11 6h9', 'M11 12h9', 'M11 18h9'],
  history: ['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5', 'M12 8v4l3 2'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  walk: ['M13 4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z', 'M9 21l2-6 3 3v3', 'M7 12l3-4 4 1 2 3h3', 'M11 15l-1-4'],
  ambulance: ['M3 7h11v10H3z', 'M14 10h4l3 3v4h-7', 'M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M8.5 9v4', 'M6.5 11h4'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  eraser: ['M16 4l5 5-10 10H6l-3-3z', 'M9 11l5 5', 'M6 19h14'],
  check: ['M5 12l5 5L20 7'],
  okCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  alertCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16.5v.5'],
  chevDown: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
}

export {
  PAGE,
  PATIENT_TEXT,
  PATIENT_INFO,
  SECTIONS,
  VITAL_ROWS,
  BP_LIMITS,
  BP_TEXT,
  GCS_FIELDS,
  STATUS_TEXT,
  TRIAGE_LEVELS,
  TRIAGE_BUTTONS,
  PRIMARY,
  DOCTOR_FIELDS,
  CONDITIONS,
  DISPOSITIONS,
  DISPOSITION_TEXT,
  CHECKLIST,
  HISTORY_COLUMNS,
  HISTORY_TEXT,
  BAR_TEXT,
  EMPTY_FORM,
  ER_MODAL,
  DIALOG_TEXT,
  API,
  MSG,
  ICONS,
}
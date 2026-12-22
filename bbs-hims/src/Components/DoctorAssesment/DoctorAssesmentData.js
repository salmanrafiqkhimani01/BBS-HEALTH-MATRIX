const PAGE = {
  eyebrow: 'E.H.I.M.S · EMERGENCY · DOCTOR ASSESMENT',
  title: 'Emergency Doctor Assessment',
  sub: 'BBS Health Matrix · Emergency Clinical Documentation',
  find: 'Find ER Patient',
  new: 'New',
}

/* ---------- Patient / Emergency Encounter (all auto-generated from the popup) ---------- */
const ENCOUNTER = {
  title: 'Patient / Emergency Encounter',
  triage: 'Triage',
  placeholder: 'Auto-generated',
  fields: [
    { key: 'erNo', label: 'ER NO', mono: true },
    { key: 'mrNo', label: 'MR NO', mono: true },
    { key: 'name', label: 'PATIENT NAME', wide: true },
    { key: 'ageGender', label: 'AGE / GENDER' },
    { key: 'erDate', label: 'ER DATE', mono: true },
    { key: 'phoneCnic', label: 'PHONE / CNIC', mono: true },
  ],
}

/* ---------- Latest Triage / Nursing Vitals ---------- */
const VITALS = {
  title: 'Latest Triage / Nursing Vitals',
  taken: 'Taken:',
  by: 'by',
  tiles: [
    { key: 'temperature', label: 'TEMPERATURE', unit: '°C' },
    { key: 'pulse', label: 'PULSE', unit: 'bpm' },
    { key: 'bp', label: 'BLOOD PRESSURE', unit: 'mmHg' },
    { key: 'resp', label: 'RESP. RATE', unit: '/min' },
    { key: 'spo2', label: 'SPO₂', unit: '%' },
    { key: 'gcs', label: 'GCS', unit: '/ 15' },
    { key: 'pain', label: 'PAIN', unit: '/ 10' },
    { key: 'sugar', label: 'BLOOD SUGAR', unit: 'mg/dL' },
    { key: 'o2Flow', label: 'O₂ FLOW', unit: 'L/min' },
  ],
  info: [
    { key: 'abc', label: 'ABC Status' },
    { key: 'avpu', label: 'AVPU' },
    { key: 'weightHeight', label: 'Weight / Height' },
    { key: 'oxygen', label: 'Oxygen Support' },
    { key: 'initial', label: 'Initial Condition' },
  ],
}

/* ---------- Top dropdowns ---------- */
const ASSESSMENT_TYPES = ['Initial Assessment', 'Reassessment', 'Addendum']

const DOCTORS = ['.SELF', 'AAMIR MEMON', 'ABDUL AZIZ LAGHARI', 'ABDUL AZIZ QURESHI', 'ABDUL GHAFFAR', 'ABDUL HAFEEZ THEBO']

const CONDITIONS = ['Critical', 'Unstable', 'Serious', 'Stable', 'Improving', 'Deteriorating']

/* search: true = dropdown has a search box */
const TOP_FIELDS = [
  { name: 'assessmentType', label: 'Assessment Type', placeholder: 'Select Assessment Type', options: ASSESSMENT_TYPES },
  { name: 'doctor', label: 'Attending Doctor', placeholder: 'Select Doctor', options: DOCTORS, search: true, required: true },
  { name: 'condition', label: 'Current Clinical Condition', placeholder: 'Select Condition', options: CONDITIONS, search: true, required: true },
]

/*
  Tabs. Text-box tabs have "fields".
  tone: coral (required) / amber / navy / green  -> coloured left line on the box
  warn: label shows in coral (Allergy History)
  tall: taller box
*/
const TABS = [
  {
    key: 'history',
    label: 'History',
    icon: 'history',
    title: '1. Presenting Complaint & Clinical History',
    fields: [
      { name: 'chiefComplaint', label: 'Chief Complaint', placeholder: 'Presenting complaint / symptoms', required: true, tone: 'coral' },
      { name: 'presentIllness', label: 'History of Present Illness', placeholder: 'Onset, duration, severity, progression, associated symptoms' },
      { name: 'pastMedical', label: 'Past Medical History', placeholder: 'HTN, DM, cardiac disease, asthma, seizures etc.' },
      { name: 'pastSurgical', label: 'Past Surgical History', placeholder: '' },
      { name: 'medication', label: 'Current / Previous Medication', placeholder: '' },
      { name: 'allergy', label: 'Allergy History', placeholder: '', warn: true },
      { name: 'family', label: 'Family History', placeholder: '' },
      { name: 'social', label: 'Social History', placeholder: 'Smoking, substance use, occupation, relevant social factors' },
    ],
  },
  {
    key: 'examination',
    label: 'Examination',
    icon: 'stethoscope',
    title: '2. Doctor Physical Examination',
    fields: [
      { name: 'general', label: 'General Examination', placeholder: 'General appearance, hydration, pallor, cyanosis, edema etc.' },
      { name: 'cardio', label: 'Cardiovascular System', placeholder: 'Heart sounds, rhythm, pulses, perfusion etc.' },
      { name: 'respiratory', label: 'Respiratory System', placeholder: 'Air entry, breath sounds, wheeze, crepitations etc.' },
      { name: 'abdomen', label: 'Abdomen', placeholder: 'Tenderness, guarding, rigidity, bowel sounds etc.' },
      { name: 'cns', label: 'CNS / Neurological', placeholder: 'Conscious level, pupils, power, reflexes, focal deficit etc.' },
      { name: 'local', label: 'Local / Relevant Examination', placeholder: '' },
    ],
  },
  {
    key: 'diagnosis',
    label: 'Diagnosis',
    icon: 'diagnosis',
    title: '3. Clinical Impression / Diagnosis',
    fields: [
      { name: 'primaryDiagnosis', label: 'Primary / Provisional Diagnosis', placeholder: 'Primary diagnosis / provisional diagnosis', required: true, tone: 'coral', tall: true },
      { name: 'differential', label: 'Differential Diagnosis', placeholder: 'Differential diagnoses', tone: 'amber', tall: true },
    ],
  },
  {
    key: 'plan',
    label: 'Plan / Treatment',
    icon: 'list',
    title: '4. Emergency Management Plan',
    fields: [
      { name: 'investigations', label: 'Investigations', placeholder: 'CBC, electrolytes, ABG, ECG, X-ray, CT, ultrasound etc.', tone: 'navy', tall: true },
      { name: 'treatment', label: 'Treatment / Medication Plan', placeholder: 'Emergency medication, IV fluids, oxygen, monitoring etc.', tone: 'green', tall: true },
      { name: 'procedure', label: 'Procedure Plan', placeholder: 'Intubation, catheterization, suturing, chest tube etc.', tone: 'navy' },
      { name: 'consultation', label: 'Consultation Plan', placeholder: 'Medicine, Surgery, Cardiology, Neurosurgery etc.', tone: 'navy' },
    ],
  },
  { key: 'disposition', label: 'Disposition', icon: 'exit', title: '5. Emergency Disposition' },
  { key: 'previous', label: 'Previous Assessments', icon: 'book', title: 'Previous Doctor Assessments' },
]

/* ---------- Disposition buttons + the box that opens under each one ---------- */
const WARDS = ['Gynea and Obstetrics', 'ONCOLOGY']

const DISPOSITIONS = [
  { key: 'continueEr', label: 'Continue ER', icon: 'bed', tone: 'toneStone' },
  {
    key: 'observation',
    label: 'Observation',
    icon: 'eye',
    tone: 'toneNavy',
    panel: {
      title: 'ER Observation',
      fields: [
        { name: 'obsArea', label: 'Observation Area', type: 'text', placeholder: 'ER Observation / Short Stay' },
        { name: 'obsHours', label: 'Observation Hours', type: 'number', placeholder: '' },
        { name: 'reassessAt', label: 'Reassessment At', type: 'datetime-local' },
      ],
    },
  },
  {
    key: 'admit',
    label: 'Admit',
    icon: 'hospital',
    tone: 'toneNavy',
    panel: {
      title: 'Admission Recommendation',
      fields: [
        { name: 'admType', label: 'Admission Type', type: 'combo', placeholder: 'Select Admission Type', options: ['Emergency', 'ICU', 'HDU', 'Ward', 'CCU'] },
        { name: 'ward', label: 'Recommended Ward', type: 'combo', placeholder: 'Select Ward', options: WARDS },
        { name: 'bedPriority', label: 'Bed Priority', type: 'combo', placeholder: 'Select Bed Priority', options: ['Immediate', 'Urgent', 'Routine'] },
        { name: 'admReason', label: 'Admission Reason', type: 'textarea', placeholder: '', tone: 'navy' },
      ],
    },
  },
  {
    key: 'discharge',
    label: 'Discharge',
    icon: 'home',
    tone: 'toneGreen',
    panel: {
      title: 'Discharge Details',
      fields: [
        { name: 'dischargeCondition', label: 'Discharge Condition', type: 'combo', placeholder: 'Select Discharge Condition', options: ['Stable', 'Improved', 'Unchanged'] },
        { name: 'followUp', label: 'Follow-up Date', type: 'date' },
        { name: 'dischargeInstructions', label: 'Discharge Instructions', type: 'textarea', placeholder: 'Medication advice, red flags, follow-up instructions etc.', tone: 'green' },
      ],
    },
  },
  {
    key: 'refer',
    label: 'Refer / Transfer',
    icon: 'ambulance',
    tone: 'toneNavy',
    panel: {
      title: 'Referral / Transfer Details',
      fields: [
        { name: 'referFacility', label: 'Referral Facility', type: 'text', placeholder: '' },
        { name: 'acceptingDoctor', label: 'Accepting Doctor', type: 'text', placeholder: '' },
        { name: 'transportMode', label: 'Transport Mode', type: 'combo', placeholder: 'Select Transport Mode', options: ['Ambulance', 'ICU Ambulance', 'Private Vehicle', 'Other'] },
        { name: 'referReason', label: 'Referral Reason', type: 'textarea', placeholder: '', tone: 'navy' },
      ],
    },
  },
  { key: 'lama', label: 'LAMA', icon: 'walk', tone: 'toneCoral' },
  { key: 'death', label: 'Death', icon: 'cross', tone: 'toneDark' },
]

const DISPOSITION_TEXT = {
  overall: { name: 'overallPlan', label: 'Overall Disposition / Clinical Plan', placeholder: 'Final ER disposition plan and important instructions' },
  search: 'Search...',
  noMatch: 'No match found',
}

const CHECKLIST = [
  { name: 'stabilized', label: 'Patient Stabilized' },
  { name: 'counselled', label: 'Relative Counselled' },
  { name: 'handover', label: 'Handover Completed' },
  { name: 'documents', label: 'Documents Completed' },
]

/* ---------- Previous Assessments tab ---------- */
const PREVIOUS = {
  records: 'record(s)',
  columns: ['ID', 'DATE / TIME', 'TYPE', 'DIAGNOSIS', 'CONDITION', 'DISPOSITION', 'STATUS', 'SIGNED BY'],
  noPatient: 'Select ER patient',
  empty: 'No previous assessment found',
}

/* ---------- Bottom bar ---------- */
const BAR_TEXT = {
  title: 'New Doctor Assessment',
  text: 'Medical documentation is linked with selected ER encounter and latest recorded vitals.',
  clear: 'Clear',
  draft: 'Save Draft',
  finalize: 'Finalize Assessment',
}

const EMPTY_FORM = {
  assessmentType: 'Initial Assessment',
  doctor: '',
  condition: '',
  chiefComplaint: '',
  presentIllness: '',
  pastMedical: '',
  pastSurgical: '',
  medication: '',
  allergy: '',
  family: '',
  social: '',
  general: '',
  cardio: '',
  respiratory: '',
  abdomen: '',
  cns: '',
  local: '',
  primaryDiagnosis: '',
  differential: '',
  investigations: '',
  treatment: '',
  procedure: '',
  consultation: '',
  disposition: 'continueEr',
  obsArea: '',
  obsHours: '',
  reassessAt: '',
  admType: '',
  ward: '',
  bedPriority: '',
  admReason: '',
  dischargeCondition: '',
  followUp: '',
  dischargeInstructions: '',
  referFacility: '',
  acceptingDoctor: '',
  transportMode: '',
  referReason: '',
  overallPlan: '',
  stabilized: false,
  counselled: false,
  handover: false,
  documents: false,
}

/* ---------- Search E.M.R.No popup ---------- */
const ER_MODAL = {
  title: 'Search E.M.R.No',
  fromDate: 'From Date:',
  toDate: 'To Date:',
  search: 'Search',
  select: 'Select',
  columns: ['Action', 'Date & Time', 'E.R No', 'M.R.No', 'Patient Name', 'Relative Name', 'Age', 'Phone', 'Complain', 'Address'],
  empty: 'No ER patient found.',
  footer: 'BBS HealthMatrix',
}

/* ---------- Required / Are you sure popup ---------- */
const DIALOG_TEXT = {
  requiredTitle: 'Required',
  isRequired: 'is required.',
  noPatient: 'Please select ER patient first.',
  saveTitle: 'Are you sure?',
  draftMsg: 'Do you want to save this assessment as draft?',
  finalMsg: 'Do you want to finalize this assessment?',
  nameLabel: 'PATIENT',
  yes: 'Yes',
  no: 'No',
  ok: 'OK',
  close: 'Close',
  draft: 'Draft',
  final: 'Final',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample ER patients (date = days before today, so they show in the popup) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const ER_PATIENTS = [
  {
    id: 1,
    erNo: 'ER-0001',
    mrNo: 'MR-000001',
    name: 'Mr. Muhammad Ali',
    relative: 'S/O Ahmed Ali',
    age: '45 Years',
    gender: 'Male',
    phone: '03001234567',
    cnic: '42101-1234567-1',
    complaint: 'Chest pain',
    address: 'SUKKUR',
    date: daysAgo(0),
    time: '09:15',
    triage: 'Emergency',
    vitals: {
      temperature: '37.2',
      pulse: '104',
      bp: '150/95',
      resp: '22',
      spo2: '94',
      gcs: '15',
      pain: '7',
      sugar: '168',
      o2Flow: '4',
      abc: { a: 'Patent', b: 'Labored', c: 'Stable' },
      avpu: 'Alert',
      weightHeight: '82 kg / 172 cm',
      oxygen: 'Nasal Cannula',
      initial: 'Unstable',
      takenAt: '09:25',
      takenBy: 'Nurse Sadia',
    },
    previous: [
      {
        id: 'DA-0001',
        dateTime: `${daysAgo(0)} 09:40`,
        type: 'Initial Assessment',
        diagnosis: 'Acute Coronary Syndrome?',
        condition: 'Serious',
        disposition: 'Observation',
        status: 'Draft',
        signedBy: 'AAMIR MEMON',
      },
    ],
  },
  {
    id: 2,
    erNo: 'ER-0002',
    mrNo: 'MR-000002',
    name: 'Mrs. Ayesha Bibi',
    relative: 'W/O Imran Khan',
    age: '32 Years',
    gender: 'Female',
    phone: '03117654321',
    cnic: '42201-7654321-2',
    complaint: 'High fever',
    address: 'LARKHANA',
    date: daysAgo(0),
    time: '10:40',
    triage: 'Urgent',
    vitals: {
      temperature: '39.1',
      pulse: '112',
      bp: '110/70',
      resp: '20',
      spo2: '97',
      gcs: '15',
      pain: '4',
      sugar: '110',
      o2Flow: '',
      abc: { a: 'Patent', b: 'Normal', c: 'Stable' },
      avpu: 'Alert',
      weightHeight: '58 kg / 160 cm',
      oxygen: 'Room Air',
      initial: 'Stable',
      takenAt: '10:48',
      takenBy: 'Nurse Hina',
    },
    previous: [],
  },
  {
    id: 3,
    erNo: 'ER-0003',
    mrNo: 'MR-000003',
    name: 'Master Hamza Raza',
    relative: 'S/O Raza Hussain',
    age: '8 Years',
    gender: 'Male',
    phone: '03215550001',
    cnic: '',
    complaint: 'Diarrhea',
    address: 'KUMB',
    date: daysAgo(1),
    time: '18:05',
    triage: '',
    vitals: null,
    previous: [],
  },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  doctor: ['M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0', 'M12 15v4', 'M10 17h4'],
  userCard: ['M3 5h18v14H3z', 'M8 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M5.5 16a3 3 0 0 1 5 0', 'M14 10h4', 'M14 14h4'],
  heart: ['M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z', 'M5 12h3l2-3 3 5 2-2h4'],
  history: ['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5', 'M12 8v4l3 2'],
  stethoscope: ['M6 3v6a4 4 0 0 0 8 0V3', 'M10 13v3a5 5 0 0 0 10 0v-2', 'M20 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  diagnosis: ['M4 4h12v13H4z', 'M16 8h4v12H8v-3', 'M10 7.5v6', 'M7 10.5h6'],
  list: ['M4 6l1.5 1.5L8 5', 'M4 12l1.5 1.5L8 11', 'M4 18l1.5 1.5L8 17', 'M11 6h9', 'M11 12h9', 'M11 18h9'],
  exit: ['M14 4h5v16h-5', 'M10 8l-4 4 4 4', 'M6 12h10'],
  book: ['M5 3h14v18H5z', 'M9 3v18', 'M12 8h4', 'M12 12h4'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  hospital: ['M4 21V7h16v14', 'M9 21v-4h6v4', 'M12 9v4', 'M10 11h4', 'M2 21h20'],
  home: ['M3 11l9-7 9 7', 'M5 10v11h14V10', 'M12 13v5', 'M9.5 15.5h5'],
  ambulance: ['M3 7h11v10H3z', 'M14 10h4l3 3v4h-7', 'M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M8.5 9v4', 'M6.5 11h4'],
  walk: ['M13 4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z', 'M9 21l2-6 3 3v3', 'M7 12l3-4 4 1 2 3h3', 'M11 15l-1-4', 'M18 9l3 3-3 3'],
  cross: ['M12 3v18', 'M7 8h10'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  filePlus: ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M13 12v6', 'M10 15h6'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  eraser: ['M16 4l5 5-10 10H6l-3-3z', 'M9 11l5 5', 'M6 19h14'],
  sign: ['M4 20h16', 'M14 4l4 4-9 9H5v-4z'],
  check: ['M5 12l5 5L20 7'],
  chevDown: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
}

export {
  PAGE,
  ENCOUNTER,
  VITALS,
  TOP_FIELDS,
  TABS,
  DISPOSITIONS,
  DISPOSITION_TEXT,
  CHECKLIST,
  PREVIOUS,
  BAR_TEXT,
  EMPTY_FORM,
  ER_MODAL,
  DIALOG_TEXT,
  MONTHS,
  ER_PATIENTS,
  ICONS,
}
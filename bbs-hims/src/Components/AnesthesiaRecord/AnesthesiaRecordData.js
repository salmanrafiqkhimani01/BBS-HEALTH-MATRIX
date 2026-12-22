/* Anesthesia Record Form (Wards > O.T Services > Anesthesia Record) */
const PAGE = {
  eyebrow: 'WARDS · O.T SERVICES',
  title: 'Anesthesia Record',
}

/* Header counters: finalized anesthesia records (by save date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const FORM = {
  title: 'ANESTHESIA RECORD FORM',
  caseLabel: 'Case No:',
  caseNo: 'OT-9921',
  mr: 'MR Number',
  mrPh: 'Search MR',
  discard: 'DISCARD',
  print: 'PRINT RECORD',
  finalize: 'FINALIZE RECORD',
  saved: 'Anesthesia Record finalized and saved to Patient Medical History!',
  discarded: 'Form cleared',
  noPatient: 'Please enter a valid MR Number first.',
}

/* Form sections. span = width out of 10 columns; options = dropdown; readOnly = filled from the MR Number.
   mr: true = the section starts with the MR Number box */
const SECTIONS = [
  {
    title: 'PATIENT & PROCEDURE IDENTIFICATION',
    icon: 'user',
    mr: true,
    fields: [
      { key: 'patientName', label: 'Patient Name', span: 2, readOnly: true },
      { key: 'ageSex', label: 'Age/Sex', span: 1, readOnly: true },
      { key: 'surgery', label: 'Proposed Surgery', span: 2, ph: 'e.g. Appendectomy' },
      { key: 'surgeon', label: 'Surgeon Incharge', span: 2 },
      { key: 'anesthetist', label: 'Anesthetist', span: 2 },
    ],
  },
  {
    title: 'PRE-OP ASSESSMENT (ASA GRADE & VITALS)',
    icon: 'clipboard',
    fields: [
      { key: 'asa', label: 'ASA Grade', span: 1, options: ['I', 'II', 'III', 'IV', 'V', 'E'] },
      { key: 'weight', label: 'Weight (Kg)', span: 1 },
      { key: 'npo', label: 'NPO Status', span: 1, options: ['Yes', 'No'] },
      { key: 'mallampati', label: 'Mallampati', span: 1, options: ['Class 1', 'Class 2', 'Class 3', 'Class 4'] },
      { key: 'bp', label: 'BP (MmHg)', span: 1, ph: '120/80' },
      { key: 'pulse', label: 'Pulse (Bpm)', span: 1 },
      { key: 'spo2', label: 'SpO2 (%)', span: 1 },
      { key: 'allergies', label: 'Allergies', span: 3, ph: 'Medicine allergies' },
    ],
  },
  {
    title: 'INTRA-OPERATIVE MANAGEMENT',
    icon: 'syringe',
    fields: [
      { key: 'anesthesiaType', label: 'Type Of Anesthesia', span: 2, options: ['General (GA)', 'Spinal', 'Epidural', 'Local', 'Sedation'] },
      { key: 'induction', label: 'Induction Agents', span: 2, ph: 'Propofol, Sux, etc.' },
      { key: 'airway', label: 'Airway Device', span: 2, options: ['ETT', 'LMA', 'Face Mask'] },
      { key: 'ettSize', label: 'ETT Size', span: 1 },
      { key: 'position', label: 'Position', span: 1, options: ['Supine', 'Prone', 'Lateral'] },
      { key: 'ivFluids', label: 'IV Fluids (Ml)', span: 2 },
    ],
  },
  {
    title: 'TIMELINE & BLOOD LOSS',
    icon: 'clock',
    fields: [
      { key: 'anesthesiaStart', label: 'Anesthesia Start', span: 2, type: 'time' },
      { key: 'surgeryStart', label: 'Surgery Start', span: 2, type: 'time' },
      { key: 'surgeryEnd', label: 'Surgery End', span: 2, type: 'time' },
      { key: 'bloodLoss', label: 'Est. Blood Loss (Ml)', span: 2 },
      { key: 'urine', label: 'Urine Output (Ml)', span: 2 },
    ],
  },
  {
    title: 'RECOVERY & POST-OP PLAN',
    icon: 'bed',
    fields: [
      { key: 'complications', label: 'Post-Op Complications (If Any)', span: 5 },
      { key: 'painPlan', label: 'Plan For Pain Management', span: 5, ph: 'PCA, Blocks, IV Analgesics' },
    ],
  },
]

/* Printed record (PDF) */
const PRINT = {
  file: 'ANESTHESIA_RECORD',
  company: 'BUSINESS BRAIN SYSTEM',
  heading: 'ANESTHESIA RECORD',
  dash: '-',
}

/* Finalized records are kept in the browser */
const STORE = 'hims_anesthesia_records'

/* Patients found by MR Number */
const PATIENTS = [
  { mrNo: '2026/000106', name: 'Mr. HUSAIN', ageSex: '25 Y / Male' },
  { mrNo: '2026/000110', name: 'Mr. UZAIR KHAN', ageSex: '22 Y / Male' },
  { mrNo: '2026/000033', name: 'Mr. ABC', ageSex: '22 Y / Male' },
  { mrNo: '2026/000090', name: 'Mr. RAFEY', ageSex: '22 Y / Male' },
  { mrNo: '2026/000083', name: 'Mr. WASEEM', ageSex: '22 Y / Male' },
]

const ICONS = {
  file: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M12 11v6', 'M9 14h6'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  clipboard: ['M9 4h6v3H9z', 'M7 5H5v16h14V5h-2', 'M9 12h6', 'M9 16h4'],
  syringe: ['M18 2l4 4', 'M17 7l3-3', 'M19 9l-9 9-4 1 1-4 9-9z', 'M11 11l2 2', 'M2 22l4-4'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11h.01'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  print: ['M7 9V3h10v6', 'M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2', 'M7 14h10v7H7z'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  x: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
}

export { PAGE, COUNTERS, ECG, FORM, SECTIONS, PRINT, STORE, PATIENTS, ICONS }
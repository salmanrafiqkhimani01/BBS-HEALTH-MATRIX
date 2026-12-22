/* Surgical Notes / Operative Record (Wards > O.T Services > Surgical Notes) */
const PAGE = {
  eyebrow: 'WARDS · O.T SERVICES',
  title: 'Surgical Notes',
}

/* Header counters: saved operative records (by save date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const FORM = {
  title: 'SURGICAL NOTES / OPERATIVE RECORD',
  dateLabel: 'Date:',
  otLabel: 'OT Code:',
  otCode: 'OT-001',
  mr: 'PATIENT MR#',
  mrPh: 'Enter MR#',
  discard: 'DISCARD',
  print: 'PRINT NOTES',
  finalize: 'SAVE OPERATIVE RECORD',
  saved: 'Operative Record saved successfully!',
  discarded: 'Form cleared',
  noPatient: 'Please enter a valid Patient MR# first.',
}

/* Form sections. span = width out of 20 columns; options = dropdown; area = big text box;
   readOnly = filled from the MR#; mr: true = the section starts with the MR# box */
const SECTIONS = [
  {
    title: 'CASE IDENTIFICATION',
    icon: 'idCard',
    mr: true,
    fields: [
      { key: 'patientName', label: 'PATIENT NAME', span: 6, readOnly: true },
      { key: 'surgeon', label: 'SURGEON NAME', span: 6, ph: 'Lead Surgeon' },
      { key: 'assistant', label: 'ASSISTANT SURGEON', span: 4 },
    ],
  },
  {
    title: 'DIAGNOSIS & PROCEDURE DETAILS',
    icon: 'stethoscope',
    fields: [
      { key: 'preDiagnosis', label: 'PRE-OPERATIVE DIAGNOSIS', span: 10, ph: 'Initial Diagnosis' },
      { key: 'postDiagnosis', label: 'POST-OPERATIVE DIAGNOSIS', span: 10, ph: 'Confirmed Diagnosis post-surgery' },
      { key: 'procedure', label: 'PROCEDURE PERFORMED', span: 20, ph: 'Name of the operation' },
    ],
  },
  {
    title: 'OPERATIVE FINDINGS & TECHNIQUE',
    icon: 'file',
    fields: [
      { key: 'incision', label: 'INCISION TYPE', span: 4, ph: 'e.g. Midline' },
      { key: 'complexity', label: 'OPERATION COMPLEXITY', span: 4, options: ['Minor', 'Major', 'Complex', 'Supra-Major'] },
      { key: 'specimen', label: 'SPECIMEN SENT?', span: 4, options: ['No', 'Yes - Histopathology'] },
      { key: 'drain', label: 'DRAIN PLACED?', span: 4, ph: 'Location/Type' },
      { key: 'bloodLoss', label: 'BLOOD LOSS (ML)', span: 4 },
      { key: 'findings', label: 'SURGICAL FINDINGS', span: 10, area: true, ph: 'Describe what was found during surgery...' },
      { key: 'technique', label: 'SURGICAL TECHNIQUE / NOTES', span: 10, area: true, ph: 'Step by step operative notes...' },
    ],
  },
  {
    title: 'POST-OPERATIVE MANAGEMENT PLAN',
    icon: 'clipboard',
    fields: [
      { key: 'woundCare', label: 'WOUND CARE INSTRUCTIONS', span: 6 },
      { key: 'meds', label: 'ANTIBIOTICS / MEDS', span: 6 },
      { key: 'dressingDate', label: 'NEXT DRESSING DATE', span: 4, type: 'date' },
      { key: 'status', label: 'PATIENT STATUS', span: 4, options: ['Stable', 'Shifted to ICU', 'Critical'] },
    ],
  },
]

/* Printed notes (PDF) */
const PRINT = {
  file: 'SURGICAL_NOTES',
  company: 'BUSINESS BRAIN SYSTEM',
  heading: 'SURGICAL NOTES / OPERATIVE RECORD',
  dash: '-',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* Saved operative records are kept in the browser */
const STORE = 'hims_surgical_notes'

/* Patients found by MR# */
const PATIENTS = [
  { mrNo: '2026/000106', name: 'Mr. HUSAIN' },
  { mrNo: '2026/000110', name: 'Mr. UZAIR KHAN' },
  { mrNo: '2026/000033', name: 'Mr. ABC' },
  { mrNo: '2026/000090', name: 'Mr. RAFEY' },
  { mrNo: '2026/000083', name: 'Mr. WASEEM' },
]

const ICONS = {
  scissors: ['M6 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M6 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M8 9l12 8', 'M8 15l12-8'],
  idCard: ['M3 5h18v14H3z', 'M9 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M5.5 16a3.5 3.5 0 0 1 7 0', 'M15 9h3', 'M15 13h3'],
  stethoscope: ['M6 3v6a4 4 0 0 0 8 0V3', 'M10 13v3a4 4 0 0 0 8 0v-2', 'M18 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  file: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h6', 'M9 17h4'],
  clipboard: ['M9 4h6v3H9z', 'M7 5H5v16h14V5h-2', 'M9 12h6', 'M9 16h4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  print: ['M7 9V3h10v6', 'M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2', 'M7 14h10v7H7z'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  x: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
}

export { PAGE, COUNTERS, ECG, FORM, SECTIONS, PRINT, MONTHS, STORE, PATIENTS, ICONS }
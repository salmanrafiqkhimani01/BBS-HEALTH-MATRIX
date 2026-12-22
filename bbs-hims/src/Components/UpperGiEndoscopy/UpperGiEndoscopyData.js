/* Upper GI Endoscopy (L.M.S > Endoscopy) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · L.M.S · GASTROENTEROLOGY',
  title: 'Upper GI Endoscopy',
  crumbs: ['Home', 'Gastroenterology', 'Upper GI Endoscopy'],
  clear: 'Clear',
  history: 'History',
  saveDraft: 'Save Draft',
}

/* Header counters: endoscopy reports saved (by procedure date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* ---------- Selected patient card ---------- */
const PATIENT_CARD = {
  label: 'Selected Patient',
  none: 'No patient selected',
  mr: 'MR:',
  visit: 'Visit:',
  select: 'Select Patient',
}

/* Doctors (Consultant / Endoscopist / Assistant lists) */
const DOCTORS = ['FIDA HUSSAIN SHAIKH (PROF)', 'KIRAN HAFEEZ', 'SHAMS SOLANGI']

/* ---------- Form sections ----------
   type: date | select | text | textarea | check
   span = columns out of 12, empty = first blank option text, hint = placeholder */
const SECTIONS = [
  {
    key: 'header',
    title: 'Procedure Header',
    icon: 'calCheck',
    fields: [
      { key: 'date', label: 'Procedure Date', type: 'date', span: 3, required: true, today: true },
      { key: 'referring', label: 'Consultant / Referring Doctor', type: 'select', span: 4, empty: '-- Select Referring Doctor --', options: DOCTORS },
      {
        key: 'indication', label: 'Indication', type: 'select', span: 5, required: true, empty: '-- Select Indication --',
        options: ['Dyspepsia', 'Dysphagia', 'Odynophagia', 'Upper GI Bleeding', 'Anemia Evaluation', 'Persistent Vomiting', 'GERD / Reflux Symptoms', 'Surveillance', 'Foreign Body', 'Other'],
      },
    ],
  },
  {
    key: 'pre',
    title: 'Pre-Procedure Assessment',
    icon: 'clipboard',
    fields: [
      { key: 'history', label: 'Clinical History', type: 'textarea', span: 12, hint: 'Relevant symptoms, previous endoscopy, surgery, comorbidities...' },
      { key: 'fasting', label: 'Fasting Status', type: 'select', span: 3, empty: '-- Select --', options: ['Adequate', 'Inadequate', 'Emergency Procedure'] },
      { key: 'asa', label: 'ASA Class', type: 'select', span: 3, empty: '-- Select --', options: ['I', 'II', 'III', 'IV', 'V'] },
      { key: 'allergies', label: 'Allergies', type: 'text', span: 3, hint: 'NKDA or specify' },
      { key: 'anticoagulant', label: 'Anticoagulant / Antiplatelet', type: 'select', span: 3, empty: '-- Select --', options: ['No', 'Yes - Continued', 'Yes - Withheld', 'Not Known'] },
      { key: 'consent', label: 'Informed Consent Documented', type: 'check', span: 3 },
      { key: 'identity', label: 'Patient Identity Confirmed', type: 'check', span: 3 },
      { key: 'timeOut', label: 'Procedure Time-Out Completed', type: 'check', span: 3 },
      { key: 'risk', label: 'Relevant Risk Factors Reviewed', type: 'check', span: 3 },
    ],
  },
  {
    key: 'sedation',
    title: 'Sedation & Procedure Details',
    icon: 'syringe',
    fields: [
      { key: 'procType', label: 'Procedure Type', type: 'select', span: 3, required: true, options: ['Diagnostic Upper GI Endoscopy', 'Therapeutic Upper GI Endoscopy', 'Emergency Upper GI Endoscopy'] },
      { key: 'sedationType', label: 'Sedation Type', type: 'select', span: 3, empty: '-- Select --', options: ['None', 'Topical Pharyngeal Anesthesia', 'Conscious Sedation', 'Deep Sedation', 'General Anesthesia'] },
      { key: 'scope', label: 'Scope Model / ID', type: 'text', span: 3, hint: 'Scope serial/model' },
      { key: 'duration', label: 'Procedure Duration', type: 'text', span: 3, hint: 'e.g. 12 min' },
      { key: 'sedationMeds', label: 'Sedation Medicines', type: 'text', span: 4, hint: 'Drug and dose' },
      { key: 'monitoring', label: 'Monitoring', type: 'text', span: 4, hint: 'SpO₂, NIBP, ECG etc.' },
      {
        key: 'extent', label: 'Extent Of Examination', type: 'select', span: 4, empty: '-- Select --',
        options: ['Second part of duodenum reached', 'Duodenal bulb reached', 'Pylorus reached', 'Stomach only', 'Esophagus only', 'Incomplete examination'],
      },
    ],
  },
]

/* ---------- Endoscopic findings (4 small cards, tone = colour dot) ---------- */
const FINDINGS = {
  title: 'Endoscopic Findings',
  icon: 'eye',
  tag: 'Structured Upper GI Examination',
  cards: [
    {
      title: 'Esophagus',
      tone: 'coral',
      fields: [
        { key: 'esoOverall', label: 'Overall Finding', type: 'select', span: 6, options: ['Normal', 'Abnormal'] },
        { key: 'gej', label: 'GE Junction', type: 'text', span: 6, hint: 'Level / appearance' },
        { key: 'esoFindings', label: 'Esophageal Findings', type: 'textarea', span: 12, hint: "Mucosa, esophagitis, varices, stricture, ring, mass, Barrett's changes, other..." },
      ],
    },
    {
      title: 'Stomach',
      tone: 'violet',
      fields: [
        { key: 'stoOverall', label: 'Overall Finding', type: 'select', span: 6, options: ['Normal', 'Abnormal'] },
        { key: 'retroflexion', label: 'Retroflexion', type: 'select', span: 6, options: ['Performed', 'Not Performed', 'Not Possible'] },
        { key: 'stoFindings', label: 'Gastric Findings', type: 'textarea', span: 12, hint: 'Cardia, fundus, body, incisura, antrum, pylorus, gastritis, ulcer, polyp, mass, bleeding lesion...' },
      ],
    },
    {
      title: 'Duodenum',
      tone: 'green',
      fields: [
        { key: 'bulb', label: 'Bulb', type: 'select', span: 6, options: ['Normal', 'Abnormal', 'Not Examined'] },
        { key: 'd2', label: 'D2', type: 'select', span: 6, options: ['Normal', 'Abnormal', 'Not Reached'] },
        { key: 'duoFindings', label: 'Duodenal Findings', type: 'textarea', span: 12, hint: 'Duodenitis, ulcer, narrowing, mass, ampullary appearance, other...' },
      ],
    },
    {
      title: 'Additional Findings / Lesion Description',
      tone: 'amber',
      fields: [
        { key: 'lesionSite', label: 'Lesion Site', type: 'text', span: 6, hint: 'Exact site' },
        { key: 'lesionSize', label: 'Lesion Size', type: 'text', span: 6, hint: 'mm / cm' },
        { key: 'lesionDesc', label: 'Description', type: 'textarea', span: 12, hint: 'Morphology, bleeding stigmata, ulcer characteristics, suspected pathology, classification if applicable...' },
      ],
    },
  ],
}

/* ---------- Biopsy, specimens & therapy ---------- */
const BIOPSY = {
  title: 'Biopsy, Specimens & Therapeutic Interventions',
  icon: 'pen',
  fields: [
    { key: 'biopsy', label: 'Biopsy Taken', type: 'select', span: 3, options: ['No', 'Yes'] },
    { key: 'hPylori', label: 'H. Pylori Sample', type: 'select', span: 3, options: ['No', 'Yes'] },
    { key: 'clo', label: 'CLO / Rapid Urease Test', type: 'select', span: 3, options: ['Not Done', 'Sent', 'Positive', 'Negative'] },
    { key: 'therapy', label: 'Therapy Performed', type: 'select', span: 3, options: ['No', 'Yes'] },
  ],
  columns: ['#', 'Specimen Site', 'Specimen Type', 'Container / Label', 'Remarks', 'Action'],
  specimenKeys: ['site', 'type', 'container', 'remarks'],
  add: 'Add Specimen',
  removeLabel: 'Remove specimen',
  after: [
    { key: 'therapyDetails', label: 'Therapeutic Intervention Details', type: 'textarea', span: 6, hint: 'Injection therapy, clips, APC, banding, dilation, stent, foreign body removal, other...' },
    { key: 'hemostasis', label: 'Hemostasis Result / Technical Outcome', type: 'textarea', span: 6, hint: 'Successful, partial, failed, no active bleeding after treatment, etc.' },
  ],
}

const EMPTY_SPECIMEN = { site: '', type: '', container: '', remarks: '' }

/* ---------- Adverse events + impression ---------- */
const SECTIONS_2 = [
  {
    key: 'adverse',
    title: 'Adverse Events & Recovery',
    icon: 'warning',
    fields: [
      { key: 'complication', label: 'Immediate Complication', type: 'select', span: 3, options: ['None', 'Bleeding', 'Perforation', 'Hypoxia', 'Hypotension', 'Aspiration', 'Other'] },
      { key: 'recovery', label: 'Recovery Status', type: 'select', span: 3, options: ['Stable', 'Observation Required', 'Transferred to Ward', 'Transferred to ICU', 'Emergency Intervention Required'] },
      { key: 'recoveryNotes', label: 'Complication / Recovery Notes', type: 'textarea', span: 6, hint: '' },
    ],
  },
  {
    key: 'impression',
    title: 'Impression, Diagnosis & Recommendations',
    icon: 'filePlus',
    fields: [
      { key: 'impression', label: 'Impression / Conclusion', type: 'textarea', span: 12, required: true, hint: 'Concise endoscopic conclusion...' },
      { key: 'diagnosis', label: 'Endoscopic Diagnosis', type: 'textarea', span: 6, hint: 'Final endoscopic diagnosis...' },
      { key: 'plan', label: 'Recommendations / Plan', type: 'textarea', span: 6, hint: 'Medication, pathology follow-up, repeat scope, referral, admission, dietary instructions...' },
      { key: 'followUp', label: 'Follow-Up Interval', type: 'text', span: 4, hint: 'e.g. 6 weeks / after histology' },
      {
        key: 'disposition', label: 'Disposition', type: 'select', span: 4, empty: '-- Select --',
        options: ['Discharge Home', 'Return to Ward', 'Admit for Observation', 'ICU / High Dependency Unit', 'Emergency Surgery Review'],
      },
      { key: 'reportStatus', label: 'Report Status', type: 'select', span: 4, options: ['Draft', 'Reviewed', 'Final'] },
    ],
  },
]

/* ---------- Images ---------- */
const IMAGES = {
  title: 'Endoscopy Images',
  icon: 'image',
  slot: 'Upload Image {n}',
  hint: 'Click To Select Image',
  change: 'Click To Change Image',
  remove: 'Remove',
  count: 3,
}

/* ---------- Team & finalization ---------- */
const TEAM = {
  title: 'Procedure Team & Finalization',
  icon: 'doctor',
  fields: [
    { key: 'endoscopist', label: 'Endoscopist', type: 'select', span: 4, required: true, empty: '-- Select Endoscopist --', options: DOCTORS },
    { key: 'assistant', label: 'Assistant Doctor', type: 'select', span: 4, empty: '-- Select Assistant --', options: DOCTORS },
    { key: 'nurse', label: 'Endoscopy Nurse', type: 'text', span: 4, hint: 'Enter Nurse ID / Name' },
  ],
  signTitle: 'DOCTOR SIGNATURE',
  noSign: 'No signature available',
  finalTitle: 'FINAL REPORT CONTROL',
  lock: 'Final Done / Lock Report',
  lockNote: 'Use only after the report has been reviewed and approved by the responsible endoscopist.',
  reset: 'Reset',
  preview: 'Preview Report',
  save: 'Save Report',
}

/* ---------- Left menu ---------- */
const NAV = {
  title: 'Report Sections',
  locked: 'REPORT LOCKED',
}

/* ---------- Select Patient popup ---------- */
const PICKER = {
  title: 'Select Patient',
  type: 'Patient Type',
  types: ['OPD', 'IPD', 'ER'],
  search: 'Search / Visit No',
  hint: 'MR / OPD / Patient Search',
  from: 'From Date',
  to: 'To Date',
  button: 'Search Patient',
  columns: ['MR No', 'Visit No', 'Patient Name', 'Age', 'Gender', 'Action'],
  select: 'Select',
  empty: 'No patient found.',
}

/* Patient visits (same as the old site) */
const VISITS = [
  { mr: '2026/000118', visit: 'O-26-11-0030', name: 'Mr. FGFDSGFDSGFDS', age: '67 YEARS', gender: 'Male', type: 'OPD', date: '2026-11-06' },
  { mr: '2026/000124', visit: 'O-26-11-0029', name: 'Mr. ZAIN', age: '34 YEARS', gender: 'Male', type: 'OPD', date: '2026-11-05' },
  { mr: '2026/000122', visit: 'O-26-11-0028', name: 'Mr. QWERT', age: '99 YEARS', gender: 'Male', type: 'OPD', date: '2026-11-05' },
  { mr: '2026/000122', visit: 'O-26-11-0027', name: 'Mr. QWERT', age: '99 YEARS', gender: 'Male', type: 'OPD', date: '2026-11-05' },
  { mr: '2026/000122', visit: 'O-26-11-0026', name: 'Mr. QWERT', age: '99 YEARS', gender: 'Male', type: 'OPD', date: '2026-11-05' },
  { mr: '2026/000124', visit: 'O-26-11-0023', name: 'Mr. ZAIN', age: '34 YEARS', gender: 'Male', type: 'OPD', date: '2026-11-05' },
  { mr: '2026/000118', visit: 'O-26-11-0020', name: 'Mr. FGFDSGFDSGFDS', age: '67 YEARS', gender: 'Male', type: 'OPD', date: '2026-11-05' },
  { mr: '2026/000118', visit: 'O-26-11-0019', name: 'Mr. FGFDSGFDSGFDS', age: '67 YEARS', gender: 'Male', type: 'OPD', date: '2026-11-04' },
  { mr: '2026/000119', visit: 'O-26-11-0004', name: 'Mr. WASIM', age: '35 YEARS', gender: 'Male', type: 'OPD', date: '2026-11-03' },
  { mr: '2026/000110', visit: 'I-26-11-0002', name: 'Mr. UZAIR KHAN', age: '28 YEARS', gender: 'Male', type: 'IPD', date: '2026-11-02' },
]

/* ---------- History popup ---------- */
const HISTORY = {
  title: 'Endoscopy History',
  columns: ['Procedure Date', 'MR No', 'Visit No', 'Patient Name', 'Procedure Type', 'Endoscopist', 'Status', 'Action'],
  load: 'Load',
  empty: 'No saved endoscopy report found.',
  close: 'Close',
}

/* ---------- Report preview ---------- */
const PREVIEW = {
  title: 'Upper GI Endoscopy Report',
  eyebrow: 'BBS HEALTH MATRIX · GASTROENTEROLOGY',
  patient: [
    { key: 'name', label: 'PATIENT NAME' },
    { key: 'mr', label: 'MR NO' },
    { key: 'visit', label: 'VISIT NO' },
    { key: 'ageSex', label: 'AGE / GENDER' },
  ],
  specimens: 'Specimens',
  images: 'Images',
  signs: ['Endoscopist', 'Assistant Doctor', 'Endoscopy Nurse'],
  print: 'Print Report',
  close: 'Close',
}

const ALERT = { ok: 'OK' }

const MSG = {
  patient: { title: 'Required', text: 'Please select patient.' },
  required: { title: 'Required', text: '{label} is required.' },
  saveFirst: { title: 'Save Required', text: 'Please save the report before printing.' },
  locked: { title: 'Report Locked', text: 'This report is locked. Turn off Final Done / Lock Report to edit it.' },
  saved: 'Endoscopy report saved',
  draft: 'Draft saved',
  loaded: 'Report loaded',
  cleared: 'Form cleared',
}

/* Reports are kept in the browser */
const STORE = 'hims_lims_upper_gi_endoscopy'

const ICONS = {
  scope: ['M6 21h12', 'M9 17h6', 'M12 17a5 5 0 0 0 5-5', 'M10 3l3 1-3 8-3-1z', 'M9 11l-1 3'],
  undo: ['M9 14l-5-5 5-5', 'M4 9h11a5 5 0 0 1 0 10h-3'],
  history: ['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5', 'M12 7v5l3 3'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  card: ['M3 6h18v12H3z', 'M7 10h4', 'M7 14h8'],
  visit: ['M6 3h9l4 4v14H6z', 'M9 12h6', 'M9 16h4'],
  gender: ['M10 14a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M10 14v7', 'M7 18h6', 'M13 7l5-5', 'M14 2h4v4'],
  cake: ['M4 21h16', 'M5 21v-8h14v8', 'M5 16c2 1 3 1 4.5 0s3-1 4.5 0 3 1 5 0', 'M12 9v4', 'M12 5v1'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  calCheck: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v5', 'M16 3v5', 'M9 15l2 2 4-4'],
  clipboard: ['M7 4h10v17H7z', 'M9 2h6v4H9z', 'M10 11h4', 'M10 15h4'],
  syringe: ['M18 2l4 4', 'M16 4l4 4', 'M17 7L7 17l-3 1 1-3L15 5z', 'M10 9l2 2', 'M8 11l2 2', 'M4 20l2-2'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  pen: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  warning: ['M12 3l10 18H2z', 'M12 10v5', 'M12 18h.01'],
  filePlus: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M12 11v6', 'M9 14h6'],
  image: ['M3 5h18v14H3z', 'M3 16l5-5 4 4 3-3 6 6', 'M15 9h.01'],
  upload: ['M7 18a5 5 0 0 1-.5-10A6 6 0 0 1 18 9a4 4 0 0 1 0 9z', 'M12 16v-6', 'M9 12l3-3 3 3'],
  doctor: ['M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21a8 8 0 0 1 16 0', 'M12 15v4', 'M10 17h4'],
  sign: ['M3 17c3-6 5-6 6 0s3 2 5-2 3 0 4 2', 'M3 21h18'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  plus: ['M12 5v14', 'M5 12h14'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13', 'M10 11v6', 'M14 11v6'],
  check: ['M5 12l5 5 9-10'],
  preview: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  printer: ['M7 9V3h10v6', 'M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2', 'M7 14h10v7H7z'],
  users: ['M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M2 21v-1a7 7 0 0 1 14 0v1', 'M16 3a4 4 0 0 1 0 8', 'M22 21v-1a7 7 0 0 0-4-6'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
}

export {
  PAGE, COUNTERS, ECG, PATIENT_CARD, SECTIONS, FINDINGS, BIOPSY, EMPTY_SPECIMEN, SECTIONS_2, IMAGES, TEAM,
  NAV, PICKER, VISITS, HISTORY, PREVIEW, ALERT, MSG, STORE, ICONS,
}
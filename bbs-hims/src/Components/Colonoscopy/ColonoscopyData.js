/* Colonoscopy (L.M.S > Colonoscopy) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · L.M.S · GASTROENTEROLOGY',
  title: 'Colonoscopy',
  crumbs: ['Home', 'Gastroenterology', 'Colonoscopy'],
  clear: 'Clear',
  saveDraft: 'Save Draft',
}

/* Header counters: colonoscopy reports saved (by procedure date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* ---------- Dark strip: selected patient + live quality tiles ---------- */
const PATIENT_CARD = {
  label: 'Selected Patient',
  none: 'No patient selected',
  mr: 'MR:',
  visit: 'Visit:',
  select: 'Select Patient',
}

const STRIP = {
  bbps: 'BBPS Total',
  cecal: 'Cecal Intubation',
  cecalOk: 'Achieved',
  noExtent: 'Extent not set',
  withdrawal: 'Withdrawal',
  target: 'Target ≥ {n} min',
  targetMin: 6,
  polyps: 'Polyps Logged',
  retrieved: '{n} retrieved',
}

/* Doctors and nurses (Referring / Colonoscopist / Assistant / Nurse lists) */
const DOCTORS = ['FIDA HUSSAIN SHAIKH (PROF)', 'KIRAN HAFEEZ', 'SHAMS SOLANGI']
const NURSES = ['NURSE AMNA', 'NURSE SADIA', 'NURSE RIZWANA']

const NORMAL = ['Normal', 'Abnormal']
const NO_YES = ['No', 'Yes']

/* ---------- Form sections ----------
   type: date | select | text | textarea | check
   span = columns out of 12, empty = first blank option text, hint = placeholder */
const SECTIONS = [
  {
    key: 'header',
    title: 'Procedure Header',
    icon: 'calCheck',
    fields: [
      { key: 'date', label: 'Procedure Date', type: 'date', span: 3, required: true },
      { key: 'referring', label: 'Consultant / Referring Doctor', type: 'select', span: 4, empty: '-- Select Referring Doctor --', options: DOCTORS },
      {
        key: 'indication', label: 'Indication', type: 'select', span: 5, required: true, empty: '-- Select Indication --',
        options: [
          'Rectal Bleeding', 'Iron Deficiency Anemia', 'Change in Bowel Habit', 'Chronic Diarrhea', 'Chronic Constipation', 'Abdominal Pain',
          'Positive FIT / FOBT', 'Polyp Surveillance', 'Post Cancer Surveillance', 'IBD Assessment / Surveillance', 'Screening Colonoscopy', 'Therapeutic Procedure',
        ],
      },
    ],
  },
  {
    key: 'pre',
    title: 'Pre-Procedure Assessment',
    icon: 'clipboard',
    fields: [
      { key: 'history', label: 'Clinical History', type: 'textarea', span: 12, hint: 'Symptoms, previous colonoscopy, surgery, family history, comorbidities...' },
      { key: 'bowelPrep', label: 'Bowel Preparation', type: 'select', span: 3, empty: '-- Select --', options: ['Excellent', 'Good', 'Fair', 'Poor', 'Inadequate'] },
      { key: 'asa', label: 'ASA Class', type: 'select', span: 3, empty: '-- Select --', options: ['I', 'II', 'III', 'IV', 'V'] },
      { key: 'allergies', label: 'Allergies', type: 'text', span: 3, hint: 'NKDA or specify' },
      { key: 'anticoagulant', label: 'Anticoagulant / Antiplatelet', type: 'select', span: 3, empty: '-- Select --', options: ['No', 'Yes - Continued', 'Yes - Withheld', 'Not Known'] },
      { key: 'consent', label: 'Informed Consent Documented', type: 'check', span: 3 },
      { key: 'identity', label: 'Patient Identity Confirmed', type: 'check', span: 3 },
      { key: 'timeOut', label: 'Procedure Time-Out Completed', type: 'check', span: 3 },
      { key: 'risk', label: 'Bleeding / Perforation Risk Reviewed', type: 'check', span: 3 },
    ],
  },
  {
    key: 'sedation',
    title: 'Sedation & Procedure Details',
    icon: 'syringe',
    fields: [
      { key: 'procType', label: 'Procedure Type', type: 'select', span: 3, required: true, options: ['Diagnostic Colonoscopy', 'Therapeutic Colonoscopy', 'Screening Colonoscopy', 'Emergency Colonoscopy'] },
      { key: 'sedationType', label: 'Sedation Type', type: 'select', span: 3, empty: '-- Select --', options: ['None', 'Conscious Sedation', 'Deep Sedation', 'General Anesthesia'] },
      { key: 'scope', label: 'Scope Model / ID', type: 'text', span: 3, hint: 'Scope serial/model' },
      { key: 'duration', label: 'Procedure Duration', type: 'text', span: 3, hint: 'e.g. 25 min' },
      { key: 'sedationMeds', label: 'Sedation Medicines', type: 'text', span: 4, hint: 'Drug and dose' },
      { key: 'monitoring', label: 'Monitoring', type: 'text', span: 4, hint: 'SpO₂, NIBP, ECG etc.' },
      {
        key: 'extent', label: 'Extent Of Examination', type: 'select', span: 4, empty: '-- Select --',
        options: ['Terminal Ileum Reached', 'Cecum Reached', 'Ascending Colon Reached', 'Transverse Colon Reached', 'Descending Colon Reached', 'Sigmoid Colon Reached', 'Incomplete Examination'],
      },
      { key: 'cecal', label: 'Cecal Intubation', type: 'select', span: 3, empty: '-- Select --', options: ['Achieved', 'Not Achieved'] },
      { key: 'ileum', label: 'Terminal Ileum Intubated', type: 'select', span: 3, options: NO_YES },
      { key: 'insertion', label: 'Insertion Time', type: 'text', span: 3, hint: 'e.g. 8 min' },
      { key: 'withdrawal', label: 'Withdrawal Time', type: 'text', span: 3, hint: 'e.g. 10 min' },
    ],
  },
]

/* ---------- Boston Bowel Preparation Score (each part 0-3, total out of 9)
   tone = colour line on top of each score card; adequate = every part is minEach or more */
const BOSTON = {
  title: 'Boston Bowel Preparation Score',
  icon: 'brush',
  tag: 'Right + Transverse + Left',
  total: 'Total Score',
  max: 9,
  minEach: 2,
  adequate: 'Adequate prep',
  inadequate: 'Inadequate prep',
  notScored: 'Not scored yet',
  fields: [
    { key: 'bbpsRight', label: 'Right Colon', type: 'select', span: 3, empty: '-- Score --', options: ['0', '1', '2', '3'], tone: 'violet' },
    { key: 'bbpsTransverse', label: 'Transverse Colon', type: 'select', span: 3, empty: '-- Score --', options: ['0', '1', '2', '3'], tone: 'amber' },
    { key: 'bbpsLeft', label: 'Left Colon', type: 'select', span: 3, empty: '-- Score --', options: ['0', '1', '2', '3'], tone: 'green' },
  ],
}

/* ---------- Colonoscopic findings (4 segment cards, tone = colour on the map) ---------- */
const FINDINGS = {
  title: 'Colonoscopic Findings',
  icon: 'eye',
  tag: 'Segment-wise Examination',
  cards: [
    {
      title: 'Rectum & Anal Canal',
      tone: 'coral',
      fields: [
        { key: 'rectumOverall', label: 'Overall Finding', type: 'select', span: 6, options: NORMAL },
        { key: 'retroflexion', label: 'Retroflexion', type: 'select', span: 6, options: ['Performed', 'Not Performed', 'Not Possible'] },
        { key: 'rectumFindings', label: 'Findings', type: 'textarea', span: 12, hint: 'Hemorrhoids, proctitis, polyp, mass, ulcer, bleeding lesion...' },
      ],
    },
    {
      title: 'Sigmoid & Descending Colon',
      tone: 'green',
      fields: [
        { key: 'sigmoid', label: 'Sigmoid', type: 'select', span: 6, options: NORMAL },
        { key: 'descending', label: 'Descending Colon', type: 'select', span: 6, options: NORMAL },
        { key: 'sigmoidFindings', label: 'Findings', type: 'textarea', span: 12, hint: 'Diverticulosis, colitis, polyp, stricture, mass, ulceration...' },
      ],
    },
    {
      title: 'Transverse & Ascending Colon',
      tone: 'amber',
      fields: [
        { key: 'transverse', label: 'Transverse Colon', type: 'select', span: 6, options: NORMAL },
        { key: 'ascending', label: 'Ascending Colon', type: 'select', span: 6, options: NORMAL },
        { key: 'transverseFindings', label: 'Findings', type: 'textarea', span: 12, hint: 'Polyps, colitis, angiodysplasia, mass, ulceration, bleeding lesion...' },
      ],
    },
    {
      title: 'Cecum & Terminal Ileum',
      tone: 'violet',
      fields: [
        { key: 'cecum', label: 'Cecum', type: 'select', span: 6, options: NORMAL },
        { key: 'terminalIleum', label: 'Terminal Ileum', type: 'select', span: 6, options: NORMAL },
        { key: 'cecumFindings', label: 'Findings', type: 'textarea', span: 12, hint: 'Appendiceal orifice, ileocecal valve, ileitis, ulceration, polyp, mass...' },
      ],
    },
  ],
}

/* ---------- Colon map ----------
   segments: same order as FINDINGS.cards (paths drawn in a 420 x 250 box, thin = small hook, x / y = label spot)
   spots: words in the polyp Site that place a dot on the map (dx / dy = gap for the next dot) */
const MAP = {
  title: 'Colon Map · Findings & Prep',
  hint: 'Click a segment to open its findings · dot = polyp site',
  abnormal: 'Abnormal',
  abnormalValue: 'Abnormal',
  viewBox: '0 0 420 250',
  segments: [
    { label: 'Rectum & Anal', x: 254, y: 238, paths: ['M240 192 L240 238'] },
    { label: 'Sigmoid & Descending', x: 196, y: 160, paths: ['M350 70 L350 175', 'M350 175 Q350 215 300 215 Q255 215 240 192'] },
    { label: 'Transverse & Ascending', x: 150, y: 74, paths: ['M70 168 L70 70 Q70 40 100 40 L320 40 Q350 40 350 70'] },
    { label: 'Cecum & T. Ileum', x: 90, y: 206, paths: ['M70 225 L70 168'], thin: ['M70 228 Q46 236 50 212'] },
  ],
  spots: [
    { words: ['rect', 'anal'], x: 240, y: 222, dx: 0, dy: -22 },
    { words: ['sigmoid'], x: 300, y: 215, dx: -22, dy: 0 },
    { words: ['descend', 'splenic'], x: 350, y: 120, dx: 0, dy: 22 },
    { words: ['transverse', 'hepatic'], x: 210, y: 40, dx: 22, dy: 0 },
    { words: ['ascend'], x: 70, y: 110, dx: 0, dy: 22 },
    { words: ['cecum', 'caecum', 'ileum', 'ileocecal', 'appendi'], x: 70, y: 200, dx: 0, dy: -22 },
  ],
}

/* ---------- Row tables (Polyps / Specimens) ----------
   column type: text | select, small = narrow column */
const POLYPS = {
  title: 'Polyps / Lesions',
  icon: 'target',
  add: 'Add Polyp / Lesion',
  remove: 'Remove polyp / lesion',
  columns: [
    { key: 'site', label: 'Site', hint: 'e.g. Sigmoid' },
    { key: 'size', label: 'Size', hint: 'mm / cm' },
    { key: 'morphology', label: 'Morphology', type: 'select', empty: '-- Select --', options: ['Sessile', 'Pedunculated', 'Flat', 'Ulcerated', 'Mass Lesion', 'Other'], small: true },
    { key: 'method', label: 'Method / Action', type: 'select', empty: '-- Select --', options: ['Biopsy Only', 'Cold Snare Polypectomy', 'Hot Snare Polypectomy', 'EMR', 'Clip Applied', 'Observed Only', 'Other'] },
    { key: 'retrieved', label: 'Retrieved', type: 'select', options: NO_YES, small: true },
    { key: 'remarks', label: 'Remarks' },
  ],
}

const BIOPSY = {
  title: 'Biopsy, Specimens & Therapeutic Interventions',
  icon: 'pen',
  fields: [
    { key: 'biopsy', label: 'Biopsy Taken', type: 'select', span: 3, options: NO_YES },
    { key: 'polypectomy', label: 'Polypectomy Performed', type: 'select', span: 3, options: NO_YES },
    { key: 'hemostasisDone', label: 'Hemostasis Performed', type: 'select', span: 3, options: NO_YES },
    { key: 'otherTherapy', label: 'Other Therapy', type: 'select', span: 3, options: NO_YES },
  ],
  add: 'Add Specimen',
  remove: 'Remove specimen',
  columns: [
    { key: 'site', label: 'Specimen Site' },
    { key: 'type', label: 'Specimen Type' },
    { key: 'container', label: 'Container / Label' },
    { key: 'remarks', label: 'Remarks' },
  ],
  after: [
    { key: 'therapyDetails', label: 'Therapeutic Intervention Details', type: 'textarea', span: 6, hint: 'Polypectomy, injection therapy, clips, APC, dilation, decompression, other...' },
    { key: 'outcome', label: 'Technical Outcome', type: 'textarea', span: 6, hint: 'Successful, partial, failed, complete resection, hemostasis achieved, etc.' },
  ],
}

/* ---------- Adverse events + impression ---------- */
const SECTIONS_2 = [
  {
    key: 'adverse',
    title: 'Adverse Events & Recovery',
    icon: 'warning',
    fields: [
      { key: 'complication', label: 'Immediate Complication', type: 'select', span: 3, options: ['None', 'Bleeding', 'Perforation', 'Hypoxia', 'Hypotension', 'Post-Polypectomy Concern', 'Other'] },
      { key: 'recovery', label: 'Recovery Status', type: 'select', span: 3, options: ['Stable', 'Observation Required', 'Transferred to Ward', 'Transferred to ICU', 'Emergency Intervention Required'] },
      { key: 'recoveryNotes', label: 'Complication / Recovery Notes', type: 'textarea', span: 6, hint: '' },
    ],
  },
  {
    key: 'impression',
    title: 'Impression, Diagnosis & Recommendations',
    icon: 'filePlus',
    fields: [
      { key: 'impression', label: 'Impression / Conclusion', type: 'textarea', span: 12, required: true, hint: 'Concise colonoscopic conclusion...' },
      { key: 'diagnosis', label: 'Colonoscopic Diagnosis', type: 'textarea', span: 6, hint: 'Final colonoscopic diagnosis...' },
      { key: 'plan', label: 'Recommendations / Plan', type: 'textarea', span: 6, hint: 'Pathology review, surveillance interval, referral, medication, admission, repeat colonoscopy...' },
      { key: 'followUp', label: 'Follow-Up / Surveillance Interval', type: 'text', span: 4, hint: 'e.g. after histology / 3 years / 5 years' },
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
  title: 'Colonoscopy Images',
  icon: 'image',
  tag: '3 key images for report',
  slot: 'Upload Image {n}',
  hints: ['Click To Select First Key Image', 'Click To Select Second Key Image', 'Click To Select Third Key Image'],
  change: 'Click To Change Image',
  remove: 'Remove',
}

/* ---------- Team & finalization ---------- */
const TEAM = {
  title: 'Procedure Team & Finalization',
  icon: 'doctor',
  fields: [
    { key: 'colonoscopist', label: 'Colonoscopist', type: 'select', span: 4, required: true, empty: '-- Select Colonoscopist --', options: DOCTORS },
    { key: 'assistant', label: 'Assistant Doctor', type: 'select', span: 4, empty: '-- Select Assistant --', options: DOCTORS },
    { key: 'nurse', label: 'Endoscopy Nurse', type: 'select', span: 4, empty: '-- Select Nurse --', options: NURSES },
  ],
  signTitle: 'DOCTOR SIGNATURE',
  noSign: 'No signature available',
  finalTitle: 'FINAL REPORT CONTROL',
  lock: 'Final Done / Lock Report',
  lockNote: 'Use only after the report has been reviewed and approved by the responsible colonoscopist.',
  lockedTag: 'REPORT LOCKED',
  reset: 'Reset',
  preview: 'Preview Report',
  save: 'Save Report',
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
  close: 'Close',
}

/* Patient visits (same as the Upper GI Endoscopy page) */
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

/* ---------- Report preview ---------- */
const PREVIEW = {
  title: 'Colonoscopy Report',
  eyebrow: 'BBS HEALTH MATRIX · GASTROENTEROLOGY',
  patient: [
    { key: 'name', label: 'PATIENT NAME' },
    { key: 'mr', label: 'MR NO' },
    { key: 'visit', label: 'VISIT NO' },
    { key: 'ageSex', label: 'AGE / GENDER' },
  ],
  specimens: 'Specimens',
  images: 'Images',
  signs: ['Colonoscopist', 'Assistant Doctor', 'Endoscopy Nurse'],
  print: 'Print Report',
  close: 'Close',
}

const ALERT = { ok: 'OK' }

const MSG = {
  patient: { title: 'Required', text: 'Please select patient.' },
  required: { title: 'Required', text: '{label} is required.' },
  saveFirst: { title: 'Save Required', text: 'Please save the report before printing.' },
  locked: { title: 'Report Locked', text: 'This report is locked. Turn off Final Done / Lock Report to edit it.' },
  saved: 'Colonoscopy report saved',
  draft: 'Draft saved',
  cleared: 'Form cleared',
}

/* Reports are kept in the browser */
const STORE = 'hims_lims_colonoscopy'

const ICONS = {
  undo: ['M9 14l-5-5 5-5', 'M4 9h11a5 5 0 0 1 0 10h-3'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  card: ['M3 6h18v12H3z', 'M7 10h4', 'M7 14h8'],
  visit: ['M6 3h9l4 4v14H6z', 'M9 12h6', 'M9 16h4'],
  gender: ['M10 14a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M10 14v7', 'M7 18h6', 'M13 7l5-5', 'M14 2h4v4'],
  cake: ['M4 21h16', 'M5 21v-8h14v8', 'M5 16c2 1 3 1 4.5 0s3-1 4.5 0 3 1 5 0', 'M12 9v4', 'M12 5v1'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  calCheck: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v5', 'M16 3v5', 'M9 15l2 2 4-4'],
  clipboard: ['M7 4h10v17H7z', 'M9 2h6v4H9z', 'M10 11h4', 'M10 15h4'],
  syringe: ['M18 2l4 4', 'M16 4l4 4', 'M17 7L7 17l-3 1 1-3L15 5z', 'M10 9l2 2', 'M8 11l2 2', 'M4 20l2-2'],
  brush: ['M18 3l3 3-9 9-3-3z', 'M9 12c-3 0-5 2-5 5 0 1-1 2-2 2 2 2 7 2 9-1 1-1 1-3 1-3'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  target: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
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
  chevron: ['M6 9l6 6 6-6'],
  users: ['M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M2 21v-1a7 7 0 0 1 14 0v1', 'M16 3a4 4 0 0 1 0 8', 'M22 21v-1a7 7 0 0 0-4-6'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
}

export {
  PAGE, COUNTERS, ECG, PATIENT_CARD, SECTIONS, BOSTON, FINDINGS, POLYPS, BIOPSY, SECTIONS_2, IMAGES, TEAM,
  STRIP, MAP, PICKER, VISITS, PREVIEW, ALERT, MSG, STORE, ICONS,
}
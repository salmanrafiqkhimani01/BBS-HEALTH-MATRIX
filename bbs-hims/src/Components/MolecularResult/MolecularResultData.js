/* Molecular / PCR Result Studio (L.M.S > LIMS Result Processing > Molecular / PCR Result) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · JPMC · MOLECULAR PATHOLOGY',
  title: 'Molecular / PCR Result Studio',
  subtitle: 'Department 40 · PCR / Molecular result entry, technical verification, pathologist sign-off and final report.',
  dept: 'DEPT 40',
  refresh: 'Refresh',
}

/* Header counters: molecular cases received (by received date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Stat cards (tone = colour of the icon tile) */
const STATS = [
  { key: 'pending', label: 'Pending', tone: 'amber', icon: 'tube' },
  { key: 'verified', label: 'Tech Verified', tone: 'navy', icon: 'checkCircle' },
  { key: 'signed', label: 'Path Signed', tone: 'green', icon: 'shield' },
  { key: 'selected', label: 'Selected', tone: 'coral', icon: 'dna' },
]

/* ---------- Worklist ---------- */
const WORKLIST = {
  title: 'Molecular Worklist',
  search: 'Search',
  searchHint: 'LAB / MR / patient / test',
  status: 'Status',
  cases: '{n} CASES',
  empty: 'No Department 40 Molecular case found. Create a Molecular test booking and complete Department Receiving first.',
}

const STATUS_FILTERS = [
  { value: 'All', label: 'All' },
  { value: 'TECH', label: 'Tech Pending' },
  { value: 'PATH', label: 'Path Pending' },
  { value: 'FINAL', label: 'Final' },
]

/* Result status labels */
const STATUS = {
  NONE: 'NO RESULT',
  DRAFT: 'DRAFT',
  VERIFIED: 'TECH VERIFIED',
  SIGNED: 'SIGNED',
}

/* ---------- Selected case ---------- */
const CASE = {
  eyebrow: 'SELECTED CASE',
  empty: 'Select a Molecular / PCR case',
  notLoaded: 'NOT LOADED',
  loaded: 'LOADED',
  info: [
    { key: 'lab', label: 'Lab No' },
    { key: 'mr', label: 'MR No' },
    { key: 'ageSex', label: 'Age / Sex' },
    { key: 'patientNo', label: 'Patient No' },
    { key: 'received', label: 'Sample Received' },
    { key: 'mode', label: 'Mode' },
  ],
  auto: 'AUTO',
  manual: 'MANUAL',
}

/* ---------- Result & Method ---------- */
const RESULT = {
  title: 'Result & Method',
  specimen: 'Specimen Type',
  platform: 'Platform / Machine',
  platformHint: 'e.g. Rotor-Gene Q',
  method: 'Method',
  methodHint: 'e.g. Real-Time PCR',
  type: 'Result Type',
  typePick: 'Select result',
  final: 'Final Result',
  finalHint: 'NOT DETECTED / POSITIVE / Numeric result',
  flag: 'Result Flag',
  ct: 'Ct Value',
  cutoff: 'Cutoff',
  load: 'Viral Load',
  unit: 'Unit',
}

const RESULT_TYPES = ['DETECTED', 'NOT DETECTED', 'POSITIVE', 'NEGATIVE', 'INDETERMINATE', 'QUANTITATIVE']

/* Result flag ('' = Normal / N-A) */
const FLAGS = [
  { value: '', label: 'Normal / N-A' },
  { value: 'NORMAL', label: 'NORMAL' },
  { value: 'LOW', label: 'LOW' },
  { value: 'HIGH', label: 'HIGH' },
  { value: 'CRITICAL', label: 'CRITICAL' },
]

/* Numbered steps of the result entry card */
const STEPS = {
  specimen: 'Specimen & Method',
  final: 'Final Result',
  text: 'Principle · Interpretation · Comments',
}

/* ---------- Targets / Genes ---------- */
const TARGETS = {
  title: 'Targets / Genes',
  add: 'Add Target',
  remove: 'Remove target',
  columns: ['Target / Gene', 'Machine Result', 'Final Result', 'Ct', 'Cutoff', 'Viral Load', 'Unit', 'Flag', 'Interpretation', ''],
  empty: 'No target rows. Add only when the PCR assay has multiple targets / genes.',
}

/* ---------- Text sections ---------- */
const TEXT = {
  principleTitle: 'Principle / Interpretation',
  principle: 'Principle',
  interpretation: 'Clinical Interpretation',
  commentsTitle: 'Comments / Remarks',
  comments: 'Comments / Limitations',
  remarks: 'Remarks',
}

const PREVIOUS = {
  title: 'Previous Molecular Results',
  none: 'No case selected.',
  empty: 'No previous molecular result for this patient.',
}

const AUDIT = {
  title: 'Verification Audit',
  tech: 'Tech',
  path: 'Path',
  pending: 'Pending',
  verified: 'Verified · {at}',
  signed: 'Signed · {at}',
}

/* Bottom action bar */
const ACTIONS = {
  saveDefault: 'Save as Test Default',
  saveDraft: 'Save Draft',
  verify: 'Verify & Release',
  sign: 'Sign & Publish',
  report: 'PCR Report',
}

/* ---------- PCR report ---------- */
const REPORT = {
  preview: 'PCR Report Preview',
  hospital: 'BBS HEALTH MATRIX',
  dept: 'Department of Molecular Pathology',
  title: 'MOLECULAR / PCR REPORT',
  info: [
    { key: 'patient', label: 'Patient Name' },
    { key: 'mr', label: 'MR No' },
    { key: 'lab', label: 'Lab No' },
    { key: 'ageSex', label: 'Age / Sex' },
    { key: 'test', label: 'Test' },
    { key: 'received', label: 'Sample Received' },
  ],
  method: 'Specimen / Platform / Method',
  result: 'Result',
  targets: 'Targets / Genes',
  techBy: 'Technologist',
  pathBy: 'Consultant Pathologist',
  print: 'Print Report',
  close: 'Close',
}

const ALERT = { ok: 'OK', cancel: 'Cancel' }

/* Popup messages and toasts */
const MSG = {
  select: { title: 'Select Case', text: 'Select a Department 40 Molecular case first.' },
  final: { title: 'Final Result Required', text: 'Enter Result Type and Final Result before verify.' },
  locked: { title: 'Report Signed', text: 'This case is signed and published. It cannot be changed.' },
  verifyFirst: { title: 'Tech Verify First', text: 'Verify & Release the result before pathologist sign-off.' },
  notReady: { title: 'Report Not Ready', text: 'PCR Report is available after Sign & Publish.' },
  verifyAsk: { title: 'Verify & Release?', text: '{test} of Lab No {lab} will be released for pathologist sign-off.', ok: 'Verify & Release' },
  signAsk: { title: 'Sign & Publish?', text: '{test} of Lab No {lab} will be signed and the final PCR report published.', ok: 'Sign & Publish' },
  selected: '{lab} · {test} loaded',
  defaultSaved: 'Saved as default for {test}',
  draft: 'Draft saved for {lab}',
  verified: '{lab} verified and released',
  signed: '{lab} signed and published',
  refreshed: 'Worklist refreshed',
}

/* Results, drafts and test defaults are kept in the browser */
const STORE = 'hims_lims_molecular'

/* Method defaults per test (used until "Save as Test Default" is clicked) */
const TEST_DEFAULTS = {
  HCV: { specimen: 'EDTA Plasma', platform: 'Rotor-Gene Q', method: 'Real-Time RT-PCR', unit: 'IU/mL', cutoff: '15', principle: 'HCV RNA is extracted and amplified by real-time RT-PCR targeting the 5\' UTR region.', comments: 'Lower limit of detection 15 IU/mL.' },
  HBV: { specimen: 'EDTA Plasma', platform: 'Rotor-Gene Q', method: 'Real-Time PCR', unit: 'IU/mL', cutoff: '10', principle: 'HBV DNA is extracted and quantified by real-time PCR targeting the S gene.', comments: 'Lower limit of detection 10 IU/mL.' },
  COVID: { specimen: 'Nasopharyngeal Swab (VTM)', platform: 'QuantStudio 5', method: 'Real-Time RT-PCR', unit: '', cutoff: '38', principle: 'Detection of SARS-CoV-2 ORF1ab and N genes by real-time RT-PCR.', comments: 'A negative result does not rule out infection.' },
  MTB: { specimen: 'Sputum', platform: 'GeneXpert', method: 'Cartridge Based NAAT', unit: '', cutoff: '', principle: 'Detection of MTB complex DNA and rpoB gene mutations for rifampicin resistance.', comments: 'Culture and sensitivity advised for positive cases.' },
}

/* Department 40 molecular cases (department received) */
const CASES = [
  { id: 'm1', lab: '26-08-101-0040', mr: 'MR-000245', patientNo: 'PT-26-0245', patient: 'Ahmed Khan', age: '42 Y', sex: 'Male', testCode: 'HCV', test: 'HCV RNA PCR (Quantitative)', priority: 'Routine', received: '2026-11-06T09:40' },
  { id: 'm2', lab: '26-08-101-0041', mr: 'MR-000312', patientNo: 'PT-26-0312', patient: 'Fatima Bibi', age: '35 Y', sex: 'Female', testCode: 'HBV', test: 'HBV DNA PCR (Quantitative)', priority: 'Urgent', received: '2026-11-06T10:10' },
  { id: 'm3', lab: '26-08-101-0042', mr: 'MR-000418', patientNo: 'PT-26-0418', patient: 'Usman Ali', age: '58 Y', sex: 'Male', testCode: 'COVID', test: 'SARS-CoV-2 RT-PCR', priority: 'STAT', received: '2026-11-06T10:35' },
  { id: 'm4', lab: '26-08-101-0029', mr: 'MR-000455', patientNo: 'PT-26-0455', patient: 'Bilal Ahmed', age: '61 Y', sex: 'Male', testCode: 'MTB', test: 'MTB / RIF GeneXpert', priority: 'Routine', received: '2026-11-05T14:20' },
]

/* Older signed molecular results (shown in Previous Molecular Results) */
const HISTORY = [
  { mr: 'MR-000245', lab: '26-05-101-0212', test: 'HCV RNA PCR (Quantitative)', result: 'DETECTED · 2.4 x 10^5 IU/mL', at: '2026-05-14T11:20' },
  { mr: 'MR-000245', lab: '26-08-101-0118', test: 'HCV RNA PCR (Quantitative)', result: 'DETECTED · 8.1 x 10^3 IU/mL', at: '2026-08-20T12:05' },
  { mr: 'MR-000455', lab: '26-07-101-0090', test: 'MTB / RIF GeneXpert', result: 'MTB NOT DETECTED', at: '2026-07-02T15:40' },
]

const ICONS = {
  dna: ['M7 3c0 6 10 6 10 12s-10 6-10 6', 'M17 3c0 6-10 6-10 12', 'M8 6h8', 'M8 18h8', 'M9.5 9h5', 'M9.5 15h5'],
  refresh: ['M20 11a8 8 0 0 0-14.5-4.5L4 8', 'M4 4v4h4', 'M4 13a8 8 0 0 0 14.5 4.5L20 16', 'M20 20v-4h-4'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  tube: ['M9 3h6', 'M10 3v14a2 2 0 0 0 4 0V3', 'M10 11h4'],
  microscope: ['M6 18h8', 'M3 22h18', 'M14 22a7 7 0 0 0 0-14', 'M9 14h2', 'M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2z', 'M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3'],
  book: ['M4 5a2 2 0 0 1 2-2h5v18H6a2 2 0 0 1-2-2z', 'M20 5a2 2 0 0 0-2-2h-5v18h5a2 2 0 0 0 2-2z'],
  chat: ['M4 5h16v11H8l-4 4z'],
  history: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-8L4 10', 'M12 8v4l3 2'],
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  sliders: ['M4 6h10', 'M18 6h2', 'M4 12h4', 'M12 12h8', 'M4 18h12', 'M16 4v4', 'M10 10v4', 'M18 16v4'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  user: ['M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M5 21a7 7 0 0 1 14 0'],
  printer: ['M7 9V3h10v6', 'M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2', 'M7 14h10v7H7z'],
  plus: ['M12 5v14', 'M5 12h14'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  question: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6', 'M12 17h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
}

export {
  PAGE, COUNTERS, ECG, STATS, WORKLIST, STATUS_FILTERS, STATUS, CASE, RESULT, RESULT_TYPES, FLAGS, STEPS, TARGETS, TEXT, PREVIOUS, AUDIT, ACTIONS, REPORT,
  ALERT, MSG, STORE, TEST_DEFAULTS, CASES, HISTORY, ICONS,
}
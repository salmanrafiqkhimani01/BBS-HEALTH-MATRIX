/* Machine Result Review / Processing (L.M.S > QC > Machine Result Review) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · LIMS · RESULT PROCESSING',
  title: 'Machine Result Review / Processing',
  subtitle: 'Resolve mapping, enforce QC gate, then release accepted machine result to Technologist.',
  inbox: 'Inbox',
  reload: 'Reload',
}

/* Header counters: results processed here (by decision date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Route of the Machine Result Inbox page */
const INBOX_PAGE = '/lms/machine-result-inbox'

const PATIENT = {
  title: 'Patient / Sample / Analyzer',
  fields: [
    { key: 'lab', label: 'Lab No' },
    { key: 'sid', label: 'Sample' },
    { key: 'mr', label: 'MR No' },
    { key: 'patient', label: 'Patient' },
    { key: 'analyzer', label: 'Analyzer' },
    { key: 'received', label: 'Received' },
  ],
}

const MACHINE = {
  title: 'Machine Result',
       cardTitle: 'Machine Result (read only)',
     testChip: 'TEST',
     paramChip: 'PARAM',
  testCode: 'Machine Test Code',
  paramCode: 'Machine Parameter Code',
  result: 'Machine Result',
  unit: 'Machine Unit',
}

const MAPPING = {
  title: 'HIMS Mapping',
  label: 'Mapped HIMS Test / Parameter *',
  pick: 'Select HIMS test / parameter...',
  empty: 'Select a mapping.',
  done: 'Machine code {code} will be saved as {param} of {test} ({unit}).',
  auto: 'Mapping loaded from Analyzer Test Mapping.',
}

const QC = {
  title: 'QC Gate',
  badges: { none: 'Check Required', PASS: 'QC Pass', FAIL: 'QC Fail', PENDING: 'QC Pending', EXPIRED: 'Control Expired' },
  fields: [
    { key: 'status', label: 'QC Status' },
    { key: 'level', label: 'Control Level' },
    { key: 'lot', label: 'Lot' },
    { key: 'range', label: 'Allowed Range' },
    { key: 'last', label: 'Last QC Result' },
  ],
  empty: 'QC will be checked after mapping is selected.',
  notes: {
    PASS: 'Control is inside the allowed range. Result can be released.',
    FAIL: 'Last control is outside the allowed range. Run the control again before release.',
    PENDING: 'Control has not been run yet for this analyzer / test today.',
    EXPIRED: 'Control lot {lot} has expired. Use a new control lot.',
  },
}

const DECISION = {
  title: 'Processing Decision',
  remarks: 'Remarks',
  remarksHint: 'Processing / hold / reject remarks',
  accept: 'Accept & Send to Technologist',
  hold: 'Hold',
  reject: 'Reject',
  ruleLabel: 'Hard Rule:',
  rule: 'QC PASS + non-expired control + Department Received sample required. Tech/Path verified case stays locked.',
  status: 'Current status: {status}',
}

/* Toast messages */
const MSG = {
  openFromInbox: 'Open this screen from Machine Result Inbox.',
  notFound: 'Machine result #{id} not found.',
  noMapping: 'Select HIMS mapping first.',
  qcFail: 'QC gate is not PASS. Result cannot be released.',
  expired: 'Control lot has expired. Result cannot be released.',
  notReceived: 'Sample is not Department Received yet.',
  locked: 'This result is already {status} and stays locked.',
  holdRemarks: 'HOLD reason/remarks are required.',
  rejectRemarks: 'REJECT reason/remarks are required.',
  accepted: 'Result accepted and sent to Technologist.',
  held: 'Result put on HOLD.',
  rejected: 'Result REJECTED.',
  reloaded: 'Result reloaded.',
}

/* Decisions are saved in the Machine Result Inbox store, so the inbox shows the new status */
const INBOX_STORE = 'hims_lims_machine_inbox'

/* Samples received on the Department Receiving page (read only here) */
const RECEIVING_STORE = 'hims_lims_dept_receiving'

/* HIMS tests / parameters a machine code can be mapped to */
const HIMS_PARAMS = [
  { value: '806:002001', test: 'CBC Profile', param: 'Hemoglobin', unit: 'g/dL' },
  { value: '806:002002', test: 'CBC Profile', param: 'WBC Count', unit: '10^3/uL' },
  { value: '806:002003', test: 'CBC Profile', param: 'Platelet Count', unit: '10^3/uL' },
  { value: '4509:003006', test: 'Creatinine', param: 'Creatinine', unit: 'mg/dL' },
  { value: '4514:003056', test: 'Calcium Serum', param: 'Calcium Serum', unit: 'mg/dL' },
  { value: '4517:003070', test: 'CRP (C-Reactive Protein)', param: 'CRP', unit: 'mg/L' },
  { value: '809:003004', test: 'Blood Urea Nitrogen (BUN)', param: 'BUN', unit: 'mg/dL' },
  { value: '4534:003265', test: 'Alpha Fetoprotein', param: 'Alpha Fetoprotein', unit: 'ng/mL' },
  { value: '4523:003260', test: 'CEA', param: 'CEA', unit: 'ng/mL' },
  { value: '4513:003043', test: 'Amylase Serum', param: 'Amylase Serum', unit: 'U/l' },
  { value: '4505:003020', test: 'Lipid Profile', param: 'Cholesterol', unit: 'mg/dL' },
]

/* Machine results (same as Machine Result Inbox).
   map = HIMS mapping already saved (empty = not mapped), received = sample is Department Received,
   control = QC control of that analyzer / test */
const RESULTS = [
  { id: 1, daysAgo: 0, time: '09:42', analyzer: 'SYSMEX-XN1000 - Sysmex XN-1000', lab: '26-08-101-0012', sid: '2608101001202', mr: '2026/000019', patient: 'Mr. test', testCode: 'CBC', code: 'HGB', result: '13.4', unit: 'g/dL', map: '806:002001', received: true, control: { qc: 'PASS', level: 'Level 2 (Normal)', lot: 'XN-L2-2611', range: '12.8 - 14.2', last: '13.5', expired: false } },
  { id: 2, daysAgo: 0, time: '09:42', analyzer: 'SYSMEX-XN1000 - Sysmex XN-1000', lab: '26-08-101-0012', sid: '2608101001202', mr: '2026/000019', patient: 'Mr. test', testCode: 'CBC', code: 'WBC', result: '7.8', unit: '10^3/uL', map: '806:002002', received: true, control: { qc: 'PASS', level: 'Level 2 (Normal)', lot: 'XN-L2-2611', range: '6.5 - 8.1', last: '7.2', expired: false } },
  { id: 3, daysAgo: 0, time: '09:43', analyzer: 'SYSMEX-XN1000 - Sysmex XN-1000', lab: '26-08-101-0012', sid: '2608101001202', mr: '2026/000019', patient: 'Mr. test', testCode: 'CBC', code: 'PLT', result: '245', unit: '10^3/uL', map: '806:002003', received: true, control: { qc: 'PASS', level: 'Level 2 (Normal)', lot: 'XN-L2-2611', range: '210 - 260', last: '232', expired: false } },
  { id: 4, daysAgo: 0, time: '10:15', analyzer: 'C14 - C14', lab: '26-08-101-0018', sid: '2608101001801', mr: '2026/000018', patient: 'Mr. NASIR', testCode: 'CREA', code: 'CREA', result: '1.1', unit: 'mg/dL', map: '4509:003006', received: true, control: { qc: 'PASS', level: 'Level 1 (Normal)', lot: 'BIO-N1-114', range: '0.9 - 1.3', last: '1.0', expired: false } },
  { id: 5, daysAgo: 0, time: '10:16', analyzer: 'C14 - C14', lab: '26-08-101-0018', sid: '2608101001802', mr: '2026/000018', patient: 'Mr. NASIR', testCode: 'CA', code: 'CA', result: '9.2', unit: 'mg/dL', map: '4514:003056', received: true, control: { qc: 'FAIL', level: 'Level 1 (Normal)', lot: 'BIO-N1-114', range: '8.6 - 9.8', last: '10.6', expired: false } },
  { id: 6, daysAgo: 0, time: '10:40', analyzer: 'AN-00001 - Mindray BS-240', lab: '26-08-101-0012', sid: '2608101001201', mr: '2026/000019', patient: 'Mr. test', testCode: 'CRP', code: 'CRP', result: '18.6', unit: 'mg/L', map: '4517:003070', received: true, control: { qc: 'PASS', level: 'Level 2 (High)', lot: 'MR-H2-0925', range: '42 - 50', last: '46', expired: true } },
  { id: 7, daysAgo: 0, time: '11:05', analyzer: 'C14 - C14', lab: '26-09-101-0004', sid: '2609101000401', mr: '2026/000040', patient: 'Mr. awadh', testCode: 'BUN', code: 'BUN2', result: '14', unit: 'mg/dL', map: '', received: true, control: { qc: 'PASS', level: 'Level 1 (Normal)', lot: 'BIO-N1-114', range: '12 - 18', last: '15', expired: false } },
  { id: 8, daysAgo: 0, time: '11:30', analyzer: 'HIT1 - HIT1', lab: '26-08-101-0042', sid: '2608101004202', mr: '2026/000010', patient: 'Mr. ABC', testCode: 'AFP', code: 'AFP', result: '6.3', unit: 'ng/mL', map: '4534:003265', received: false, control: { qc: 'PENDING', level: 'Level 1 (Low)', lot: 'IM-L1-0310', range: '4.5 - 7.5', last: '-', expired: false } },
  { id: 9, daysAgo: 1, time: '15:20', analyzer: 'HIT1 - HIT1', lab: '26-08-101-0042', sid: '2608101004201', mr: '2026/000010', patient: 'Mr. ABC', testCode: 'CEA', code: 'CEA', result: '2.1', unit: 'ng/mL', map: '4523:003260', received: true, status: 'PROCESSED', control: { qc: 'PASS', level: 'Level 1 (Low)', lot: 'IM-L1-0310', range: '1.6 - 2.8', last: '2.2', expired: false } },
  { id: 10, daysAgo: 1, time: '16:05', analyzer: 'AN-00001 - Mindray BS-240', lab: '26-08-101-0035', sid: '2608101003501', mr: '2026/000005', patient: 'Mr. WARD CHECK', testCode: 'AMY', code: 'AMY', result: '----', unit: 'U/l', map: '4513:003043', received: true, status: 'REJECT', control: { qc: 'PASS', level: 'Level 1 (Normal)', lot: 'MR-N1-0925', range: '70 - 90', last: '81', expired: false } },
  { id: 11, daysAgo: 2, time: '12:10', analyzer: 'HIT2 - HIT2', lab: '26-08-101-0010', sid: '2608101001001', mr: '2026/000021', patient: 'Mr. ZARAK', testCode: 'LIPID', code: 'CHOL', result: '212', unit: 'mg/dL', map: '', received: true, control: { qc: 'PASS', level: 'Level 1 (Normal)', lot: 'H2-N1-0702', range: '180 - 220', last: '198', expired: false } },
]

const ICONS = {
  clipboard: ['M8 4h8v3H8z', 'M6 5H5v16h14V5h-1', 'M9 14l2 2 4-4'],
  back: ['M19 12H5', 'M11 6l-6 6 6 6'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  pen: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  link: ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', 'M9 12l2 2 4-4'],
  list: ['M10 6h10', 'M10 12h10', 'M10 18h10', 'M4 6l1.5 1.5L8 5', 'M4 12l1.5 1.5L8 11', 'M4 18l1.5 1.5L8 17'],
  check: ['M5 12l5 5L20 7'],
  pause: ['M9 5v14', 'M15 5v14'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, INBOX_PAGE, PATIENT, MACHINE, MAPPING, QC, DECISION, MSG, INBOX_STORE, RECEIVING_STORE, HIMS_PARAMS, RESULTS, ICONS }
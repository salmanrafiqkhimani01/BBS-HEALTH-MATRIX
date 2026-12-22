/* Laboratory Control & Calibration (L.M.S > QC > Control Calibration) */
const PAGE = {
  eyebrow: 'BBS HEALTHMATRIX · ANALYZER QC · LEVEY-JENNINGS · CALIBRATION TRACEABILITY',
  title: 'Laboratory Control & Calibration',
  subtitle: 'Set control lots and targets, run daily QC with Westgard rules, view Levey-Jennings trends and record calibrations.',
}

/* Small tags next to the subtitle */
const TAGS = ['QC Control', 'Westgard', 'Levey-Jennings', 'Calibration']

/* Header counters: QC runs saved (by run date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Stat cards (tone = colour) */
const STATS = [
  { key: 'active', label: 'Active QC Setups', icon: 'sliders', tone: 'navy' },
  { key: 'pass', label: 'Latest QC Pass', icon: 'checkCircle', tone: 'green' },
  { key: 'qc', label: 'QC Attention', icon: 'alert', tone: 'amber' },
  { key: 'cal', label: 'Calibration Attention', icon: 'gauge', tone: 'red' },
]

/* Working analyzer / test context */
const CONTEXT = {
  title: 'Working Analyzer / Test Context',
  load: 'Load Context',
  machine: 'Machine / Analyzer',
  machinePick: 'Select Machine / Analyzer',
  analyzerId: 'Analyzer ID',
  analyzerIdHint: 'Auto from selected machine',
  dept: 'Department',
  deptFirst: 'Select Machine / Analyzer first',
  deptPick: 'Select Department',
  test: 'Test / Parameter',
  testFirst: 'Select Machine / Analyzer first',
  testDept: 'Select Department first',
  testPick: 'Select Test / Parameter',
  boxes: [
    { key: 'test', label: 'Selected Test' },
    { key: 'param', label: 'Parameter' },
    { key: 'ser', label: 'SER Code' },
    { key: 'paramCode', label: 'Param Code' },
    { key: 'unit', label: 'Unit' },
  ],
  loaded: 'Context: {analyzer} · {test}',
}

const TABS = [
  { key: 'setup', label: 'QC Control Setup' },
  { key: 'run', label: 'Daily QC Run' },
  { key: 'lj', label: 'Levey-Jennings' },
  { key: 'cal', label: 'Calibration' },
  { key: 'history', label: 'History' },
]

/* ---------- QC Control Setup tab ---------- */
const SETUP = {
  title: 'Control Lot / Target Setup',
  new: 'New',
  level: 'Control Level',
  lot: 'Control Lot',
  name: 'Control Name',
  maker: 'Manufacturer',
  expiry: 'Expiry',
  frequency: 'Frequency',
  mean: 'Target Mean',
  sd: 'Target SD',
  unit: 'Unit',
  min: 'Min Limit',
  minHint: 'Auto = Mean - 3SD',
  max: 'Max Limit',
  maxHint: 'Auto = Mean + 3SD',
       targets: 'Targets & Limits',
  rules: 'Westgard / Statistical Rules',
  active: 'Active Setup',
  save: 'Save QC Setup',
  update: 'Update QC Setup',
}

const LEVELS = [
  { value: 'L1', label: 'L1 - Low' },
  { value: 'L2', label: 'L2 - Normal' },
  { value: 'L3', label: 'L3 - High' },
]

const FREQUENCIES = ['Per Shift', 'Daily', 'Per Batch', 'After Calibration', 'Custom']

/* Westgard rules. type: warn = warning only, reject = QC fails */
const RULES = [
  { key: '12s', label: '1-2s Warning', name: '1-2s', type: 'warn' },
  { key: '13s', label: '1-3s Reject', name: '1-3s', type: 'reject' },
  { key: '22s', label: '2-2s Reject', name: '2-2s', type: 'reject' },
  { key: 'R4s', label: 'R-4s Reject', name: 'R-4s', type: 'reject' },
  { key: '41s', label: '4-1s Reject', name: '4-1s', type: 'reject' },
  { key: '10x', label: '10x Shift', name: '10x', type: 'reject' },
]

const CONFIGURED = {
  title: 'Configured Control Levels / Lots',
  columns: ['Level', 'Lot', 'Mean', 'SD', 'Range', 'Last QC', 'Status', 'Action'],
  empty: 'No QC setup for this context. Fill the form and save.',
  edit: 'Edit',
  inactive: 'INACTIVE',
  noQc: 'NO QC',
}

/* ---------- Daily QC Run tab ---------- */
const RUN = {
  title: 'Daily / Shift QC Entry',
  setup: 'Control Level / Lot',
  setupPick: 'Select QC Setup',
  batch: 'QC Batch / Run No.',
  source: 'Entry Source',
  value: 'Observed QC Result',
  z: 'Calculated Z-Score',
  zInfo: 'Mean {mean} · SD {sd}',
  comments: 'Comments',
  action: 'Corrective Action',
  save: 'Save & Evaluate QC',
}

const SOURCES = ['Manual', 'Analyzer / Auto']

const RECENT = {
  title: 'Recent QC Results',
  columns: ['Date', 'Level', 'Result', 'Z', 'Status', 'Rule', 'Source'],
  empty: 'No QC result for this setup yet.',
  noSetup: 'Select QC setup.',
}

/* ---------- Levey-Jennings tab ---------- */
const LJ = {
  title: 'Levey-Jennings QC Trend',
  sub: '{test} · {level} · Lot {lot} · Mean {mean} · SD {sd}',
  setup: 'Control Setup',
  points: 'Points',
  draw: 'Draw Chart',
  empty: 'Select a QC setup and click Draw Chart.',
  noData: 'No QC results for this setup yet.',
  mean: 'MEAN',
}

const POINT_OPTIONS = [20, 30, 60, 90]

/* ---------- Calibration tab ---------- */
const CAL = {
  title: 'Calibration Record',
  type: 'Calibration Type',
  status: 'Status',
  calLot: 'Calibrator Lot',
  reagentLot: 'Reagent Lot',
  at: 'Calibration Date / Time',
  nextDue: 'Next Due Date',
  expiry: 'Calibrator Expiry',
  by: 'Performed By',
  verifiedBy: 'Verified By',
  remarks: 'Remarks',
  points: 'Calibration Points',
  addPoint: '+ Add Point',
  pointName: 'Point name',
  expected: 'Expected',
  observed: 'Observed',
  limit: '± Limit',
  pointRemarks: 'Remarks',
  removePoint: 'Remove point',
  note: 'Point status is calculated from Expected vs Observed using the entered acceptable absolute deviation. Any failed point forces calibration to FAIL.',
  save: 'Save Calibration',
}

const CAL_TYPES = ['Routine', '2 Point', 'Multi Point', 'Reagent Lot Change', 'Post Maintenance', 'Troubleshooting']
const CAL_STATUSES = ['PASS', 'FAIL']

const CAL_HISTORY = {
  title: 'Calibration History',
  columns: ['Date', 'Lot', 'Type', 'Next Due', 'Status', 'By', 'Points'],
  empty: 'No calibration history.',
  pointsBtn: 'Points ({n})',
  overdue: 'OVERDUE',
  detail: 'Selected Calibration Point Detail',
  detailColumns: ['Point', 'Expected', 'Observed', 'Deviation', 'Limit', 'Status'],
  detailEmpty: 'Click POINTS to view detail.',
  noPoints: 'No points were recorded for this calibration.',
}

/* ---------- History tab ---------- */
const AUDIT = {
  title: 'QC Audit History',
  sub: 'Result, Z-score, rule violation, source and corrective action.',
  load: 'Load History',
  columns: ['Date', 'Batch', 'Control', 'Result', 'Z', 'Status', 'Rules', 'Source', 'Comments', 'Corrective Action'],
  empty: 'Select QC setup.',
  noRuns: 'No QC history for this setup.',
}

const ALERT = { ok: 'OK' }

/* Popup messages (title + text) and toast messages */
const MSG = {
  machine: { title: 'Machine Required', text: 'Select Machine / Analyzer.' },
  dept: { title: 'Department Required', text: 'Select Department.' },
  test: { title: 'Test Required', text: 'Select Test / Parameter.' },
  lot: { title: 'Control Lot Required', text: 'Enter the control lot number.' },
  target: { title: 'Target Required', text: 'Enter Target Mean and a Target SD greater than 0.' },
  duplicate: { title: 'Duplicate Setup', text: '{level} lot {lot} is already set up for this analyzer / test.' },
  setup: { title: 'QC Setup Required', text: 'Select QC setup.' },
  result: { title: 'QC Result Required', text: 'Enter observed QC result.' },
  resultNumber: { title: 'Invalid Result', text: 'Observed QC result must be a number.' },
  inactive: { title: 'Inactive Setup', text: 'This QC setup is not active. Activate it on QC Control Setup first.' },
  expired: { title: 'Control Expired', text: 'Control lot {lot} expired on {date}. Use a new control lot.' },
  qcFail: { title: 'QC Failed', text: 'Rules violated: {rules}. Hold patient results on this analyzer / test and take corrective action.' },
  calLot: { title: 'Calibrator Lot Required', text: 'Enter the calibrator lot number.' },
  pointLimit: { title: 'Limit Required', text: 'Enter ± Limit for {name}.' },
  loaded: 'Context loaded · {analyzer} · {test}',
  setupSaved: 'QC setup {lot} saved',
  setupUpdated: 'QC setup {lot} updated',
  setupLoaded: 'QC setup {lot} loaded for edit',
  formCleared: 'Form cleared',
  qcSaved: 'QC {status} · Z {z}',
  calSaved: 'Calibration saved as {status}',
  calForced: 'A point failed: calibration saved as FAIL',
  historyLoaded: '{n} QC record(s) loaded',
}

/* All QC setups, QC runs and calibrations are kept in the browser */
const STORE = 'hims_lims_qc_control'

/* Analyzers (same as Analyzer Interface Setup) */
const ANALYZERS = [
  { code: 'C14', name: 'C14' },
  { code: 'HIT1', name: 'HIT1' },
  { code: 'HIT2', name: 'HIT2' },
  { code: 'AN-00001', name: 'Mindray BS-240' },
  { code: 'SYSMEX-XN1000', name: 'Sysmex XN-1000' },
]

/* Tests / parameters run on each analyzer (key = SER code : Param code) */
const TESTS = [
  { analyzer: 'C14', dept: 'ROUTINE CHEMISTRY', key: '4509:003006', ser: '4509', test: 'Creatinine', param: 'Creatinine', paramCode: '003006', unit: 'mg/dl' },
  { analyzer: 'C14', dept: 'ROUTINE CHEMISTRY', key: '4514:003056', ser: '4514', test: 'Calcium Serum', param: 'Calcium Serum', paramCode: '003056', unit: 'mg/dl' },
  { analyzer: 'HIT1', dept: 'ROUTINE CHEMISTRY', key: '4509:003006', ser: '4509', test: 'Creatinine', param: 'Creatinine', paramCode: '003006', unit: 'mg/dl' },
  { analyzer: 'HIT1', dept: 'ROUTINE CHEMISTRY', key: '4510:003005', ser: '4510', test: 'Urea', param: 'Urea', paramCode: '003005', unit: 'mg/dl' },
  { analyzer: 'HIT1', dept: 'SPECIAL CHEMISTRY I', key: '4534:003265', ser: '4534', test: 'Alpha Fetoprotein', param: 'Alpha Fetoprotein', paramCode: '003265', unit: 'ng/mL' },
  { analyzer: 'HIT2', dept: 'ROUTINE CHEMISTRY', key: '4505:003020', ser: '4505', test: 'Lipid Profile', param: 'Cholesterol', paramCode: '003020', unit: 'mg/dl' },
  { analyzer: 'AN-00001', dept: 'ROUTINE CHEMISTRY', key: '809:003004', ser: '809', test: 'Blood Urea Nitrogen (BUN)', param: 'BUN', paramCode: '003004', unit: 'mg/dl' },
  { analyzer: 'AN-00001', dept: 'ROUTINE CHEMISTRY', key: '4517:003070', ser: '4517', test: 'CRP (C-Reactive Protein)', param: 'CRP', paramCode: '003070', unit: 'mg/L' },
  { analyzer: 'AN-00001', dept: 'ROUTINE CHEMISTRY', key: '4513:003043', ser: '4513', test: 'Amylase Serum', param: 'Amylase Serum', paramCode: '003043', unit: 'U/l' },
  { analyzer: 'SYSMEX-XN1000', dept: 'GENERAL HEMATOLOGY', key: '806:002001', ser: '806', test: 'CBC Profile', param: 'Hemoglobin', paramCode: '002001', unit: 'g/dL' },
  { analyzer: 'SYSMEX-XN1000', dept: 'GENERAL HEMATOLOGY', key: '806:002002', ser: '806', test: 'CBC Profile', param: 'WBC Count', paramCode: '002002', unit: '10^3/uL' },
]

const ALL_RULES = { '12s': true, '13s': true, '22s': true, R4s: true, '41s': true, '10x': true }

/* Starting data (same as the old site) */
const SEED = {
  setups: [
    {
      id: 1, analyzer: 'HIT1', dept: 'ROUTINE CHEMISTRY', key: '4509:003006', level: 'L1', lot: 'Control Lot = 123456', name: 'Assayed Chemistry Control', maker: 'Manufacturer = actual manufacturer',
      expiry: '2027-03-31', frequency: 'Per Shift', mean: 1, sd: 0.1, unit: 'mg/dl', min: 0.7, max: 1.3, rules: ALL_RULES, active: true,
    },
    {
      id: 2, analyzer: 'HIT1', dept: 'ROUTINE CHEMISTRY', key: '4510:003005', level: 'L1', lot: 'LOT-UR-2408', name: 'Assayed Chemistry Control', maker: 'Randox',
      expiry: '2027-06-30', frequency: 'Daily', mean: 30, sd: 2, unit: 'mg/dl', min: 24, max: 36, rules: ALL_RULES, active: true,
    },
    {
      id: 3, analyzer: 'AN-00001', dept: 'ROUTINE CHEMISTRY', key: '809:003004', level: 'L1', lot: 'BUN-L1-001', name: 'Mindray Clinical Chemistry Control', maker: 'Mindray',
      expiry: '2027-01-31', frequency: 'Daily', mean: 115, sd: 5, unit: 'mg/dl', min: 100, max: 130, rules: ALL_RULES, active: true,
    },
  ],
  runs: [
    { id: 1, setupId: 1, at: '2026-08-11T13:39', batch: 'QC-20260811-1337', source: 'Manual', value: 1.05, status: 'PASS', rules: [], comments: 'Demo QC pass test', action: '' },
    { id: 2, setupId: 1, at: '2026-08-11T13:46', batch: 'QC-20260811-1339', source: 'Manual', value: 1.21, status: 'WARNING', rules: ['1-2s'], comments: 'Demo QC warning test', action: '' },
    { id: 3, setupId: 1, at: '2026-08-11T13:52', batch: 'QC-20260811-1346', source: 'Manual', value: 1.31, status: 'FAIL', rules: ['1-3s', '2-2s', '1-2s'], comments: 'Demo QC fail test', action: 'Demo simulated QC failure - investigation required' },
    { id: 4, setupId: 2, at: '2026-08-27T20:20', batch: 'QC-20260827-2018', source: 'Analyzer / Auto', value: 31, status: 'PASS', rules: [], comments: '', action: '' },
    { id: 5, setupId: 2, at: '2026-08-27T20:31', batch: 'QC-20260827-2029', source: 'Manual', value: 29, status: 'PASS', rules: [], comments: '', action: '' },
    { id: 6, setupId: 3, at: '2026-08-24T16:39', batch: 'QC-20260824-1637', source: 'Manual', value: 120, status: 'PASS', rules: [], comments: '', action: '' },
    { id: 7, setupId: 3, at: '2026-08-24T16:40', batch: 'QC-20260824-1639', source: 'Manual', value: 99.5, status: 'FAIL', rules: ['1-3s', '1-2s'], comments: 'Low control', action: 'Fresh control vial opened and rerun' },
    { id: 8, setupId: 3, at: '2026-08-24T16:47', batch: 'QC-20260824-1645', source: 'Manual', value: 112, status: 'PASS', rules: [], comments: 'Rerun after fresh vial', action: '' },
  ],
  cals: [
    {
      id: 1, analyzer: 'HIT1', key: '4509:003006', at: '2026-10-20T09:10', type: 'Routine', status: 'PASS', calLot: 'CAL-CR-2610', reagentLot: 'RG-CR-1188',
      nextDue: '2026-12-20', expiry: '2027-02-28', by: 'Ali Raza', verifiedBy: 'Dr. Sana', remarks: '',
      points: [
        { name: 'Point 1', expected: 0.5, observed: 0.52, deviation: 0.02, limit: 0.05, status: 'PASS' },
        { name: 'Point 2', expected: 4, observed: 3.96, deviation: 0.04, limit: 0.2, status: 'PASS' },
      ],
    },
    {
      id: 2, analyzer: 'AN-00001', key: '809:003004', at: '2026-09-01T10:00', type: '2 Point', status: 'PASS', calLot: 'CAL-BUN-0901', reagentLot: 'RG-BUN-334',
      nextDue: '2026-10-01', expiry: '2027-01-31', by: 'Hamza', verifiedBy: '', remarks: 'Next calibration is overdue',
      points: [
        { name: 'Point 1', expected: 20, observed: 20.4, deviation: 0.4, limit: 1, status: 'PASS' },
        { name: 'Point 2', expected: 150, observed: 148.5, deviation: 1.5, limit: 3, status: 'PASS' },
      ],
    },
  ],
}

const ICONS = {
  chart: ['M4 4v16h16', 'M7 15l4-5 3 3 5-7'],
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3', 'M7.5 15h9'],
  sliders: ['M4 6h10', 'M18 6h2', 'M4 12h4', 'M12 12h8', 'M4 18h12', 'M20 18h0', 'M16 4v4', 'M10 10v4', 'M18 16v4'],
  gauge: ['M4 15a8 8 0 1 1 16 0', 'M12 15l4-5', 'M3 19h18'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  plus: ['M12 5v14', 'M5 12h14'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  play: ['M7 4l13 8-13 8z'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  history: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-8L4 10', 'M12 8v4l3 2'],
  download: ['M12 4v11', 'M7 10l5 5 5-5', 'M4 20h16'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export {
  PAGE, TAGS, COUNTERS, ECG, STATS, CONTEXT, TABS, SETUP, LEVELS, FREQUENCIES, RULES, CONFIGURED, RUN, SOURCES, RECENT, LJ, POINT_OPTIONS,
  CAL, CAL_TYPES, CAL_STATUSES, CAL_HISTORY, AUDIT, ALERT, MSG, STORE, ANALYZERS, TESTS, SEED, ICONS,
}
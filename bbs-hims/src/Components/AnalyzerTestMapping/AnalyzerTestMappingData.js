/* Analyzer Test Mapping (L.M.S > LIMS Setup > Analyzer Test Mapping) */
const PAGE = {
  eyebrow: 'L.M.S · LIMS · ANALYZER MAPPING',
  title: 'Analyzer Test Mapping',
  subtitle: 'Map analyzer test codes to HIMS tests and parameters.',
}

/* Header counters: mappings added (by created date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const TOOLBAR = [
  { key: 'new', label: 'New', icon: 'plus' },
  { key: 'refresh', label: 'Refresh', icon: 'refresh' },
  { key: 'save', label: 'Save Mapping', icon: 'save', primary: true },
]

const TOP = {
  analyzer: 'Analyzer *',
  analyzerPick: 'Select Analyzer',
  test: 'HIMS Test *',
  testPick: 'Select HIMS Test',
  param: 'HIMS Parameter *',
  paramPick: 'Select HIMS Parameter',
  paramFirst: 'Select HIMS Test first',
  status: 'Status',
}

const STATUSES = ['Active', 'Inactive']
const RESULT_TYPES = ['NUMERIC', 'TEXT']

const MACHINE = {
  title: 'Machine Code',
  code: 'Machine Test Code *',
  codeHint: 'GLU',
  name: 'Machine Test Name',
  type: 'Result Type',
  unit: 'Machine Unit',
  unitHint: 'mg/dL',
}

const RULE = {
  title: 'Mapping Rule',
  /* Example line: {code} and {value} are shown in bold */
  before: 'Example: machine sends',
  code: 'GLU',
  value: '96',
  after: 'Mapping resolves GLU → HIMS Glucose → Glucose parameter.',
  current: 'Current mapping:',
  /* Live preview of the form: GLU → Glucose → Glucose */
  preview: '{code} → {test} → {param}',
}

const LIST = {
  title: 'Existing Mappings',
  count: '{n} Mappings',
  columns: ['Machine', 'Machine Test Code', 'Machine Test Name', 'HIMS Test', 'Parameter', 'Unit', 'Type', 'Status', 'Action'],
  noAnalyzer: 'Select an analyzer.',
  empty: 'No test mapped for this analyzer yet.',
  edit: 'Edit',
}

const MSG = {
  required: 'Analyzer, HIMS Test, Parameter and Machine Test Code are required.',
  codeTaken: 'Machine Test Code {code} is already mapped on {analyzer}.',
  saved: 'Mapping {code} saved',
  updated: 'Mapping {code} updated',
  loaded: 'Mapping {code} loaded for editing',
  refreshed: 'Mappings refreshed',
  cleared: 'New mapping',
}

/* Mappings are kept in the browser */
const STORE = 'hims_lims_analyzer_mappings'

/* Registered analyzers (from Analyzer Interface Setup) */
const ANALYZERS = [
  { code: 'C14', name: 'C14' },
  { code: 'HIT1', name: 'HIT1' },
  { code: 'HIT2', name: 'HIT2' },
  { code: 'AN-00001', name: 'Mindray BS-240' },
  { code: 'SYSMEX-XN1000', name: 'Sysmex XN-1000' },
]

/* HIMS tests with their parameters (code, name, unit) */
const TESTS = [
  { ser: '4534', name: 'Alpha Fetoprotein', params: [{ code: '003265', name: 'Alpha Fetoprotein', unit: 'ng/mL' }] },
  { ser: '4513', name: 'Amylase Serum', params: [{ code: '003043', name: 'Amylase Serum', unit: 'U/l' }] },
  {
    ser: '4538', name: 'ANA PROFILE', params: [
      { code: '002227', name: 'ANA', unit: 'Au/ml' },
      { code: '003132', name: 'AMA', unit: '' },
      { code: '003134', name: 'ASMA', unit: '' },
    ],
  },
  { ser: '4528', name: 'ANTI dsDNA (IgG) by ECLIA Method', params: [{ code: '004620', name: 'ANTI dsDNA (IgG) by ECLIA Method', unit: 'IU/mL' }] },
  { ser: '809', name: 'Blood Urea Nitrogen (BUN)', params: [{ code: '003004', name: 'BUN', unit: 'mg/dL' }] },
  { ser: '4527', name: 'CA 15-3', params: [{ code: '003352', name: 'CA 15-3', unit: 'U/mL' }] },
  { ser: '4524', name: 'CA-125', params: [{ code: '003278', name: 'CA-125', unit: 'U/mL' }] },
  { ser: '4529', name: 'CA19-9', params: [{ code: '006189', name: 'CA19-9', unit: 'U/mL' }] },
  { ser: '4514', name: 'Calcium Serum', params: [{ code: '003056', name: 'Calcium Serum', unit: 'mg/dL' }] },
  {
    ser: '806', name: 'CBC Profile', params: [
      { code: '002001', name: 'Hemoglobin', unit: 'g/dL' },
      { code: '002002', name: 'WBC Count', unit: '10^3/uL' },
      { code: '002003', name: 'RBC Count', unit: '10^6/uL' },
      { code: '002004', name: 'Platelet Count', unit: '10^3/uL' },
      { code: '002024', name: 'Basophils', unit: '%' },
    ],
  },
  { ser: '4523', name: 'CEA', params: [{ code: '003277', name: 'CEA', unit: 'ng/mL' }] },
  { ser: '4512', name: 'CPK/CK', params: [{ code: '003061', name: 'CPK/CK', unit: 'U/L' }] },
  { ser: '4531', name: 'CPK\\CK', params: [{ code: '003062', name: 'CPK\\CK', unit: 'U/L' }] },
  { ser: '4509', name: 'Creatinine', params: [{ code: '003005', name: 'Creatinine', unit: 'mg/dL' }] },
  { ser: '4517', name: 'CRP (C-Reactive Protein)', params: [{ code: '003090', name: 'CRP', unit: 'mg/L' }] },
  { ser: '4501', name: 'Glucose', params: [{ code: '003001', name: 'Glucose', unit: 'mg/dL' }] },
]

/* Saved mappings: empty, the same as the old site */
const MAPPINGS = []

const ICONS = {
  plus: ['M12 5v14', 'M5 12h14'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  code: ['M8 8l-4 4 4 4', 'M16 8l4 4-4 4', 'M14 5l-4 14'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  table: ['M3 5h18v14H3z', 'M3 10h18', 'M3 15h18', 'M9 5v14'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, TOOLBAR, TOP, STATUSES, RESULT_TYPES, MACHINE, RULE, LIST, MSG, STORE, ANALYZERS, TESTS, MAPPINGS, ICONS }
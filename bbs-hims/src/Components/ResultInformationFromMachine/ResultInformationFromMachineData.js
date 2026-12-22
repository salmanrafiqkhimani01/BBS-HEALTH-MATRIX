/* Lab Result Information From Machine (L.M.S > QC > Result Information From Machine) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · LIMS · ANALYZER INTERFACE',
  title: 'Lab Result Information From Machine',
  subtitle: 'Review analyzer results, map machine codes to HIMS parameters, hold Draft rows, and release reviewed results to the Technologist workflow.',
}

/* Small tags next to the subtitle */
const TAGS = [
  { label: 'Controlled Staging', icon: 'shield' },
  { label: 'Machine ↔ Tech', icon: 'swap' },
]

/* Header counters: result sets saved (by save date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as the other pages) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const TABS = [
  { key: 'results', label: 'Patient Machine Results', icon: 'tube' },
  { key: 'mapping', label: 'Machine Parameter Mapping', icon: 'link' },
]

/* ---------- Load Patient Sample ---------- */
const LOAD = {
  title: 'Load Patient Sample',
  sub: 'LAB No + HIMS Test + Analyzer identifies the result set.',
  labNo: 'LAB No',
  labNoHint: 'e.g. 26-08-101-0030',
  test: 'HIMS Test',
  testPick: 'Select Test',
  machine: 'Machine / Analyzer',
  machinePick: 'Select Machine / Analyzer',
  analyzerId: 'Analyzer ID',
  optional: 'Optional',
  analyzerIdHint: 'Instrument ID / Serial',
  load: 'Load Sample',
  fetch: 'Fetch Analyzer Result',
  patient: 'Patient',
  mrNo: 'MR No',
  ageSex: 'Age / Gender',
  collected: 'Collected',
}

/* Status badge on the Load Patient Sample card */
const BADGE = {
  READY: 'READY',
  LOADED: 'SAMPLE LOADED',
  FETCHED: 'RESULT FETCHED',
}

/* Stat cards (tone = colour) */
const STATS = [
  { key: 'params', label: 'Parameters', icon: 'listCheck', tone: 'navy' },
  { key: 'results', label: 'Machine Results', icon: 'chip', tone: 'navy' },
  { key: 'released', label: 'Released', icon: 'checkCircle', tone: 'green' },
  { key: 'draft', label: 'Draft / Hold', icon: 'pause', tone: 'amber' },
  { key: 'unmapped', label: 'Unmapped Codes', icon: 'unlink', tone: 'red' },
]

/* ---------- Analyzer Result Review ---------- */
const REVIEW = {
  title: 'Analyzer Result Review',
  sub: 'Load a sample, then fetch analyzer results.',
  legendDraft: 'Draft/Hold = hidden from Tech',
  legendReleased: 'Released = visible to Tech',
  columns: ['#', 'HIMS Parameter', 'Machine Code', 'Machine Result', 'Unit', 'Reference Range', 'Flag', 'Status', 'Source / Time'],
  empty: 'No backend-defined parameter rows were returned.',
  notMapped: 'Not mapped',
  unmappedParam: 'Unmapped machine code',
  remarks: 'Machine Result Remarks',
  remarksHint: 'Optional analyzer/result handling remarks',
  infoTitle: 'Release to Technologist is not Tech Verify.',
  infoText: 'It only exposes reviewed analyzer rows to the existing Technologist screen. Technologist verification and Pathologist signing remain unchanged.',
  saveDraft: 'Save Draft',
  hold: 'Hold',
  release: 'Release to Technologist',
  clear: 'Clear',
}

/* Row status labels */
const ROW_STATUS = {
  NO_RESULT: 'NO RESULT',
  FETCHED: 'FETCHED',
  DRAFT: 'DRAFT',
  HOLD: 'HOLD',
  RELEASED: 'RELEASED',
  UNMAPPED: 'UNMAPPED',
}

/* Flag labels (L = below range, H = above range, N = normal) */
const FLAGS = { L: 'LOW', H: 'HIGH', N: 'NORMAL' }

/* ---------- Machine Parameter Mapping tab ---------- */
const MAPPING = {
  title: 'Machine → HIMS Parameter',
  sub: 'Map each analyzer code to the exact backend-defined HIMS test parameter.',
  badge: 'MASTER MAPPING',
  editing: 'EDITING',
  machine: 'Machine / Analyzer',
  machinePick: 'Select Machine / Analyzer',
  code: 'Machine Test Code',
  codeHint: 'e.g. GPT, CREA-1, GLUC',
  name: 'Machine Test Name',
  nameHint: 'Optional machine display name',
  test: 'HIMS Test',
  testPick: 'Select Test',
  param: 'HIMS Parameter',
  paramPick: 'Select Parameter',
  resultType: 'Result Type',
  unit: 'Machine Unit',
  unitHint: 'e.g. mg/dL',
  optional: 'Optional',
  active: 'Active',
  save: 'Save Mapping',
  update: 'Update Mapping',
  clear: 'Clear',
  examples: 'Examples from analyzer interfaces',
  exNote: 'Aliases are maintained here in database mapping; do not hard-code them in the patient screen.',
  listTitle: 'Defined Machine Mappings',
  listSub: 'Select a machine to review its current analyzer-code mappings.',
  columns: ['Machine Code', 'HIMS Test', 'HIMS Parameter', 'Unit', 'Status'],
  pickMachine: 'Select Machine/Analyzer.',
  empty: 'No mapping defined for this machine.',
  rowHint: 'Click to edit this mapping',
  activeTag: 'ACTIVE',
  inactiveTag: 'INACTIVE',
}

const RESULT_TYPES = ['Numeric', 'Text']

/* Example chips: machine code → HIMS code */
const EXAMPLES = ['GLUC → GLUC', 'CREA-1 → CREA', 'GPT → ALT', 'GOT → AST']

/* Popup messages (title + text). icon: alert or question */
const MSG = {
  labNo: { title: 'LAB No', text: 'Enter LAB No.' },
  test: { title: 'HIMS Test', text: 'Select HIMS Test.' },
  notFound: { title: 'Sample Not Found', text: 'No sample found for LAB No {lab}.' },
  notOrdered: { title: 'Test Not Ordered', text: '{test} is not ordered on LAB No {lab}.' },
  required: { title: 'Required', text: 'Load a sample and select Machine/Analyzer first.' },
  noResult: { title: 'No Machine Result', text: 'Fetch analyzer results first.' },
  holdAsk: { title: 'Hold Machine Result?', text: 'Draft rows will remain hidden from the Technologist screen.', ok: 'Yes, Hold', tone: 'amber', icon: 'alert' },
  releaseAsk: { title: 'Release to Technologist?', text: 'Reviewed analyzer values will become visible on the Technologist result screen. This does not Tech-Verify the test.', ok: 'Release', tone: 'navy', icon: 'question' },
  clearAsk: { title: 'Clear Screen?', text: 'The loaded sample and fetched rows will be cleared from the screen. Saved results are kept.', ok: 'Yes, Clear', tone: 'navy', icon: 'question' },
  mapRequired: { title: 'Required', text: 'Machine, Machine Test Code, HIMS Test and HIMS Parameter are required.' },
  mapDuplicate: { title: 'Duplicate Code', text: 'Code {code} is already mapped on {analyzer}.' },
  loaded: 'LAB No {lab} loaded · {n} parameter(s)',
  fetched: '{n} machine result(s) received from {analyzer}',
  fetchedNone: 'No analyzer result found for this sample on {analyzer}',
  draftSaved: 'Draft saved · hidden from Technologist',
  held: 'Machine result put on Hold',
  released: '{n} result(s) released to Technologist',
  cleared: 'Screen cleared',
  mapSaved: 'Mapping {code} saved',
  mapUpdated: 'Mapping {code} updated',
  mapLoaded: 'Mapping {code} loaded for edit',
}

const ALERT = { ok: 'OK', cancel: 'Cancel' }

/* Saved result sets and mappings are kept in the browser */
const STORE = 'hims_lims_machine_results'

/* Analyzers (same as Analyzer Interface Setup) */
const ANALYZERS = [
  { code: 'C14', label: 'C14 (C14)' },
  { code: 'HIT1', label: 'HIT1 (HIT1)' },
  { code: 'HIT2', label: 'HIT2 (HIT2)' },
  { code: 'AN-00001', label: 'Mindray BS-240 (AN-00001 · Mindray · BS-240)' },
  { code: 'SYSMEX-XN1000', label: 'Sysmex XN-1000 (SYSMEX-XN1000 · Sysmex · XN-1000)' },
]

/* HIMS tests (SER code - name) */
const TESTS = [
  { code: '4534', name: 'Alpha Fetoprotein' },
  { code: '4513', name: 'Amylase Serum' },
  { code: '4538', name: 'ANA PROFILE' },
  { code: '4528', name: 'ANTI dsDNA (IgG) by ECLIA Method' },
  { code: '809', name: 'Blood Urea Nitrogen (BUN)' },
  { code: '4527', name: 'CA 15-3' },
  { code: '4524', name: 'CA-125' },
  { code: '4529', name: 'CA19-9' },
  { code: '4514', name: 'Calcium Serum' },
  { code: '806', name: 'CBC Profile' },
  { code: '4523', name: 'CEA' },
  { code: '4512', name: 'CPK/CK' },
  { code: '4531', name: 'CPK\\CK' },
  { code: '4509', name: 'Creatinine' },
  { code: '4517', name: 'CRP (C-Reactive Protein)' },
  { code: '4505', name: 'D-Dimer' },
  { code: '4541', name: 'Lipid Profile' },
  { code: '4510', name: 'Urea' },
]

/* Parameters of each test (key = test SER code). Tests with no entry return no rows. */
const PARAMS = {
  4534: [{ code: '003265', name: 'Alpha Fetoprotein', unit: 'ng/mL', low: 0, high: 10 }],
  4513: [{ code: '003043', name: 'Amylase Serum', unit: 'U/l', low: 28, high: 100 }],
  809: [{ code: '003004', name: 'BUN', unit: 'mg/dl', low: 7, high: 20 }],
  4514: [{ code: '003056', name: 'Calcium Serum', unit: 'mg/dl', low: 8.5, high: 10.5 }],
  806: [
    { code: '002001', name: 'Hemoglobin', unit: 'g/dL', low: 12, high: 16 },
    { code: '002002', name: 'WBC Count', unit: '10^3/uL', low: 4, high: 11 },
    { code: '002003', name: 'Platelet Count', unit: '10^3/uL', low: 150, high: 450 },
    { code: '002004', name: 'RBC Count', unit: '10^6/uL', low: 4.2, high: 5.4 },
    { code: '002005', name: 'Hematocrit (HCT)', unit: '%', low: 36, high: 46 },
  ],
  4509: [{ code: '003006', name: 'Creatinine', unit: 'mg/dl', low: 0.6, high: 1.2 }],
  4517: [{ code: '003070', name: 'CRP', unit: 'mg/L', low: 0, high: 5 }],
  4505: [{ code: '003090', name: 'D-Dimer', unit: 'ug/mL FEU', low: 0, high: 0.5 }],
  4541: [
    { code: '003020', name: 'Cholesterol', unit: 'mg/dl', low: 0, high: 200 },
    { code: '003021', name: 'Triglycerides', unit: 'mg/dl', low: 0, high: 150 },
    { code: '003022', name: 'HDL Cholesterol', unit: 'mg/dl', low: 40, high: 60 },
    { code: '003023', name: 'LDL Cholesterol', unit: 'mg/dl', low: 0, high: 130 },
  ],
  4510: [{ code: '003005', name: 'Urea', unit: 'mg/dl', low: 15, high: 45 }],
}

/* Booked samples (LAB No → patient + ordered tests) */
const SAMPLES = [
  { lab: '26-08-101-0030', patient: 'Ahmed Khan', mr: 'MR-000245', ageSex: '42 Y / Male', collected: '2026-11-05T09:20', tests: ['4513', '4509', '806'] },
  { lab: '26-08-101-0031', patient: 'Fatima Bibi', mr: 'MR-000312', ageSex: '35 Y / Female', collected: '2026-11-05T09:45', tests: ['809', '4517', '4541'] },
  { lab: '26-08-101-0032', patient: 'Usman Ali', mr: 'MR-000418', ageSex: '58 Y / Male', collected: '2026-11-05T10:05', tests: ['4514', '4510', '4534'] },
]

/* Raw results sent by the analyzers (machine code + value) */
const MACHINE_DATA = [
  { lab: '26-08-101-0030', analyzer: 'AN-00001', code: 'AMY', value: 132, at: '2026-11-05T10:12' },
  { lab: '26-08-101-0030', analyzer: 'HIT1', code: 'CREA', value: 1.4, at: '2026-11-05T10:18' },
  { lab: '26-08-101-0030', analyzer: 'SYSMEX-XN1000', code: 'HGB', value: 11.2, at: '2026-11-05T09:58' },
  { lab: '26-08-101-0030', analyzer: 'SYSMEX-XN1000', code: 'WBC', value: 7.8, at: '2026-11-05T09:58' },
  { lab: '26-08-101-0030', analyzer: 'SYSMEX-XN1000', code: 'PLT', value: 245, at: '2026-11-05T09:58' },
  { lab: '26-08-101-0030', analyzer: 'SYSMEX-XN1000', code: 'RBC', value: 4.1, at: '2026-11-05T09:58' },
  { lab: '26-08-101-0030', analyzer: 'SYSMEX-XN1000', code: 'HCT', value: 34.5, at: '2026-11-05T09:58' },
  { lab: '26-08-101-0031', analyzer: 'AN-00001', code: 'BUN', value: 18, at: '2026-11-05T10:30' },
  { lab: '26-08-101-0031', analyzer: 'AN-00001', code: 'CRP', value: 12.6, at: '2026-11-05T10:31' },
  { lab: '26-08-101-0031', analyzer: 'HIT2', code: 'CHOL', value: 214, at: '2026-11-05T10:40' },
  { lab: '26-08-101-0031', analyzer: 'HIT2', code: 'TG', value: 160, at: '2026-11-05T10:40' },
  { lab: '26-08-101-0031', analyzer: 'HIT2', code: 'HDL', value: 42, at: '2026-11-05T10:40' },
  { lab: '26-08-101-0031', analyzer: 'HIT2', code: 'LDL', value: 140, at: '2026-11-05T10:40' },
  { lab: '26-08-101-0032', analyzer: 'C14', code: 'CA', value: 9.1, at: '2026-11-05T10:50' },
  { lab: '26-08-101-0032', analyzer: 'HIT1', code: 'UREA', value: 52, at: '2026-11-05T10:55' },
  { lab: '26-08-101-0032', analyzer: 'HIT1', code: 'AFP', value: 3.2, at: '2026-11-05T10:56' },
]

/* Starting data: machine code → HIMS parameter (HCT and LDL are left unmapped on purpose) */
const SEED = {
  mappings: [
    { id: 1, analyzer: 'AN-00001', code: 'AMY', test: '4513', param: '003043', name: '', resultType: 'Numeric', unit: '', active: true },
    { id: 2, analyzer: 'AN-00001', code: 'BUN', test: '809', param: '003004', name: '', resultType: 'Numeric', unit: '', active: true },
    { id: 3, analyzer: 'AN-00001', code: 'CRP', test: '4517', param: '003070', name: '', resultType: 'Numeric', unit: '', active: true },
    { id: 4, analyzer: 'HIT1', code: 'CREA', test: '4509', param: '003006', name: '', resultType: 'Numeric', unit: '', active: true },
    { id: 5, analyzer: 'HIT1', code: 'UREA', test: '4510', param: '003005', name: '', resultType: 'Numeric', unit: '', active: true },
    { id: 6, analyzer: 'HIT1', code: 'AFP', test: '4534', param: '003265', name: '', resultType: 'Numeric', unit: '', active: true },
    { id: 7, analyzer: 'C14', code: 'CREA', test: '4509', param: '003006', name: '', resultType: 'Numeric', unit: '', active: true },
    { id: 8, analyzer: 'C14', code: 'CA', test: '4514', param: '003056', name: '', resultType: 'Numeric', unit: '', active: true },
    { id: 9, analyzer: 'HIT2', code: 'CHOL', test: '4541', param: '003020', name: '', resultType: 'Numeric', unit: '', active: true },
    { id: 10, analyzer: 'HIT2', code: 'TG', test: '4541', param: '003021', name: '', resultType: 'Numeric', unit: '', active: true },
    { id: 11, analyzer: 'HIT2', code: 'HDL', test: '4541', param: '003022', name: '', resultType: 'Numeric', unit: '', active: true },
    { id: 12, analyzer: 'SYSMEX-XN1000', code: 'HGB', test: '806', param: '002001', name: '', resultType: 'Numeric', unit: '', active: true },
    { id: 13, analyzer: 'SYSMEX-XN1000', code: 'WBC', test: '806', param: '002002', name: '', resultType: 'Numeric', unit: '', active: true },
    { id: 14, analyzer: 'SYSMEX-XN1000', code: 'PLT', test: '806', param: '002003', name: '', resultType: 'Numeric', unit: '', active: true },
    { id: 15, analyzer: 'SYSMEX-XN1000', code: 'RBC', test: '806', param: '002004', name: '', resultType: 'Numeric', unit: '', active: true },
  ],
  sets: {},
}

const ICONS = {
  branch: ['M6 3v12', 'M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M18 9a9 9 0 0 1-9 9'],
  nodes: ['M5 5h4v4H5z', 'M15 5h4v4h-4z', 'M10 15h4v4h-4z', 'M9 7h6', 'M7 9l4 6', 'M17 9l-4 6'],
  chip: ['M7 7h10v10H7z', 'M10 10h4v4h-4z', 'M9 3v4', 'M15 3v4', 'M9 17v4', 'M15 17v4', 'M3 9h4', 'M3 15h4', 'M17 9h4', 'M17 15h4'],
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  swap: ['M4 8h14', 'M15 5l3 3-3 3', 'M20 16H6', 'M9 13l-3 3 3 3'],
  tube: ['M9 3h6', 'M10 3v14a2 2 0 0 0 4 0V3', 'M10 11h4'],
  link: ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
  unlink: ['M15 9l3-3a3 3 0 0 0-4.2-4.2L11 4.6', 'M9 15l-3 3a3 3 0 0 0 4.2 4.2L13 19.4', 'M4 4l16 16'],
  barcode: ['M4 5v14', 'M7 5v14', 'M11 5v14', 'M14 5v14', 'M17 5v14', 'M20 5v14'],
  table: ['M4 4h16v16H4z', 'M4 10h16', 'M4 15h16', 'M10 4v16'],
  listCheck: ['M11 6h9', 'M11 12h9', 'M11 18h9', 'M3 6l1.5 1.5L7 5', 'M3 12l1.5 1.5L7 11', 'M3 18l1.5 1.5L7 17'],
  pause: ['M8 5v14', 'M16 5v14'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  refresh: ['M20 11a8 8 0 0 0-14.5-4.5L4 8', 'M4 4v4h4', 'M4 13a8 8 0 0 0 14.5 4.5L20 16', 'M20 20v-4h-4'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  send: ['M21 3L10 14', 'M21 3l-7 18-4-7-7-4z'],
  eraser: ['M7 21h13', 'M5 15l9-9 5 5-8 8H8z', 'M10 10l5 5'],
  plus: ['M12 5v14', 'M5 12h14'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  question: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6', 'M12 17h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export {
  PAGE, TAGS, COUNTERS, ECG, TABS, LOAD, BADGE, STATS, REVIEW, ROW_STATUS, FLAGS, MAPPING, MSG, ALERT, STORE,
  ANALYZERS, TESTS, PARAMS, SAMPLES, MACHINE_DATA, SEED, ICONS, RESULT_TYPES, EXAMPLES,
}
/* Test Parameter & Reference Range Master (L.M.S > LIMS Setup > Lab Parameter Master) */
const PAGE = {
  eyebrow: 'L.M.S · LIMS',
  title: 'Test Parameter & Reference Range Master',
  subtitle: 'Test parameters, groups, Kit / Method / Analyzer setup, and age / gender specific reference ranges.',
  badge: 'Reference Master',
}

/* Header counters: master records added (by created date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const TABS = [
  { key: 'groups', label: 'Parameter Groups', icon: 'layers' },
  { key: 'params', label: 'Parameters', icon: 'list' },
  { key: 'mapping', label: 'Test Mapping', icon: 'link' },
  { key: 'kit', label: 'Kit / Method / Analyzer', icon: 'flask' },
  { key: 'ranges', label: 'Reference Ranges', icon: 'sliders' },
]

const GENDERS = ['All', 'Male', 'Female']
const AGE_UNITS = ['Years', 'Months', 'Weeks', 'Days']
const RESULT_TYPES = ['Numeric', 'Text']

/* ---------- Parameter Groups tab ---------- */
const GROUP = {
  title: 'Parameter Group',
  sub: 'Example: RBC Parameters, WBC Parameters, Platelet Parameters.',
  code: 'Group Code',
  name: 'Group Name',
  dept: 'Department Code',
  order: 'Display Order',
  active: 'Active',
  save: 'Save Group',
  clear: 'Clear',
  listTitle: 'Defined Groups',
  columns: ['Code', 'Name', 'Dept', 'Order', 'Status', ''],
  empty: 'No parameter group defined.',
}

/* ---------- Parameters tab ---------- */
const PARAM = {
  title: 'Parameter Master',
  sub: 'Reusable laboratory parameter definition.',
  code: 'Parameter Code',
  name: 'Parameter Name',
  unit: 'Default Unit',
  type: 'Result Type',
  decimals: 'Decimal Places',
  active: 'Active',
  save: 'Save Parameter',
  clear: 'Clear',
  listTitle: 'Parameter List',
  listSub: 'Imported legacy + manually maintained parameters.',
  search: 'Search...',
  columns: ['Code', 'Parameter', 'Unit', 'Type', 'Source', ''],
  empty: 'No parameter found.',
  manual: 'MANUAL',
}

/* ---------- Test Mapping tab ---------- */
const MAPPING = {
  title: 'Test → Parameter Mapping',
  sub: "Select one HIMS test. Normal view will show only that test's own configured parameters and groups.",
  test: 'HIMS Test',
  testHint: 'Search HIMS Test...',
  badgeEmpty: 'Select Test',
  badgeTest: 'Group / Profile',
  selected: 'Selected HIMS Test',
  noTest: 'No test selected',
  noTestSub: 'Choose a test to load its own parameter setup.',
  testSub: 'SER_CODE {ser} · Department {dept}',
  parameters: 'Parameters',
  groups: 'Groups',
  formTitle: 'Configured Parameter',
  formSubEmpty: 'Select a HIMS test first.',
  formSub: 'Only parameters already belonging to the selected HIMS test are shown.',
  addTitle: 'Add Parameter to Selected Test',
  addSub: 'Choose a new parameter only for this selected HIMS test.',
  addBtn: 'Add Parameter to Test',
  addMode: 'Add Mode',
  addModeText: 'Choose one new parameter for this selected HIMS test.',
  param: 'Parameter',
  group: 'Parameter Group',
  pickFirst: 'Select HIMS Test First',
  paramHint: 'Search configured parameter...',
  paramAddHint: 'Search / select parameter...',
  groupHint: 'Search / select parameter group...',
  paramHelp: 'Only selected test parameters are shown.',
  paramAddHelp: 'Only parameters not already mapped to this HIMS test are shown.',
  groupHelp: 'Only groups already used by the selected test are shown.',
  groupAddHelp: 'Groups are limited to compatible groups for the selected test.',
  order: 'Display Order',
  print: 'Print / Show',
  required: 'Required',
  active: 'Active',
  save: 'Save Mapping',
  add: 'Add Mapping',
  clear: 'Clear',
  cancelAdd: 'Cancel Add',
  listTitle: 'Mapped Parameters',
  listSubEmpty: 'Select a test.',
  listSub: '{n} parameter(s) configured for {test}.',
  columns: ['#', 'Group', 'Code', 'Parameter', 'Unit', 'Required', 'Status', ''],
  emptyNoTest: 'Select a HIMS test.',
  empty: 'No parameter mapped to this test yet.',
}

/* ---------- Kit / Method / Analyzer tab ---------- */
const PROFILE = {
  title: 'Kit / Method / Analyzer Profile',
  sub: 'One profile represents one approved analytical setup. Fill the actual Kit / Method / Analyzer identifiers used by the laboratory.',
  fields: [
    { key: 'code', label: 'Profile Code' },
    { key: 'name', label: 'Profile Name' },
    { key: 'kitCode', label: 'Kit Code' },
    { key: 'kitName', label: 'Kit Name' },
    { key: 'methodCode', label: 'Method Code' },
    { key: 'methodName', label: 'Method Name' },
    { key: 'analyzer', label: 'Analyzer ID' },
    { key: 'machine', label: 'Machine Name' },
  ],
  priority: 'Priority',
  active: 'Active',
  save: 'Save Analytical Profile',
  clear: 'Clear',
  listTitle: 'Defined Analytical Profiles',
  listSub: 'Profiles used to select kit/method/analyzer-specific reference intervals.',
  columns: ['Profile', 'Kit', 'Method', 'Analyzer', 'Status', ''],
  empty: 'No analytical profile defined.',
}

const AMAP = {
  title: 'Map Analytical Profile to Test / Parameter',
  sub: 'Choose ALL PARAMETERS OF TEST when the same Kit/Method/Analyzer applies to the full test/profile. Choose a specific parameter only when that parameter uses a different analytical setup.',
  test: 'HIMS Test',
  scope: 'Parameter Scope',
  allParams: 'ALL PARAMETERS OF TEST',
  profile: 'Analytical Profile',
  profilePick: 'Select Analytical Profile...',
  isDefault: 'Default Profile',
  active: 'Active',
  save: 'Save Test Analytical Mapping',
  clear: 'Clear',
  columns: ['Parameter Scope', 'Profile', 'Kit', 'Method', 'Analyzer / Machine', 'Default', 'Status', ''],
  emptyNoTest: 'Select a test.',
  empty: 'No analytical profile mapped to this test.',
}

/* ---------- Reference Ranges tab ---------- */
const RANGE = {
  title: 'Age / Gender / Kit / Method / Analyzer Reference Range Master',
  sub: 'Exact medical values must be entered by the hospital laboratory/pathologist.',
  param: 'Parameter',
  paramPick: 'Select Parameter...',
  formTitle: 'Reference Definition',
  scope: 'Test Scope',
  scopeHint: 'Search HIMS Test / leave blank for All Tests',
  scopeHelp: 'All Tests = parameter default. Specific test = override.',
  profile: 'Kit / Method / Analyzer Profile',
  anyProfile: 'Any Profile / Generic',
  profileHelp: 'Any Profile = generic fallback. Select a profile when the reference interval depends on kit/method/analyzer.',
  gender: 'Gender',
  ageUnit: 'Age Unit',
  ageFrom: 'Age From',
  ageTo: 'Age To',
  unit: 'Unit',
  priority: 'Priority',
  low: 'Normal Low',
  high: 'Normal High',
  text: 'Reference Text',
  textHint: 'Optional: Negative / Non-reactive / display text',
  active: 'Active',
  save: 'Save Reference Range',
  clear: 'Clear',
  listTitle: 'Reference Rules',
  columns: ['Test', 'Kit / Method / Analyzer', 'Gender', 'Age', 'Unit', 'Range', 'Status', ''],
  allTests: 'All Tests',
  emptyNoParam: 'Select a parameter.',
  empty: 'No reference range defined for this parameter.',
}

const PREVIEW = {
  title: 'Patient Range Preview',
  sub: 'Use a real LAB No. Leave Analytical Profile blank for automatic analyzer/default resolution, or select one to test a specific kit/method.',
  lab: 'LAB No',
  test: 'Test',
  testHint: 'Search HIMS Test...',
  profile: 'Analytical Profile (Optional)',
  auto: 'Automatic / Default',
  resolve: 'Resolve Patient Range',
  patient: '{lab} · {name} · {gender} · Age {age} ({days} days)',
  columns: ['Group', 'Parameter', 'Gender', 'Age Days', 'Kit / Method / Analyzer', 'Unit', 'Reference Range', 'Source'],
  empty: 'Enter LAB No and select test.',
  noParams: 'No parameter is mapped to this test.',
  generic: 'Generic',
  notDefined: 'Not Defined',
  sources: { test: 'TEST OVERRIDE', param: 'PARAMETER DEFAULT', none: 'NO RANGE' },
}

/* Popup alert titles (same as the old site) */
const ALERT = {
  ok: 'OK',
  profile: 'Analytical Profile',
  amap: 'Analytical Mapping',
  range: 'Reference Range',
}

const MSG = {
  groupRequired: 'Group Code and Group Name are required.',
  groupTaken: 'Group Code {code} already exists.',
  groupSaved: 'Parameter group {code} saved',
  paramRequired: 'Parameter Code and Parameter Name are required.',
  paramTaken: 'Parameter Code {code} already exists.',
  paramSaved: 'Parameter {code} saved',
  selectTest: 'Select HIMS Test first.',
  mapRequired: 'Select Parameter and Parameter Group.',
  mapSaved: 'Mapping saved for {test}',
  mapAdded: '{param} added to {test}',
  profileRequired: 'Profile Code and Profile Name are required.',
  profileTaken: 'Profile Code {code} already exists.',
  profileSaved: 'Analytical profile {code} saved',
  amapRequired: 'Select HIMS Test and Analytical Profile.',
  amapTaken: 'This profile is already mapped to the same test / parameter scope.',
  amapSaved: 'Test analytical mapping saved',
  rangeParam: 'Select Parameter first.',
  rangeAge: 'Age From cannot be greater than Age To.',
  rangeValue: 'Enter Normal Low / Normal High or Reference Text.',
  rangeLowHigh: 'Normal Low cannot be greater than Normal High.',
  rangeSaved: 'Reference range saved',
  previewRequired: 'Enter LAB No and select Test.',
  labNotFound: 'LAB No {lab} not found.',
  loaded: 'Loaded for editing',
  noMatch: 'No results found',
}

/* All master data is kept in the browser */
const STORE = 'hims_lims_parameter_master'

/* HIMS lab tests (SER code + department) */
const TESTS = [
  { ser: '4534', name: 'Alpha Fetoprotein', dept: '32' },
  { ser: '4513', name: 'Amylase Serum', dept: '31' },
  { ser: '4538', name: 'ANA PROFILE', dept: '42' },
  { ser: '4528', name: 'ANTI dsDNA (IgG) by ECLIA Method', dept: '31' },
  { ser: '809', name: 'Blood Urea Nitrogen (BUN)', dept: '31' },
  { ser: '4527', name: 'CA 15-3', dept: '31' },
  { ser: '4540', name: 'CA-125', dept: '31' },
  { ser: '4501', name: 'Lipid Profile', dept: '31' },
]

/* Patients with a LAB No (used by Patient Range Preview). ageDays = age in days */
const LAB_PATIENTS = [
  { lab: 'LAB-2026-000001', name: 'Mr. ISMAIL', gender: 'Male', age: '20 Years', ageDays: 7300 },
  { lab: 'LAB-2026-000002', name: 'Ms. HIRA NAZ', gender: 'Female', age: '28 Years', ageDays: 10220 },
  { lab: 'LAB-2026-000003', name: 'Mr. MEHTA', gender: 'Male', age: '80 Years', ageDays: 29200 },
  { lab: 'LAB-2026-000004', name: 'Baby of SANA', gender: 'Female', age: '3 Months', ageDays: 90 },
]

/* Starting data (the same records as the old site) */
const IMPORT = 'JSMU_IMPORT'
const SEED = {
  groups: [
    { code: 'CBC-RBC', name: 'RBC Parameters', dept: '30', order: 1, active: true },
    { code: 'CBC-WBC', name: 'WBC / Differential Parameters', dept: '30', order: 2, active: true },
    { code: 'CBC-PLT', name: 'THROMBOCYTES', dept: '30', order: 3, active: true },
    { code: 'LIPID', name: 'Lipid Profile Parameters', dept: '31', order: 10, active: true },
    { code: 'GENERAL', name: 'General Parameters', dept: '', order: 999, active: true },
  ],
  params: [
    { code: '006187', name: '006187', unit: '', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '003035', name: 'Alkaline Phosphatase', unit: 'U/L', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '003265', name: 'Alpha Fetoprotein', unit: 'ng/mL', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '003132', name: 'AMA', unit: '', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '003043', name: 'Amylase Serum', unit: 'U/l', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '002227', name: 'ANA', unit: 'Au/ml', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '004620', name: 'ANTI dsDNA (IgG) by ECLIA Method', unit: 'IU/mL', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '003134', name: 'ASMA', unit: '', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '002127', name: 'Atypical Mononuclear Cell', unit: '%', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '006407', name: 'Band Cell', unit: '%', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '002024', name: 'Basophils', unit: '%', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '002123', name: 'Blast', unit: '%', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '003004', name: 'BUN', unit: 'mg/dL', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '003352', name: 'CA 15-3', unit: 'U/mL', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '003278', name: 'CA-125', unit: 'U/mL', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '006189', name: 'CA19-9', unit: 'U/mL', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '003056', name: 'Calcium Serum', unit: 'mg/dL', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '003277', name: 'CEA', unit: 'ng/mL', type: 'Numeric', decimals: '', active: true, source: IMPORT },
    { code: '003027', name: 'Cholesterol', unit: 'mg/dL', type: 'Numeric', decimals: '', active: true, source: IMPORT },
  ],
  mappings: [
    { id: 1, ser: '4534', param: '003265', group: 'GENERAL', order: 1, print: true, required: false, active: true },
    { id: 2, ser: '4513', param: '003043', group: 'GENERAL', order: 1, print: true, required: false, active: true },
    { id: 3, ser: '4538', param: '002227', group: 'GENERAL', order: 1, print: true, required: false, active: true },
    { id: 4, ser: '4538', param: '003132', group: 'GENERAL', order: 2, print: true, required: false, active: true },
    { id: 5, ser: '4538', param: '003134', group: 'GENERAL', order: 3, print: true, required: false, active: true },
    { id: 6, ser: '4528', param: '004620', group: 'GENERAL', order: 1, print: true, required: false, active: true },
    { id: 7, ser: '809', param: '003004', group: 'GENERAL', order: 1, print: true, required: false, active: true },
    { id: 8, ser: '4527', param: '003352', group: 'GENERAL', order: 1, print: true, required: false, active: true },
    { id: 9, ser: '4540', param: '003278', group: 'GENERAL', order: 1, print: true, required: false, active: true },
    { id: 10, ser: '4501', param: '003027', group: 'LIPID', order: 1, print: true, required: true, active: true },
  ],
  profiles: [
    {
      code: 'LIPID-KIT-A', name: 'Lipid Profile Kit A', kitCode: 'LPK-A', kitName: 'Test Lipid Kit A', methodCode: '', methodName: '',
      analyzer: '', machine: '', priority: 100, active: true,
    },
  ],
  amaps: [],
  ranges: [],
}

const ICONS = {
  layers: ['M12 3l9 5-9 5-9-5z', 'M3 13l9 5 9-5', 'M3 17l9 5 9-5'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  link: ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3', 'M7.5 15h9'],
  sliders: ['M4 6h10', 'M18 6h2', 'M4 12h4', 'M12 12h8', 'M4 18h12', 'M20 18h0', 'M16 4v4', 'M10 10v4', 'M18 16v4'],
  tube: ['M8 3h8', 'M9 3v13a3 3 0 0 0 6 0V3', 'M9 10h6'],
  plus: ['M12 5v14', 'M5 12h14'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  chevronDown: ['M6 9l6 6 6-6'],
  chevronUp: ['M6 15l6-6 6 6'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  target: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export {
  PAGE, COUNTERS, ECG, TABS, GENDERS, AGE_UNITS, RESULT_TYPES, GROUP, PARAM, MAPPING, PROFILE, AMAP, RANGE, PREVIEW, ALERT, MSG,
  STORE, TESTS, LAB_PATIENTS, SEED, ICONS,
}
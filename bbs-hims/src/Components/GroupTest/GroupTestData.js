const PAGE = {
  eyebrow: 'LABORATORY · GROUP TEST SETUP',
  title: 'Group Test Setup',
}

const COUNTERS = [
  { key: 'total', label: 'GROUPS' },
  { key: 'active', label: 'ACTIVE' },
]

const FORM_TEXT = {
  title: 'Group Test Setup',
  editing: 'Editing:',
  addParam: 'Add',
  updateParam: 'Update',
  editParam: 'Edit parameter',
  removeParam: 'Remove parameter',
  noParams: 'No parameters added yet.',
  save: 'Save',
  update: 'Update',
  clear: 'Clear',
  print: 'Print',
  requiredNote: 'required',
}

const SECTIONS = {
  info: 'Group Test Information',
  params: 'Add Parameters / Tests In Group',
}

const DEPARTMENTS = ['Hematology', 'Biochemistry', 'Microbiology', 'Serology', 'Pathology']
const MAIN_TESTS = ['CBC', 'LFT', 'RFT', 'Lipid Profile', 'Urine D/R', 'Electrolytes']
const SPECIMENS = ['Blood', 'Serum', 'Plasma', 'Urine', 'Stool', 'CSF', 'Swab']
const REPORT_TYPES = ['Grouped', 'Single Page', 'Profile', 'Culture']
const MACHINES = ['Cobas c311', 'Sysmex XN-1000', 'Architect ci4100', 'Manual']
const RESULT_TYPES = ['Numeric', 'Text', 'Dropdown', 'Calculated', 'Positive / Negative']

const PARAMETERS = [
  { code: 'HB', name: 'Hemoglobin', unit: 'g/dL', resultType: 'Numeric', range: '13.0 - 17.0' },
  { code: 'WBC', name: 'WBC Count', unit: '10^3/uL', resultType: 'Numeric', range: '4.0 - 11.0' },
  { code: 'RBC', name: 'RBC Count', unit: '10^6/uL', resultType: 'Numeric', range: '4.5 - 5.9' },
  { code: 'PLT', name: 'Platelets', unit: 'Lakh/µL', resultType: 'Numeric', range: '1.50 - 4.00' },
  { code: 'MCV', name: 'MCV', unit: 'fL', resultType: 'Numeric', range: '80 - 100' },
  { code: 'MCH', name: 'MCH', unit: 'pg', resultType: 'Numeric', range: '27 - 33' },
  { code: 'MCHC', name: 'MCHC', unit: 'g/dL', resultType: 'Numeric', range: '32 - 36' },
  { code: 'GLU', name: 'Glucose', unit: 'mg/dL', resultType: 'Numeric', range: '70 - 110' },
  { code: 'UREA', name: 'Urea', unit: 'mg/dL', resultType: 'Numeric', range: '15 - 45' },
  { code: 'CREA', name: 'Creatinine', unit: 'mg/dL', resultType: 'Numeric', range: '0.6 - 1.3' },
  { code: 'ALT', name: 'SGPT / ALT', unit: 'U/L', resultType: 'Numeric', range: '0 - 40' },
  { code: 'AST', name: 'SGOT / AST', unit: 'U/L', resultType: 'Numeric', range: '0 - 40' },
  { code: 'HCT', name: 'Hematocrit', unit: '%', resultType: 'Numeric', range: '40 - 50' },
  { code: 'NEUT', name: 'Neutrophils', unit: '%', resultType: 'Numeric', range: '40 - 75' },
  { code: 'LYMPH', name: 'Lymphocytes', unit: '%', resultType: 'Numeric', range: '20 - 45' },
  { code: 'MONO', name: 'Monocytes', unit: '%', resultType: 'Numeric', range: '2 - 10' },
  { code: 'EOS', name: 'Eosinophils', unit: '%', resultType: 'Numeric', range: '1 - 6' },
  { code: 'ALP', name: 'Alkaline Phosphatase', unit: 'U/L', resultType: 'Numeric', range: '44 - 147' },
  { code: 'TBIL', name: 'Total Bilirubin', unit: 'mg/dL', resultType: 'Numeric', range: '0.1 - 1.2' },
  { code: 'DBIL', name: 'Direct Bilirubin', unit: 'mg/dL', resultType: 'Numeric', range: '0.0 - 0.3' },
  { code: 'TP', name: 'Total Protein', unit: 'g/dL', resultType: 'Numeric', range: '6.0 - 8.3' },
  { code: 'ALB', name: 'Albumin', unit: 'g/dL', resultType: 'Numeric', range: '3.5 - 5.0' },
  { code: 'GGT', name: 'GGT', unit: 'U/L', resultType: 'Numeric', range: '8 - 61' },
  { code: 'UA', name: 'Uric Acid', unit: 'mg/dL', resultType: 'Numeric', range: '3.5 - 7.2' },
  { code: 'NA', name: 'Sodium', unit: 'mmol/L', resultType: 'Numeric', range: '135 - 145' },
  { code: 'K', name: 'Potassium', unit: 'mmol/L', resultType: 'Numeric', range: '3.5 - 5.1' },
  { code: 'CL', name: 'Chloride', unit: 'mmol/L', resultType: 'Numeric', range: '98 - 107' },
]

const INFO_ROWS = [
  [
    { name: 'code', label: 'Group Code', type: 'text', placeholder: 'Auto / Manual' },
    { name: 'name', label: 'Group Test Name', type: 'text', placeholder: 'Enter group test name', required: true },
    { name: 'shortName', label: 'Short Name', type: 'text', placeholder: 'CBC / LFT / RFT' },
    { name: 'department', label: 'Department', placeholder: 'Select Department', options: DEPARTMENTS, required: true },
  ],
  [
    { name: 'mainTest', label: 'Main Test / Service', placeholder: 'Select Main Test', options: MAIN_TESTS, required: true },
    { name: 'specimen', label: 'Specimen', placeholder: 'Select Specimen', options: SPECIMENS },
    { name: 'reportType', label: 'Report Type', options: REPORT_TYPES },
    { name: 'sortOrder', label: 'Sort Order', type: 'number' },
    { name: 'active', label: 'Active', options: ['Yes', 'No'] },
  ],
  [
    { name: 'heading', label: 'Report Heading', type: 'text', placeholder: 'Report heading' },
    { name: 'machine', label: 'Machine / Analyzer', placeholder: 'Select Machine', options: MACHINES },
    { name: 'remarks', label: 'Remarks', type: 'text', placeholder: 'Enter remarks' },
  ],
]

const PARAM_FIELDS = [
  {
    name: 'code',
    label: 'Parameter / Test',
    placeholder: 'Select Parameter',
    options: PARAMETERS.map((p) => ({ value: p.code, label: p.name })),
    required: true,
  },
  { name: 'unit', label: 'Unit', type: 'text', placeholder: 'mg/dL, g/dL' },
  { name: 'resultType', label: 'Result Type', options: RESULT_TYPES },
  { name: 'range', label: 'Reference Range', type: 'text', placeholder: '70 - 100' },
  { name: 'order', label: 'Order', type: 'number' },
]

const EMPTY_FORM = {
  code: '',
  name: '',
  shortName: '',
  department: '',
  mainTest: '',
  specimen: '',
  reportType: 'Grouped',
  sortOrder: '1',
  active: 'Yes',
  heading: '',
  machine: '',
  remarks: '',
}

const EMPTY_PARAM = { code: '', unit: '', resultType: 'Numeric', range: '', order: '1' }

const pick = (codes) =>
  codes.map((code, i) => {
    const p = PARAMETERS.find((x) => x.code === code)
    return { ...p, id: i + 1, order: String(i + 1), print: 'Yes' }
  })

const SAMPLE_PARAMS = pick(['HB', 'WBC', 'PLT'])

const PARAM_COLUMNS = [
  'S.NO',
  'PARAMETER CODE',
  'PARAMETER NAME',
  'RESULT TYPE',
  'UNIT',
  'REFERENCE RANGE',
  'ORDER',
  'PRINT',
  'ACTION',
]

const LIST_TEXT = {
  title: 'Group Test List',
  section: 'Search Group Tests',
  hint: 'GROUPS',
  search: 'Search',
  active: 'Active',
  inactive: 'Inactive',
  editHint: 'Edit',
  viewHint: 'View parameters',
  deactivateHint: 'Deactivate',
  activateHint: 'Activate',
  empty: 'No group tests found.',
  showing: 'Showing',
  to: 'to',
  of: 'of',
  entries: 'entries',
  prev: 'Previous',
  next: 'Next',
}

const FILTERS = [
  { name: 'search', label: 'Search', type: 'text', placeholder: 'Code / Group Name / Short Name' },
  { name: 'department', label: 'Department', placeholder: 'All Departments', options: DEPARTMENTS },
  { name: 'reportType', label: 'Report Type', placeholder: 'All', options: REPORT_TYPES },
  { name: 'status', label: 'Status', placeholder: 'All', options: ['Active', 'Inactive'] },
]

const EMPTY_FILTERS = { search: '', department: '', reportType: '', status: '' }

const COLUMNS = [
  'S.NO',
  'GROUP CODE',
  'GROUP TEST NAME',
  'SHORT NAME',
  'DEPARTMENT',
  'MAIN TEST',
  'REPORT TYPE',
  'TOTAL PARAMETERS',
  'STATUS',
  'ACTION',
]

const VIEW_COLUMNS = ['S.NO', 'CODE', 'PARAMETER NAME', 'UNIT', 'REFERENCE RANGE']

const PAGE_SIZE = 10

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  isRequired: 'is required.',
  paramRequired: 'Please select a parameter.',
  paramDuplicate: 'This parameter is already added in this group.',
  noParams: 'Please add at least one parameter in the group.',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to save this group test?',
  updateMsg: 'Are you sure to update this group test?',
  deactivateTitle: 'Deactivate Group Test?',
  deactivateMsg: 'This group test will be marked inactive.',
  activateTitle: 'Activate Group Test?',
  activateMsg: 'This group test will be marked active.',
  nameLabel: 'GROUP TEST NAME',
  viewLabel: 'GROUP PARAMETERS',
  close: 'Close',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

const RECORDS = [
  {
    ...EMPTY_FORM,
    id: 1,
    code: 'CBC',
    name: 'Complete Blood Count',
    shortName: 'CBC',
    department: 'Hematology',
    mainTest: 'CBC',
    specimen: 'Blood',
    reportType: 'Grouped',
    machine: 'Sysmex XN-1000',
    params: pick(['HB', 'WBC', 'RBC', 'PLT', 'HCT', 'MCV', 'MCH', 'MCHC', 'NEUT', 'LYMPH', 'MONO', 'EOS']),
  },
  {
    ...EMPTY_FORM,
    id: 2,
    code: 'LFT',
    name: 'Liver Function Test',
    shortName: 'LFT',
    department: 'Biochemistry',
    mainTest: 'LFT',
    specimen: 'Serum',
    reportType: 'Profile',
    sortOrder: '2',
    machine: 'Cobas c311',
    params: pick(['TBIL', 'DBIL', 'ALT', 'AST', 'ALP', 'GGT', 'TP', 'ALB']),
  },
  {
    ...EMPTY_FORM,
    id: 3,
    code: 'RFT',
    name: 'Renal Function Test',
    shortName: 'RFT',
    department: 'Biochemistry',
    mainTest: 'RFT',
    specimen: 'Serum',
    reportType: 'Profile',
    sortOrder: '3',
    machine: 'Cobas c311',
    params: pick(['UREA', 'CREA', 'UA', 'NA', 'K', 'CL']),
  },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  flask: ['M9 3h6', 'M10 3v6L4.5 18.5A1.6 1.6 0 0 0 6 21h12a1.6 1.6 0 0 0 1.5-2.5L14 9V3', 'M7 15h10'],
  list: ['M8 6h12', 'M8 12h12', 'M8 18h12', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  plus: ['M12 5v14', 'M5 12h14'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  print: ['M7 9V3h10v6', 'M7 18H4v-7h16v7h-3', 'M7 14h10v7H7z'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13.5 6.5l4 4'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13', 'M10 11v6', 'M14 11v6'],
  undo: ['M9 14L4 9l5-5', 'M4 9h11a5 5 0 0 1 0 10h-3'],
  close: 'M6 6l12 12M18 6L6 18',
  chevLeft: 'M15 6l-6 6 6 6',
  chevRight: 'M9 6l6 6-6 6',
}

export {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  SECTIONS,
  INFO_ROWS,
  PARAM_FIELDS,
  PARAMETERS,
  EMPTY_FORM,
  EMPTY_PARAM,
  SAMPLE_PARAMS,
  PARAM_COLUMNS,
  LIST_TEXT,
  FILTERS,
  EMPTY_FILTERS,
  COLUMNS,
  VIEW_COLUMNS,
  PAGE_SIZE,
  DIALOG_TEXT,
  RECORDS,
  ICONS,
}
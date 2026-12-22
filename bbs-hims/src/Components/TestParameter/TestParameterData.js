const PAGE = {
  eyebrow: 'LABORATORY · TEST PARAMETER SETUP',
  title: 'Test Parameter Setup',
}

const COUNTERS = [
  { key: 'total', label: 'PARAMETERS' },
  { key: 'active', label: 'ACTIVE' },
]

const FORM_TEXT = {
  title: 'Test Parameter Setup',
  editing: 'Editing:',
  addRange: 'Add Reference Range',
  removeRange: 'Remove range',
  noRanges: 'No reference range added yet.',
  save: 'Save',
  update: 'Update',
  clear: 'Clear',
  print: 'Print',
  requiredNote: 'required',
}

const SECTIONS = {
  basic: 'Basic Information',
  result: 'Result Configuration',
  range: 'Age Wise Reference Range',
  report: 'Report Settings',
}

const DEPARTMENTS = ['Hematology', 'Biochemistry', 'Microbiology', 'Serology', 'Pathology']
const TESTS = ['CBC', 'Blood Sugar', 'LFT', 'RFT', 'Urine D/R']
const GROUPS = ['Hematology', 'Biochemistry', 'Microbiology', 'Serology']
const SPECIMENS = ['Blood', 'Serum', 'Plasma', 'Urine', 'Stool', 'CSF', 'Swab']
const RESULT_TYPES = ['Numeric', 'Text', 'Positive / Negative', 'Reactive / Non-Reactive', 'Dropdown', 'Calculated']
const YES_NO = ['Yes', 'No']

const BASIC_FIELDS = [
  { name: 'code', label: 'Parameter Code', type: 'text', placeholder: 'Auto / Manual' },
  { name: 'name', label: 'Parameter Name', type: 'text', placeholder: 'Enter parameter name', required: true },
  { name: 'shortName', label: 'Short Name', type: 'text', placeholder: 'Short name' },
  { name: 'displayName', label: 'Display Name', type: 'text', placeholder: 'Report display name' },
  { name: 'department', label: 'Department', placeholder: 'Select Department', options: DEPARTMENTS, required: true },
  { name: 'test', label: 'Test / Service', placeholder: 'Select Test', options: TESTS, required: true },
  { name: 'group', label: 'Group Name', placeholder: 'Select Group', options: GROUPS },
  { name: 'specimen', label: 'Specimen', placeholder: 'Select Specimen', options: SPECIMENS },
]

const RESULT_FIELDS = [
  { name: 'resultType', label: 'Result Type', placeholder: 'Select Result Type', options: RESULT_TYPES, required: true },
  { name: 'unit', label: 'Unit', type: 'text', placeholder: 'mg/dL, g/dL, mmol/L' },
  { name: 'decimals', label: 'Decimal Places', type: 'number' },
  { name: 'sortOrder', label: 'Sort Order', type: 'number' },
  { name: 'active', label: 'Active', options: YES_NO },
  { name: 'defaultValue', label: 'Default Value', type: 'text', placeholder: 'Default result value' },
  { name: 'dropdownValues', label: 'Dropdown Values', type: 'text', placeholder: 'Positive, Negative' },
  { name: 'method', label: 'Method', type: 'text', placeholder: 'Analyzer / Manual method' },
  { name: 'machineCode', label: 'Machine Code', type: 'text', placeholder: 'Analyzer parameter code' },
]

const RANGE_FIELDS = [
  { name: 'ageFrom', label: 'Age From', type: 'number' },
  { name: 'ageTo', label: 'Age To', type: 'number' },
  { name: 'ageUnit', label: 'Age Unit', options: ['Years', 'Months', 'Days'] },
  { name: 'gender', label: 'Gender', options: ['Both', 'Male', 'Female', 'Other'] },
  { name: 'low', label: 'Low Value', type: 'text', placeholder: 'Low' },
  { name: 'high', label: 'High Value', type: 'text', placeholder: 'High' },
  { name: 'text', label: 'Text Reference Range', type: 'text', placeholder: 'e.g. Negative / Non Reactive' },
  { name: 'panicLow', label: 'Panic Low', type: 'text', placeholder: 'Critical low' },
  { name: 'panicHigh', label: 'Panic High', type: 'text', placeholder: 'Critical high' },
  { name: 'flag', label: 'Flag Required', options: YES_NO },
]

const REPORT_FIELDS = [
  { name: 'printOnReport', label: 'Print On Report', options: YES_NO },
  { name: 'bold', label: 'Bold Parameter', options: YES_NO },
  { name: 'showUnit', label: 'Show Unit', options: YES_NO },
  { name: 'showRange', label: 'Show Reference Range', options: YES_NO },
]

const NOTE_FIELDS = [
  { name: 'formula', label: 'Formula / Calculation', type: 'textarea', placeholder: 'For calculated parameter only' },
  { name: 'remarks', label: 'Remarks / Notes', type: 'textarea', placeholder: 'Enter remarks' },
]

const EMPTY_FORM = {
  code: '',
  name: '',
  shortName: '',
  displayName: '',
  department: '',
  test: '',
  group: '',
  specimen: '',
  resultType: '',
  unit: '',
  decimals: '2',
  sortOrder: '1',
  active: 'Yes',
  defaultValue: '',
  dropdownValues: '',
  method: '',
  machineCode: '',
  printOnReport: 'Yes',
  bold: 'No',
  showUnit: 'Yes',
  showRange: 'Yes',
  formula: '',
  remarks: '',
}

const EMPTY_RANGE = {
  ageFrom: '0',
  ageTo: '150',
  ageUnit: 'Years',
  gender: 'Both',
  low: '',
  high: '',
  text: '',
  panicLow: '',
  panicHigh: '',
  flag: 'Yes',
}

const range = (id, ageFrom, ageTo, gender, low, high) => ({
  id,
  ageFrom,
  ageTo,
  ageUnit: 'Years',
  gender,
  low,
  high,
  text: '',
  panicLow: '7.0',
  panicHigh: '20.0',
  flag: 'Yes',
})

const SAMPLE_RANGES = [
  range(1, '0', '12', 'Both', '11.0', '14.0'),
  range(2, '13', '150', 'Male', '13.0', '17.0'),
  range(3, '13', '150', 'Female', '12.0', '15.0'),
]

const RANGE_COLUMNS = [
  'S.NO',
  'AGE FROM',
  'AGE TO',
  'AGE UNIT',
  'GENDER',
  'LOW',
  'HIGH',
  'TEXT RANGE',
  'PANIC LOW',
  'PANIC HIGH',
  'FLAG',
  'ACTION',
]

const LIST_TEXT = {
  title: 'Test Parameter List',
  section: 'Search Parameters',
  hint: 'PARAMETERS',
  search: 'Search',
  ageWise: 'Age Wise',
  noRange: '—',
  active: 'Active',
  inactive: 'Inactive',
  editHint: 'Edit',
  deactivateHint: 'Deactivate',
  activateHint: 'Activate',
  empty: 'No parameters found.',
  showing: 'Showing',
  to: 'to',
  of: 'of',
  entries: 'entries',
  prev: 'Previous',
  next: 'Next',
}

const FILTERS = [
  { name: 'search', label: 'Search', type: 'text', placeholder: 'Code / Name / Machine Code' },
  { name: 'department', label: 'Department', placeholder: 'All Departments', options: DEPARTMENTS },
  { name: 'resultType', label: 'Result Type', placeholder: 'All', options: ['Numeric', 'Text', 'Dropdown', 'Calculated'] },
  { name: 'status', label: 'Status', placeholder: 'All', options: ['Active', 'Inactive'] },
]

const EMPTY_FILTERS = { search: '', department: '', resultType: '', status: '' }

const COLUMNS = [
  'S.NO',
  'CODE',
  'PARAMETER NAME',
  'TEST',
  'DEPARTMENT',
  'RESULT TYPE',
  'UNIT',
  'REFERENCE RANGE',
  'MACHINE CODE',
  'STATUS',
  'ACTION',
]

const PAGE_SIZE = 10

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  isRequired: 'is required.',
  rangeRequired: 'Please enter Low/High value or Text Reference Range.',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to save this parameter?',
  updateMsg: 'Are you sure to update this parameter?',
  deactivateTitle: 'Deactivate Parameter?',
  deactivateMsg: 'This parameter will be marked inactive.',
  activateTitle: 'Activate Parameter?',
  activateMsg: 'This parameter will be marked active.',
  nameLabel: 'PARAMETER NAME',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

const p = (id, code, name, test, department, unit, machineCode, ranges) => ({
  ...EMPTY_FORM,
  id,
  code,
  name,
  shortName: code,
  displayName: name,
  test,
  department,
  group: department,
  resultType: 'Numeric',
  unit,
  machineCode,
  ranges,
})

const RECORDS = [
  p(1, 'GLU', 'Glucose Fasting', 'Blood Sugar', 'Biochemistry', 'mg/dL', 'GLU', [
    { ...range(1, '0', '150', 'Both', '70', '110'), panicLow: '40', panicHigh: '400' },
  ]),
  p(2, 'CREA', 'Creatinine', 'RFT', 'Biochemistry', 'mg/dL', 'CREA', [
    { ...range(1, '0', '150', 'Both', '0.6', '1.3'), panicLow: '', panicHigh: '10' },
  ]),
  p(3, 'HB', 'Hemoglobin', 'CBC', 'Hematology', 'g/dL', 'HGB', SAMPLE_RANGES),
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
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13', 'M10 11v6', 'M14 11v6'],
  undo: ['M9 14L4 9l5-5', 'M4 9h11a5 5 0 0 1 0 10h-3'],
  chevLeft: 'M15 6l-6 6 6 6',
  chevRight: 'M9 6l6 6-6 6',
}

export {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  SECTIONS,
  BASIC_FIELDS,
  RESULT_FIELDS,
  RANGE_FIELDS,
  REPORT_FIELDS,
  NOTE_FIELDS,
  EMPTY_FORM,
  EMPTY_RANGE,
  SAMPLE_RANGES,
  RANGE_COLUMNS,
  LIST_TEXT,
  FILTERS,
  EMPTY_FILTERS,
  COLUMNS,
  PAGE_SIZE,
  DIALOG_TEXT,
  RECORDS,
  ICONS,
}
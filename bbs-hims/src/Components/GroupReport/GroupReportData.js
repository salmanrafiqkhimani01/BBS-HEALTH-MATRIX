const PAGE = {
  eyebrow: 'LABORATORY · GROUP REPORT DESIGNER',
  title: 'Group Report Designer',
}

const COUNTERS = [
  { key: 'total', label: 'DESIGNS' },
  { key: 'active', label: 'ACTIVE' },
]

const FORM_TEXT = {
  title: 'Lab Report Designer Setup',
  editing: 'Editing:',
  paramsTag: 'Add Report Parameters',
  addParam: 'Add parameter',
  updateParam: 'Update parameter',
  editParam: 'Edit parameter',
  removeParam: 'Remove parameter',
  noParams: 'No parameters added yet.',
  save: 'Save',
  update: 'Update',
  preview: 'Preview',
  clear: 'Clear',
  print: 'Print',
  requiredNote: 'required',
}

const SHOW_HIDE = ['Show', 'Hide']
const YES_NO = ['Yes', 'No']

const DEPARTMENTS = ['Hematology', 'Biochemistry', 'Microbiology', 'Serology', 'Pathology']

const GROUP_TESTS = [
  { value: 'CBC', label: 'Complete Blood Count' },
  { value: 'LFT', label: 'Liver Function Test' },
  { value: 'RFT', label: 'Renal Function Test' },
  { value: 'Lipid Profile', label: 'Lipid Profile' },
  { value: 'Urine D/R', label: 'Urine Detailed Report' },
  { value: 'Electrolytes', label: 'Electrolytes' },
]

const REPORT_TYPES = [
  { value: 'Grouped', label: 'Grouped Report' },
  { value: 'Profile', label: 'Profile Report' },
  { value: 'Single Test', label: 'Single Test Report' },
  { value: 'Culture', label: 'Culture Report' },
  { value: 'Text', label: 'Text Report' },
]

const RANGE_SOURCES = [
  { value: 'Age Wise', label: 'Age Wise From Test Parameter Setup' },
  { value: 'Fixed Range', label: 'Fixed Range From Parameter' },
  { value: 'Text Range', label: 'Text Range From Parameter' },
  { value: 'Do Not Print', label: 'Do Not Print' },
]

const PARAM_RANGE_SOURCES = ['Age Wise', 'Fixed Range', 'Text Range', 'Do Not Print']

const RANGE_FORMATS = ['Low - High', 'Low - High Unit', 'Age/Gender: Low - High', 'Text Only']
const FLAG_FORMATS = ['H / L', 'High / Low', '↑ / ↓', '*']

const PAGE_SIZES = ['A4', 'A5', 'Letter']
const ORIENTATIONS = ['Portrait', 'Landscape']
const FONT_FAMILIES = ['Arial', 'Calibri', 'Times New Roman', 'Tahoma']
const PRINT_FORMATS = ['Standard', 'Compact', 'Detailed', 'Thermal']

const PARAMETERS = [
  { code: 'HB', name: 'Hemoglobin', unit: 'g/dL', range: '13.0 - 17.0' },
  { code: 'WBC', name: 'WBC Count', unit: '10^3/uL', range: '4.0 - 11.0' },
  { code: 'RBC', name: 'RBC Count', unit: '10^6/uL', range: '4.5 - 5.9' },
  { code: 'PLT', name: 'Platelets', unit: 'Lakh/µL', range: '1.50 - 4.00' },
  { code: 'MCV', name: 'MCV', unit: 'fL', range: '80 - 100' },
  { code: 'MCH', name: 'MCH', unit: 'pg', range: '27 - 33' },
  { code: 'MCHC', name: 'MCHC', unit: 'g/dL', range: '32 - 36' },
  { code: 'GLU', name: 'Glucose', unit: 'mg/dL', range: '70 - 110' },
  { code: 'UREA', name: 'Urea', unit: 'mg/dL', range: '15 - 45' },
  { code: 'CREA', name: 'Creatinine', unit: 'mg/dL', range: '0.6 - 1.3' },
  { code: 'ALT', name: 'SGPT / ALT', unit: 'U/L', range: '0 - 40' },
  { code: 'AST', name: 'SGOT / AST', unit: 'U/L', range: '0 - 40' },
  { code: 'HCT', name: 'Hematocrit', unit: '%', range: '40 - 50' },
  { code: 'NEUT', name: 'Neutrophils', unit: '%', range: '40 - 75' },
  { code: 'LYMPH', name: 'Lymphocytes', unit: '%', range: '20 - 45' },
  { code: 'MONO', name: 'Monocytes', unit: '%', range: '2 - 10' },
  { code: 'EOS', name: 'Eosinophils', unit: '%', range: '1 - 6' },
  { code: 'ALP', name: 'Alkaline Phosphatase', unit: 'U/L', range: '44 - 147' },
  { code: 'TBIL', name: 'Total Bilirubin', unit: 'mg/dL', range: '0.1 - 1.2' },
  { code: 'DBIL', name: 'Direct Bilirubin', unit: 'mg/dL', range: '0.0 - 0.3' },
  { code: 'TP', name: 'Total Protein', unit: 'g/dL', range: '6.0 - 8.3' },
  { code: 'ALB', name: 'Albumin', unit: 'g/dL', range: '3.5 - 5.0' },
  { code: 'GGT', name: 'GGT', unit: 'U/L', range: '8 - 61' },
  { code: 'UA', name: 'Uric Acid', unit: 'mg/dL', range: '3.5 - 7.2' },
  { code: 'NA', name: 'Sodium', unit: 'mmol/L', range: '135 - 145' },
  { code: 'K', name: 'Potassium', unit: 'mmol/L', range: '3.5 - 5.1' },
  { code: 'CL', name: 'Chloride', unit: 'mmol/L', range: '98 - 107' },
]

/* Sections above "Add Report Parameters". Each row is one grid line. */
const TOP_SECTIONS = [
  {
    tag: 'Report Basic Information',
    rows: [
      {
        grid: 'grid4',
        fields: [
          { name: 'code', label: 'Report Code', type: 'text', placeholder: 'Auto / Manual' },
          { name: 'name', label: 'Report Name', type: 'text', placeholder: 'Enter report name', required: true },
          { name: 'department', label: 'Department', placeholder: 'Select Department', options: DEPARTMENTS, required: true },
          { name: 'groupTest', label: 'Group Test', placeholder: 'Select Group Test', options: GROUP_TESTS, required: true },
        ],
      },
      {
        grid: 'grid4',
        fields: [
          { name: 'reportType', label: 'Report Type', placeholder: 'Select Report Type', options: REPORT_TYPES, required: true },
          { name: 'title', label: 'Report Title', type: 'text', placeholder: 'Title printed on report' },
          { name: 'defaultDesign', label: 'Default Design', options: YES_NO },
          { name: 'active', label: 'Active', options: YES_NO },
        ],
      },
    ],
  },
  {
    tag: 'Header Settings',
    rows: [
      {
        grid: 'grid6',
        fields: [
          { name: 'hospitalHeader', label: 'Hospital Header', options: SHOW_HIDE },
          { name: 'logo', label: 'Logo', options: SHOW_HIDE },
          { name: 'patientInfo', label: 'Patient Info', options: SHOW_HIDE },
          { name: 'barcode', label: 'Barcode / QR', options: SHOW_HIDE },
          { name: 'doctorName', label: 'Doctor Name', options: SHOW_HIDE },
          { name: 'sampleInfo', label: 'Sample Info', options: SHOW_HIDE },
        ],
      },
      {
        grid: 'gridText',
        fields: [
          { name: 'headerText', label: 'Header Text', type: 'text', placeholder: 'Optional custom header text' },
          { name: 'subHeaderText', label: 'Sub Header Text', type: 'text', placeholder: 'Optional sub heading' },
          { name: 'showCollectionDate', label: 'Show Collection Date', options: SHOW_HIDE },
          { name: 'showReportDate', label: 'Show Report Date', options: SHOW_HIDE },
        ],
      },
    ],
  },
  {
    tag: 'Result Table Settings',
    rows: [
      {
        grid: 'gridRange',
        fields: [
          { name: 'showParamName', label: 'Parameter Name', options: SHOW_HIDE },
          { name: 'showResult', label: 'Result Value', options: SHOW_HIDE },
          { name: 'showUnit', label: 'Unit', options: SHOW_HIDE },
          { name: 'showRange', label: 'Reference Range', options: SHOW_HIDE },
          { name: 'rangeSource', label: 'Reference Range Source', options: RANGE_SOURCES },
        ],
      },
      {
        grid: 'grid6',
        fields: [
          { name: 'showFlag', label: 'Flag', options: SHOW_HIDE },
          { name: 'showMethod', label: 'Method', options: SHOW_HIDE },
          { name: 'showMachine', label: 'Machine Name', options: SHOW_HIDE },
          { name: 'showRemarks', label: 'Remarks Column', options: SHOW_HIDE },
          { name: 'boldAbnormal', label: 'Bold Abnormal', options: YES_NO },
          { name: 'highlightCritical', label: 'Highlight Critical', options: YES_NO },
        ],
      },
      {
        grid: 'gridFormat',
        fields: [
          { name: 'showGroupHeading', label: 'Show Group Heading', options: SHOW_HIDE },
          { name: 'showBorder', label: 'Show Border', options: SHOW_HIDE },
          { name: 'showAgeGenderRange', label: 'Show Age/Gender Range', options: YES_NO },
          { name: 'rangeFormat', label: 'Range Print Format', options: RANGE_FORMATS },
          { name: 'flagFormat', label: 'Abnormal Flag Format', options: FLAG_FORMATS },
        ],
      },
    ],
  },
  {
    tag: 'Layout Settings',
    rows: [
      {
        grid: 'grid6',
        fields: [
          { name: 'pageSize', label: 'Page Size', options: PAGE_SIZES },
          { name: 'orientation', label: 'Orientation', options: ORIENTATIONS },
          { name: 'fontFamily', label: 'Font Family', options: FONT_FAMILIES },
          { name: 'fontSize', label: 'Font Size', type: 'number' },
          { name: 'lineSpacing', label: 'Line Spacing', type: 'number' },
          { name: 'printFormat', label: 'Print Format', options: PRINT_FORMATS },
        ],
      },
      {
        grid: 'grid6',
        fields: [
          { name: 'marginTop', label: 'Top Margin', type: 'number' },
          { name: 'marginBottom', label: 'Bottom Margin', type: 'number' },
          { name: 'marginLeft', label: 'Left Margin', type: 'number' },
          { name: 'marginRight', label: 'Right Margin', type: 'number' },
          { name: 'headerHeight', label: 'Header Height', type: 'number' },
          { name: 'footerHeight', label: 'Footer Height', type: 'number' },
        ],
      },
    ],
  },
]

/* Section below "Add Report Parameters". */
const FOOTER_SECTION = {
  tag: 'Footer / Signature Settings',
  rows: [
    {
      grid: 'grid5',
      fields: [
        { name: 'preparedBy', label: 'Prepared By', options: SHOW_HIDE },
        { name: 'verifiedBy', label: 'Verified By', options: SHOW_HIDE },
        { name: 'pathologistSign', label: 'Pathologist Sign', options: SHOW_HIDE },
        { name: 'signatureName', label: 'Signature Name', type: 'text', placeholder: 'Dr. Name' },
        { name: 'designation', label: 'Designation', type: 'text', placeholder: 'Consultant Pathologist' },
      ],
    },
    {
      grid: 'grid2',
      fields: [
        { name: 'footerNotes', label: 'Footer Notes', type: 'textarea', placeholder: 'Footer notes' },
        { name: 'disclaimer', label: 'Disclaimer', type: 'textarea', placeholder: 'Disclaimer' },
      ],
    },
  ],
}

const PARAM_FIELDS = [
  {
    name: 'code',
    label: 'Parameter',
    placeholder: 'Select Parameter',
    options: PARAMETERS.map((p) => ({ value: p.code, label: p.name })),
    required: true,
  },
  { name: 'displayName', label: 'Display Name', type: 'text', placeholder: 'Display name' },
  { name: 'unit', label: 'Unit', type: 'text', placeholder: 'mg/dL' },
  { name: 'rangeSource', label: 'Reference Range Source', options: PARAM_RANGE_SOURCES },
  { name: 'order', label: 'Order', type: 'number' },
  { name: 'bold', label: 'Bold', options: YES_NO },
  { name: 'show', label: 'Show', options: YES_NO },
]

const EMPTY_FORM = {
  code: '',
  name: '',
  department: '',
  groupTest: '',
  reportType: '',
  title: '',
  defaultDesign: 'Yes',
  active: 'Yes',
  hospitalHeader: 'Show',
  logo: 'Show',
  patientInfo: 'Show',
  barcode: 'Show',
  doctorName: 'Show',
  sampleInfo: 'Show',
  headerText: '',
  subHeaderText: '',
  showCollectionDate: 'Show',
  showReportDate: 'Show',
  showParamName: 'Show',
  showResult: 'Show',
  showUnit: 'Show',
  showRange: 'Show',
  rangeSource: 'Age Wise',
  showFlag: 'Show',
  showMethod: 'Hide',
  showMachine: 'Hide',
  showRemarks: 'Show',
  boldAbnormal: 'Yes',
  highlightCritical: 'Yes',
  showGroupHeading: 'Show',
  showBorder: 'Show',
  showAgeGenderRange: 'Yes',
  rangeFormat: 'Low - High',
  flagFormat: 'H / L',
  pageSize: 'A4',
  orientation: 'Portrait',
  fontFamily: 'Arial',
  fontSize: '10',
  lineSpacing: '1',
  printFormat: 'Standard',
  marginTop: '10',
  marginBottom: '10',
  marginLeft: '10',
  marginRight: '10',
  headerHeight: '35',
  footerHeight: '25',
  preparedBy: 'Show',
  verifiedBy: 'Show',
  pathologistSign: 'Show',
  signatureName: '',
  designation: '',
  footerNotes: '',
  disclaimer: '',
}

const EMPTY_PARAM = {
  code: '',
  displayName: '',
  unit: '',
  rangeSource: 'Age Wise',
  order: '1',
  bold: 'No',
  show: 'Yes',
}

const pick = (codes) =>
  codes.map((code, i) => {
    const p = PARAMETERS.find((x) => x.code === code)
    return {
      id: i + 1,
      code: p.code,
      displayName: p.name,
      unit: p.unit,
      range: p.range,
      rangeSource: 'Age Wise',
      order: String(i + 1),
      bold: 'No',
      show: 'Yes',
    }
  })

const SAMPLE_PARAMS = pick(['HB', 'WBC'])

const PARAM_COLUMNS = [
  'S.NO',
  'PARAMETER CODE',
  'DISPLAY NAME',
  'UNIT',
  'REFERENCE RANGE SOURCE',
  'ORDER',
  'BOLD',
  'SHOW',
  'ACTION',
]

const LIST_TEXT = {
  title: 'Report Designer List',
  section: 'Search Report Designs',
  hint: 'DESIGNS',
  search: 'Search',
  active: 'Active',
  inactive: 'Inactive',
  editHint: 'Edit',
  viewHint: 'Preview report',
  deactivateHint: 'Deactivate',
  activateHint: 'Activate',
  empty: 'No report designs found.',
  showing: 'Showing',
  to: 'to',
  of: 'of',
  entries: 'entries',
  prev: 'Previous',
  next: 'Next',
}

const FILTERS = [
  { name: 'search', label: 'Search', type: 'text', placeholder: 'Code / Report Name / Group Test' },
  { name: 'department', label: 'Department', placeholder: 'All Departments', options: DEPARTMENTS },
  { name: 'reportType', label: 'Report Type', placeholder: 'All', options: REPORT_TYPES },
  { name: 'status', label: 'Status', placeholder: 'All', options: ['Active', 'Inactive'] },
]

const EMPTY_FILTERS = { search: '', department: '', reportType: '', status: '' }

const COLUMNS = [
  'S.NO',
  'REPORT CODE',
  'REPORT NAME',
  'DEPARTMENT',
  'GROUP TEST',
  'REPORT TYPE',
  'RANGE SOURCE',
  'PAGE SIZE',
  'ORIENTATION',
  'STATUS',
  'ACTION',
]

const PAGE_SIZE = 10

/* Columns of the result table inside the Preview popup.
   "key" is the Show/Hide setting, "field" is the parameter value printed. */
const PREVIEW_COLUMNS = [
  { key: 'showParamName', label: 'TEST / PARAMETER', field: 'displayName' },
  { key: 'showResult', label: 'RESULT', field: '' },
  { key: 'showUnit', label: 'UNIT', field: 'unit' },
  { key: 'showRange', label: 'REFERENCE RANGE', field: 'range' },
  { key: 'showFlag', label: 'FLAG', field: '' },
  { key: 'showMethod', label: 'METHOD', field: '' },
  { key: 'showMachine', label: 'MACHINE', field: '' },
  { key: 'showRemarks', label: 'REMARKS', field: '' },
]

const PREVIEW_TEXT = {
  label: 'REPORT PREVIEW',
  hospital: 'BBS Health Matrix',
  address: 'Hospital Information Management System',
  logo: 'BBS',
  barcode: '|| ||| | |||| || ||| |',
  untitled: 'Untitled Report',
  empty: 'No parameters to print.',
  blank: '—',
  agePrefix: 'Adult:',
  patient: [
    { label: 'Patient Name', value: 'Sample Patient' },
    { label: 'MR No', value: 'MR-000001' },
    { label: 'Age / Gender', value: '35 Y / Male' },
  ],
  doctor: { label: 'Referred By', value: 'Dr. Sample' },
  sample: [
    { label: 'Sample No', value: 'S-0001' },
    { label: 'Specimen', value: 'Blood' },
  ],
  collection: { label: 'Collection Date', value: '14-Oct-2026 09:30' },
  reportDate: { label: 'Report Date', value: '14-Oct-2026 11:00' },
  preparedBy: 'Prepared By',
  verifiedBy: 'Verified By',
  pathologist: 'Pathologist',
  notes: 'Note:',
  disclaimer: 'Disclaimer:',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  isRequired: 'is required.',
  paramRequired: 'Please select a parameter.',
  paramDuplicate: 'This parameter is already added in this report.',
  noParams: 'Please add at least one report parameter.',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to save this report design?',
  updateMsg: 'Are you sure to update this report design?',
  deactivateTitle: 'Deactivate Report Design?',
  deactivateMsg: 'This report design will be marked inactive.',
  activateTitle: 'Activate Report Design?',
  activateMsg: 'This report design will be marked active.',
  nameLabel: 'REPORT NAME',
  close: 'Close',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

const RECORDS = [
  {
    ...EMPTY_FORM,
    id: 1,
    code: 'RD-CBC',
    name: 'CBC Report Design',
    department: 'Hematology',
    groupTest: 'CBC',
    reportType: 'Grouped',
    title: 'Complete Blood Count',
    signatureName: 'Dr. Name',
    designation: 'Consultant Pathologist',
    params: pick(['HB', 'WBC', 'RBC', 'PLT', 'HCT', 'MCV', 'MCH', 'MCHC']),
  },
  {
    ...EMPTY_FORM,
    id: 2,
    code: 'RD-LFT',
    name: 'LFT Report Design',
    department: 'Biochemistry',
    groupTest: 'LFT',
    reportType: 'Profile',
    title: 'Liver Function Test',
    defaultDesign: 'No',
    signatureName: 'Dr. Name',
    designation: 'Consultant Pathologist',
    params: pick(['TBIL', 'DBIL', 'ALT', 'AST', 'ALP', 'GGT', 'TP', 'ALB']),
  },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  report: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 12h7', 'M9 16h7'],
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
  GROUP_TESTS,
  REPORT_TYPES,
  TOP_SECTIONS,
  FOOTER_SECTION,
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
  PAGE_SIZE,
  PREVIEW_COLUMNS,
  PREVIEW_TEXT,
  DIALOG_TEXT,
  RECORDS,
  ICONS,
}
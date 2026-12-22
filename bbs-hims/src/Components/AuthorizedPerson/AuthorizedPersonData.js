const PAGE = {
  eyebrow: 'LABORATORY · AUTHORIZED PERSON SETUP',
  title: 'Authorized Person Setup',
}

const COUNTERS = [
  { key: 'total', label: 'PERSONS' },
  { key: 'active', label: 'ACTIVE' },
]

const FORM_TEXT = {
  title: 'Authorized Person Setup',
  editing: 'Editing:',
  save: 'Save',
  update: 'Update',
  clear: 'Clear',
  print: 'Print',
  chooseFile: 'Choose File',
  noFile: 'No file chosen',
  requiredNote: 'required',
}

const YES_NO = ['Yes', 'No']
const NO_YES = ['No', 'Yes']

const DEPARTMENTS = [
  'Hematology',
  'Biochemistry',
  'Microbiology',
  'Serology',
  'Histopathology',
  'Blood Bank',
  'Radiology',
]

const AUTHORITY_TYPES = [
  'Prepared By',
  'Technologist',
  'Verifier',
  'Pathologist',
  'Consultant',
  'Radiologist',
  'Lab Incharge',
  'Blood Bank Officer',
]

const DEPT_SCOPES = ['Own Department Only', 'All Departments', 'Selected Departments']

const REPORT_TYPES = [
  'All Reports',
  'Lab Reports',
  'Radiology Reports',
  'Blood Bank Reports',
  'Culture Reports',
  'Histopathology Reports',
]

const SIGNATURE_TYPES = ['Text Only', 'Signature Image', 'Digital Signature', 'Stamp Only', 'Signature + Stamp']
const SIGNATURE_POSITIONS = ['Right', 'Left', 'Center', 'Both Side']

const SYSTEM_USERS = ['LabTech_Sajjad', 'Dr_Ayesha_Path', 'Dr_Farhan_Radio', 'Lab_Incharge_Sana', 'BloodBank_Officer']

/* Each section = one section tag. Each row = one grid line (grid = class name in the CSS). */
const SECTIONS = [
  {
    tag: 'Basic Information',
    rows: [
      {
        grid: 'gridBasic',
        fields: [
          { name: 'code', label: 'Person Code', type: 'text', placeholder: 'Auto / Manual', required: true, auto: true },
          { name: 'name', label: 'Person Name', type: 'text', placeholder: 'Enter authorized person name', required: true },
          { name: 'designation', label: 'Designation', type: 'text', placeholder: 'Consultant Pathologist', required: true },
          { name: 'qualification', label: 'Qualification', type: 'text', placeholder: 'MBBS, FCPS, M.Phil' },
        ],
      },
      {
        grid: 'gridParent',
        fields: [
          { name: 'department', label: 'Department', placeholder: 'Select Department', options: DEPARTMENTS, required: true },
          { name: 'authorityType', label: 'Authority Type', placeholder: 'Select Authority Type', options: AUTHORITY_TYPES, required: true },
          { name: 'employeeCode', label: 'Employee Code', type: 'text', placeholder: 'EMP Code' },
          { name: 'license', label: 'PMDC / License No', type: 'text', placeholder: 'License no' },
          { name: 'active', label: 'Active', options: YES_NO },
        ],
      },
    ],
  },
  {
    tag: 'Authorization Rights',
    rows: [
      {
        grid: 'grid6',
        fields: [
          { name: 'canPrepare', label: 'Can Prepare', options: YES_NO },
          { name: 'canVerifyTech', label: 'Can Verify Tech', options: YES_NO },
          { name: 'canVerifyPath', label: 'Can Verify Path', options: YES_NO },
          { name: 'canApprove', label: 'Can Approve Report', options: YES_NO },
          { name: 'canSign', label: 'Can Sign Report', options: YES_NO },
          { name: 'canRelease', label: 'Can Release Report', options: YES_NO },
        ],
      },
      {
        grid: 'gridParent',
        fields: [
          { name: 'deptScope', label: 'Allowed Department Scope', options: DEPT_SCOPES },
          { name: 'reportType', label: 'Allowed Report Type', options: REPORT_TYPES },
          { name: 'displayOrder', label: 'Display Order', type: 'number' },
          { name: 'defaultSignatory', label: 'Default Signatory', options: NO_YES },
          { name: 'printOnReport', label: 'Print On Report', options: YES_NO },
        ],
      },
    ],
  },
  {
    tag: 'Signature / Stamp Settings',
    rows: [
      {
        grid: 'grid4',
        fields: [
          { name: 'signatureType', label: 'Signature Type', options: SIGNATURE_TYPES },
          { name: 'signatureName', label: 'Signature Display Name', type: 'text', placeholder: 'Name to print on report' },
          { name: 'signatureDesignation', label: 'Signature Designation', type: 'text', placeholder: 'Designation to print' },
          { name: 'signatureImage', label: 'Signature Image', type: 'file' },
        ],
      },
      {
        grid: 'gridParent',
        fields: [
          { name: 'stampImage', label: 'Stamp Image', type: 'file' },
          { name: 'signaturePosition', label: 'Signature Position', options: SIGNATURE_POSITIONS },
          { name: 'signatureWidth', label: 'Signature Width', type: 'number' },
          { name: 'signatureHeight', label: 'Signature Height', type: 'number' },
          { name: 'showDateTime', label: 'Show Date/Time', options: YES_NO },
        ],
      },
    ],
  },
  {
    tag: 'Contact / Login Mapping',
    rows: [
      {
        grid: 'grid4',
        fields: [
          { name: 'mobile', label: 'Mobile No', type: 'tel', placeholder: '03XXXXXXXXX' },
          { name: 'email', label: 'Email', type: 'email', placeholder: 'email@example.com' },
          { name: 'systemUser', label: 'System User', placeholder: 'Select User', options: SYSTEM_USERS },
          { name: 'loginRequired', label: 'Login Required', options: YES_NO },
        ],
      },
      {
        grid: 'gridValid',
        fields: [
          { name: 'validFrom', label: 'Valid From', type: 'date' },
          { name: 'validTo', label: 'Valid To', type: 'date' },
          { name: 'remarks', label: 'Remarks', type: 'text', placeholder: 'Enter remarks' },
        ],
      },
    ],
  },
]

const EMPTY_FORM = {
  code: '',
  name: '',
  designation: '',
  qualification: '',
  department: '',
  authorityType: '',
  employeeCode: '',
  license: '',
  active: 'Yes',
  canPrepare: 'Yes',
  canVerifyTech: 'Yes',
  canVerifyPath: 'Yes',
  canApprove: 'Yes',
  canSign: 'Yes',
  canRelease: 'Yes',
  deptScope: 'Own Department Only',
  reportType: 'All Reports',
  displayOrder: '1',
  defaultSignatory: 'No',
  printOnReport: 'Yes',
  signatureType: 'Text Only',
  signatureName: '',
  signatureDesignation: '',
  signatureImage: '',
  stampImage: '',
  signaturePosition: 'Right',
  signatureWidth: '120',
  signatureHeight: '60',
  showDateTime: 'Yes',
  mobile: '',
  email: '',
  systemUser: '',
  loginRequired: 'Yes',
  validFrom: '',
  validTo: '',
  remarks: '',
}

const LIST_TEXT = {
  title: 'Authorized Person List',
  section: 'Search Authorized Persons',
  hint: 'PERSONS',
  search: 'Search',
  active: 'Active',
  inactive: 'Inactive',
  yes: 'Yes',
  no: 'No',
  editHint: 'Edit',
  viewHint: 'View details',
  deactivateHint: 'Deactivate',
  activateHint: 'Activate',
  empty: 'No authorized persons found.',
  showing: 'Showing',
  to: 'to',
  of: 'of',
  entries: 'entries',
  prev: 'Previous',
  next: 'Next',
}

const FILTERS = [
  { name: 'search', label: 'Search', type: 'text', placeholder: 'Code / Name / Designation' },
  { name: 'department', label: 'Department', placeholder: 'All Departments', options: DEPARTMENTS },
  { name: 'authorityType', label: 'Authority Type', placeholder: 'All Types', options: AUTHORITY_TYPES },
  { name: 'status', label: 'Status', placeholder: 'All', options: ['Active', 'Inactive'] },
]

const EMPTY_FILTERS = { search: '', department: '', authorityType: '', status: '' }

const COLUMNS = [
  'S.NO',
  'CODE',
  'PERSON NAME',
  'DESIGNATION',
  'DEPARTMENT',
  'AUTHORITY TYPE',
  'CAN SIGN',
  'CAN VERIFY',
  'DEFAULT',
  'PRINT',
  'STATUS',
  'ACTION',
]

const PAGE_SIZE = 10

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  isRequired: 'is required.',
  duplicate: 'This person code already exists.',
  dateOrder: 'Valid To date must be after Valid From date.',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to save this authorized person?',
  updateMsg: 'Are you sure to update this authorized person?',
  deactivateTitle: 'Deactivate Authorized Person?',
  deactivateMsg: 'This person will be marked inactive.',
  activateTitle: 'Activate Authorized Person?',
  activateMsg: 'This person will be marked active.',
  nameLabel: 'PERSON NAME',
  viewLabel: 'AUTHORIZED PERSON DETAILS',
  close: 'Close',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

const RECORDS = [
  {
    ...EMPTY_FORM,
    id: 1,
    code: 'AP-001',
    name: 'Dr. Ayesha Khan',
    designation: 'Consultant Pathologist',
    qualification: 'MBBS, FCPS',
    department: 'Hematology',
    authorityType: 'Pathologist',
    defaultSignatory: 'Yes',
    signatureName: 'Dr. Ayesha Khan',
    signatureDesignation: 'Consultant Pathologist',
    systemUser: 'Dr_Ayesha_Path',
  },
  {
    ...EMPTY_FORM,
    id: 2,
    code: 'AP-002',
    name: 'LabTech Sajjad Ali',
    designation: 'Senior Technologist',
    department: 'Biochemistry',
    authorityType: 'Technologist',
    displayOrder: '2',
    canApprove: 'No',
    canSign: 'No',
    canRelease: 'No',
    signatureName: 'Sajjad Ali',
    signatureDesignation: 'Senior Technologist',
    systemUser: 'LabTech_Sajjad',
  },
  {
    ...EMPTY_FORM,
    id: 3,
    code: 'AP-003',
    name: 'Dr. Farhan Ahmed',
    designation: 'Consultant Radiologist',
    qualification: 'MBBS, FCPS',
    department: 'Radiology',
    authorityType: 'Radiologist',
    displayOrder: '3',
    reportType: 'Radiology Reports',
    signatureName: 'Dr. Farhan Ahmed',
    signatureDesignation: 'Consultant Radiologist',
    systemUser: 'Dr_Farhan_Radio',
  },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  badge: [
    'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z',
    'M10 3v3h4V3',
    'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    'M8.5 18a3.5 3.5 0 0 1 7 0',
  ],
  list: ['M8 6h12', 'M8 12h12', 'M8 18h12', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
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
  EMPTY_FORM,
  LIST_TEXT,
  FILTERS,
  EMPTY_FILTERS,
  COLUMNS,
  PAGE_SIZE,
  DIALOG_TEXT,
  RECORDS,
  ICONS,
}
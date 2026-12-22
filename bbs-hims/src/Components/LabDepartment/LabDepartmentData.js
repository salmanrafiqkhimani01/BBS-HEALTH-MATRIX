const PAGE = {
  eyebrow: 'LABORATORY · LAB DEPARTMENT SETUP',
  title: 'Lab Department Setup',
}

const COUNTERS = [
  { key: 'total', label: 'DEPARTMENTS' },
  { key: 'active', label: 'ACTIVE' },
]

const FORM_TEXT = {
  title: 'Department Setup',
  editing: 'Editing:',
  save: 'Save',
  update: 'Update',
  clear: 'Clear',
  print: 'Print',
  requiredNote: 'required',
}

const YES_NO = ['Yes', 'No']
const NO_YES = ['No', 'Yes']
const REQUIRED_OPTIONS = ['Required', 'Not Required']

const DEPARTMENT_TYPES = ['Laboratory', 'Radiology', 'Pathology', 'Blood Bank', 'Other']
const PARENT_DEPARTMENTS = ['Laboratory', 'Pathology', 'Radiology', 'Blood Bank']
const REPORT_FORMATS = ['Standard', 'Profile', 'Culture', 'Text Report', 'Radiology Report']

/* Each section = one section tag. Each row = one grid line (grid = class name in the CSS). */
const SECTIONS = [
  {
    tag: 'Department Basic Information',
    rows: [
      {
        grid: 'gridBasic',
        fields: [
          { name: 'code', label: 'Department Code', type: 'text', placeholder: 'Auto / Manual', required: true, auto: true },
          { name: 'name', label: 'Department Name', type: 'text', placeholder: 'Enter department name', required: true },
          { name: 'shortName', label: 'Short Name', type: 'text', placeholder: 'BIO / HEM / MIC' },
          { name: 'type', label: 'Department Type', placeholder: 'Select Type', options: DEPARTMENT_TYPES, required: true },
        ],
      },
      {
        grid: 'gridParent',
        fields: [
          { name: 'parent', label: 'Parent Department', placeholder: 'No Parent', options: PARENT_DEPARTMENTS },
          { name: 'mainHead', label: 'Main Head', type: 'text', placeholder: 'Main department head' },
          { name: 'displayOrder', label: 'Display Order', type: 'number' },
          { name: 'active', label: 'Active', options: YES_NO },
          { name: 'reportRequired', label: 'Report Required', options: YES_NO },
        ],
      },
    ],
  },
  {
    tag: 'Department Workflow Settings',
    rows: [
      {
        grid: 'grid6',
        fields: [
          { name: 'sampleReceiving', label: 'Sample Receiving', options: REQUIRED_OPTIONS },
          { name: 'deptReceiving', label: 'Department Receiving', options: REQUIRED_OPTIONS },
          { name: 'rider', label: 'Rider Required', options: NO_YES },
          { name: 'machineResult', label: 'Machine Result', options: REQUIRED_OPTIONS },
          { name: 'techVerification', label: 'Tech Verification', options: REQUIRED_OPTIONS },
          { name: 'pathVerification', label: 'Path Verification', options: REQUIRED_OPTIONS },
        ],
      },
    ],
  },
  {
    tag: 'Report / Print Settings',
    rows: [
      {
        grid: 'grid4',
        fields: [
          { name: 'reportFormat', label: 'Default Report Format', options: REPORT_FORMATS },
          { name: 'headerTitle', label: 'Header Title', type: 'text', placeholder: 'Report header title' },
          { name: 'footerNote', label: 'Footer Note', type: 'text', placeholder: 'Default footer note' },
          { name: 'printer', label: 'Default Printer', type: 'text', placeholder: 'Printer name' },
        ],
      },
    ],
  },
  {
    tag: 'Department Timing / Location',
    rows: [
      {
        grid: 'gridTiming',
        fields: [
          { name: 'fromTime', label: 'From Time', type: 'time' },
          { name: 'toTime', label: 'To Time', type: 'time' },
          { name: 'is24', label: '24 Hours', options: YES_NO },
          { name: 'location', label: 'Location / Room', type: 'text', placeholder: 'Room / Floor / Counter' },
          { name: 'inchargeName', label: 'Incharge Name', type: 'text', placeholder: 'Department incharge' },
        ],
      },
      {
        grid: 'gridRemarks',
        fields: [
          { name: 'inchargeContact', label: 'Incharge Contact', type: 'tel', placeholder: 'Contact no' },
          { name: 'remarks', label: 'Remarks', type: 'text', placeholder: 'Enter remarks' },
        ],
      },
    ],
  },
]

const EMPTY_FORM = {
  code: '',
  name: '',
  shortName: '',
  type: '',
  parent: '',
  mainHead: '',
  displayOrder: '1',
  active: 'Yes',
  reportRequired: 'Yes',
  sampleReceiving: 'Required',
  deptReceiving: 'Required',
  rider: 'No',
  machineResult: 'Required',
  techVerification: 'Required',
  pathVerification: 'Required',
  reportFormat: 'Standard',
  headerTitle: '',
  footerNote: '',
  printer: '',
  fromTime: '',
  toTime: '',
  is24: 'Yes',
  location: '',
  inchargeName: '',
  inchargeContact: '',
  remarks: '',
}

const LIST_TEXT = {
  title: 'Lab Department List',
  section: 'Search Departments',
  hint: 'DEPARTMENTS',
  search: 'Search',
  active: 'Active',
  inactive: 'Inactive',
  yes: 'Yes',
  no: 'No',
  allDay: '24 Hours',
  noParent: 'No Parent',
  editHint: 'Edit',
  viewHint: 'View details',
  deactivateHint: 'Deactivate',
  activateHint: 'Activate',
  empty: 'No departments found.',
  showing: 'Showing',
  to: 'to',
  of: 'of',
  entries: 'entries',
  prev: 'Previous',
  next: 'Next',
}

const FILTERS = [
  { name: 'search', label: 'Search', type: 'text', placeholder: 'Code / Name / Short Name' },
  { name: 'type', label: 'Department Type', placeholder: 'All Types', options: DEPARTMENT_TYPES },
  { name: 'parent', label: 'Parent Department', placeholder: 'All', options: PARENT_DEPARTMENTS },
  { name: 'status', label: 'Status', placeholder: 'All', options: ['Active', 'Inactive'] },
]

const EMPTY_FILTERS = { search: '', type: '', parent: '', status: '' }

const COLUMNS = [
  'S.NO',
  'CODE',
  'DEPARTMENT NAME',
  'SHORT NAME',
  'TYPE',
  'PARENT',
  'RIDER',
  'MACHINE RESULT',
  'REPORT',
  'TIMING',
  'STATUS',
  'ACTION',
]

const PAGE_SIZE = 10

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  isRequired: 'is required.',
  duplicate: 'This department name already exists.',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to save this department?',
  updateMsg: 'Are you sure to update this department?',
  deactivateTitle: 'Deactivate Department?',
  deactivateMsg: 'This department will be marked inactive.',
  activateTitle: 'Activate Department?',
  activateMsg: 'This department will be marked active.',
  nameLabel: 'DEPARTMENT NAME',
  viewLabel: 'DEPARTMENT DETAILS',
  close: 'Close',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

const RECORDS = [
  {
    ...EMPTY_FORM,
    id: 1,
    code: '01',
    name: 'Hematology',
    shortName: 'HEM',
    type: 'Laboratory',
    parent: 'Laboratory',
    displayOrder: '1',
  },
  {
    ...EMPTY_FORM,
    id: 2,
    code: '02',
    name: 'Biochemistry',
    shortName: 'BIO',
    type: 'Laboratory',
    parent: 'Laboratory',
    displayOrder: '2',
  },
  {
    ...EMPTY_FORM,
    id: 3,
    code: '03',
    name: 'Microbiology',
    shortName: 'MIC',
    type: 'Laboratory',
    parent: 'Laboratory',
    displayOrder: '3',
    rider: 'Yes',
    machineResult: 'Not Required',
    reportFormat: 'Culture',
    is24: 'No',
    fromTime: '08:00',
    toTime: '20:00',
  },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  building: [
    'M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16',
    'M3 21h18',
    'M10 7h4',
    'M12 5v4',
    'M9 13h.01',
    'M15 13h.01',
    'M9 17h.01',
    'M15 17h.01',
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
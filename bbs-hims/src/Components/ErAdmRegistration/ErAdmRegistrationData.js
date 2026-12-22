const PAGE = {
  eyebrow: 'E.H.I.M.S · EMERGENCY · E.R/A.D.M REGISTRATION',
  title: 'Emergency Record',
}

/* Header counters of this location, read from the database:
   Emergency mode = E.R visits, Admission mode = admissions */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TEXT = {
  title: 'Personal Information',
  editing: 'Editing:',
  emergency: 'Emergency',
  admission: 'Admission',
  lastEr: 'Last ER No:',
  lastIpd: 'Last IPD No:',
  noNumber: '—',
  ambulance: 'Ambulance Section',
  mlPlaceholder: 'ML No',
  search: 'Search...',
  noMatch: 'No results found',
  save: 'Save | Update',
  saving: 'Saving...',
  print: 'Print',
  clear: 'Clear',
  requiredNote: 'required',
}

/* CNIC: 13 digits shown as 12345-1234567-1; phone: 11 digits */
const CNIC_DIGITS = 13
const PHONE_DIGITS = 11

/* Waiting time before a search pop-up asks the server while typing */
const SEARCH_WAIT_MS = 350

const PREFIXES = ['Mr.', 'Mrs.', 'Miss', 'Master', 'Dr.', 'Prof.', 'Baby', 'Baby Of']
const RELATIONS = ['S/O', 'D/O', 'W/O', 'F/O']
const AGE_UNITS = ['Years', 'Months', 'Days']
const GENDERS = ['Male', 'Female', 'Other']
/* Saved in HIMS_IPD_REG.ITYP */
const ADMISSION_TYPES = ['I.P.D', 'Welfare', 'Emergency']

/*
  Field types:
  check  = tick box (withInput = text box appears when ticked)
  combo  = dropdown with search box (source = list from the database, options = fixed list)
  lookup = input with search button that opens a popup (modal key); Enter loads the typed number
  pair   = small dropdown + text box in one cell
  toggle = row of buttons, one can be chosen
  text / tel = normal input, span = how many grid columns it takes
  auto   = made by the backend when empty (not checked as required on the page)
*/
const F = {
  ml: { name: 'ml', label: 'ML#', type: 'check', withInput: 'mlNo' },
  broughtDead: { name: 'broughtDead', label: 'Brought Dead', type: 'check' },
  catastrophe: { name: 'catastrophe', label: 'Catastrophe', type: 'combo', source: 'catastrophes', placeholder: 'Select' },
  erNo: { name: 'erNo', label: 'ER. Reg. No', type: 'lookup', modal: 'er', required: true, auto: true },
  admNo: { name: 'admNo', label: 'ADM. Reg. No', type: 'lookup', modal: 'adm', required: true, auto: true },
  mrNo: { name: 'mrNo', label: 'Medical Record No', type: 'lookup', modal: 'mr', required: true, auto: true },
  requestNo: { name: 'requestNo', label: 'A.D.M Request No', type: 'lookup', modal: 'request' },
  admissionType: { name: 'admissionType', label: 'Admission Type', type: 'toggle', options: ADMISSION_TYPES, required: true, span: 2 },
  patient: {
    name: 'patientPair',
    type: 'pair',
    label: 'Patient Name',
    required: true,
    select: { name: 'prefix', options: PREFIXES },
    input: { name: 'patientName' },
  },
  father: {
    name: 'fatherPair',
    type: 'pair',
    label: 'Father Name',
    required: true,
    select: { name: 'relation', options: RELATIONS },
    input: { name: 'fatherName' },
  },
  age: {
    name: 'agePair',
    type: 'pair',
    label: 'Age',
    required: true,
    reverse: true,
    select: { name: 'ageUnit', options: AGE_UNITS },
    input: { name: 'age', type: 'number' },
  },
  gender: { name: 'gender', label: 'Gender', type: 'select', options: GENDERS, required: true },
  province: { name: 'province', label: 'Province', type: 'combo', source: 'provinces', placeholder: '---Select---' },
  city: { name: 'city', label: 'City', type: 'combo', source: 'cities', placeholder: '---Select---' },
  address: { name: 'address', label: 'Address', type: 'text', span: 2 },
  cnic: { name: 'cnic', label: 'CNIC', type: 'text', required: true },
  phone: { name: 'phone', label: 'Phone No', type: 'tel', required: true },
  complaint: { name: 'complaint', label: 'Complain', type: 'combo', source: 'complaints', placeholder: 'Select Complain' },
  broughtBy: { name: 'broughtBy', label: 'Brought By', type: 'check' },
  admissionCr: { name: 'admissionCr', label: 'Admission / CR#', type: 'text' },
  ward: { name: 'ward', label: 'Ward', type: 'combo', source: 'wards', placeholder: 'Select Ward' },
}

/* Rows of the form for each mode (each row is a 4-column grid) */
const ROWS = {
  er: [
    [F.ml, F.broughtDead, F.catastrophe],
    [F.erNo, F.mrNo],
    [F.patient, F.father, F.age, F.gender],
    [F.province, F.city, F.cnic, F.phone],
    [F.address, F.complaint, F.broughtBy],
  ],
  adm: [
    [F.ml, F.admissionType],
    [F.erNo, F.admNo, F.mrNo, F.requestNo],
    [F.patient, F.father, F.age, F.gender],
    [F.province, F.city, F.cnic, F.phone],
    [F.address, F.complaint],
    [F.admissionCr, F.ward],
  ],
}

/* Opens when "Brought By" is ticked (Emergency mode) */
const AMBULANCE_FIELDS = [
  { name: 'ambPerson', label: 'Person Name' },
  { name: 'ambCnic', label: 'CNIC#' },
  { name: 'ambPhone', label: 'Phone No.' },
  { name: 'ambIncident', label: 'Incident Address' },
  { name: 'ambName', label: 'Ambulance Name' },
  { name: 'ambVehicle', label: 'Vehicle#' },
  { name: 'ambCenter', label: 'Center' },
  { name: 'ambMadadgar', label: 'Madadgar' },
  { name: 'ambLocation', label: 'Location' },
]

/* province / city / complaint / catastrophe / ward hold database codes ('' = not selected) */
const EMPTY_FORM = {
  ml: false,
  mlNo: '',
  broughtDead: false,
  catastrophe: '',
  catastropheName: '',
  erNo: '',
  admNo: '',
  mrNo: '',
  requestNo: '',
  admissionType: 'Welfare',
  prefix: 'Mr.',
  patientName: '',
  relation: 'S/O',
  fatherName: '',
  age: '',
  ageUnit: 'Years',
  gender: 'Male',
  province: '',
  city: '',
  address: '',
  cnic: '',
  phone: '',
  complaint: '',
  complaintName: '',
  broughtBy: false,
  admissionCr: '',
  ward: '',
  wardName: '',
  ambPerson: '',
  ambCnic: '',
  ambPhone: '',
  ambIncident: '',
  ambName: '',
  ambVehicle: '',
  ambCenter: '',
  ambMadadgar: '',
  ambLocation: '',
}

/* Patient fields copied into the form when a row is picked in any popup */
const PATIENT_KEYS = [
  'mrNo', 'prefix', 'patientName', 'relation', 'fatherName', 'age', 'ageUnit', 'gender',
  'province', 'city', 'address', 'cnic', 'phone',
]

/* Visit fields copied into the form when an E.R visit is picked */
const ER_KEYS = [
  'erNo', 'ml', 'mlNo', 'broughtDead', 'catastrophe', 'catastropheName', 'complaint', 'complaintName', 'broughtBy',
  'ambPerson', 'ambCnic', 'ambPhone', 'ambIncident', 'ambName', 'ambVehicle', 'ambCenter', 'ambMadadgar', 'ambLocation',
]

/* Admission fields copied into the form when an admission is picked */
const ADM_KEYS = ['admNo', 'erNo', 'requestNo', 'admissionType', 'ml', 'mlNo', 'ward', 'wardName']

/*
  The 4 search popups. keys = which value goes in each column (after ACTION).
  name / relative / ageText / dateTime are built from the record in the jsx.
  server = the rows come from the backend (Admission Request is connected after HIMS_REQ_ADM is checked).
*/
const MODALS = {
  er: {
    title: 'Search E.M.R.No',
    dates: true,
    server: true,
    searchLabel: 'Search',
    columns: ['ACTION', 'DATE & TIME', 'E.R NO', 'M.R.NO', 'PATIENT NAME', 'RELATIVE NAME', 'AGE', 'PHONE', 'COMPLAIN', 'ADDRESS'],
    keys: ['dateTime', 'erNo', 'mrNo', 'name', 'relative', 'ageText', 'phone', 'complaintName', 'address'],
    empty: 'No records found.',
  },
  mr: {
    title: 'Search M.R.No',
    dates: true,
    server: true,
    searchLabel: 'Search',
    columns: ['ACTION', 'M.R.NO', 'PATIENT NAME', 'RELATIVE NAME', 'GENDER', 'CNIC', 'PHONE', 'AGE'],
    keys: ['mrNo', 'name', 'relative', 'gender', 'cnic', 'phone', 'ageText'],
    empty: 'No records found',
  },
  adm: {
    title: 'Search A.D.M.No',
    dates: true,
    server: true,
    searchLabel: 'Search:',
    columns: ['ACTION', 'M.R.NO', 'I.P.D NO', 'PATIENT NAME', 'GUARDIAN', 'ADDRESS', 'WARD', 'AGE', 'GENDER', 'DATE&TIME'],
    keys: ['mrNo', 'admNo', 'name', 'relative', 'address', 'wardName', 'ageText', 'gender', 'dateTime'],
    empty: 'No records found.',
  },
  request: {
    title: 'Search Admission Request',
    dates: false,
    searchLabel: 'Search:',
    columns: ['ACTION', 'REQUEST NO', 'M.R.NO', 'PATIENT NAME', 'RELATIVE NAME', 'GENDER', 'PHONE', 'CNIC', 'ADDRESS'],
    keys: ['requestNo', 'mrNo', 'name', 'relative', 'gender', 'phone', 'cnic', 'address'],
    empty: 'No admission request found.',
  },
}

const MODAL_TEXT = {
  fromDate: 'From Date:',
  toDate: 'To Date:',
  select: 'Select',
  loading: 'Loading...',
  footer: 'BBS HealthMatrix',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  isRequired: 'is required.',
  saveTitle: 'Are you sure?',
  saveEr: 'Are you sure to save this emergency record?',
  updateEr: 'Are you sure to update this emergency record?',
  saveAdm: 'Are you sure to save this admission?',
  updateAdm: 'Are you sure to update this admission?',
  nameLabel: 'PATIENT NAME',
  close: 'Close',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

const API = {
  info: '/api/er-adm/info',
  lookups: '/api/er-adm/lookups',
  patients: '/api/er-adm/patients',
  er: '/api/er-adm/er',
  adm: '/api/er-adm/adm',
}

const MSG = {
  saved: 'Emergency record saved successfully. E.R No:',
  newPatient: 'New patient M.R.No:',
  updated: 'Emergency record updated successfully. E.R No:',
  admSaved: 'Admission saved successfully. A.D.M No:',
  admUpdated: 'Admission updated successfully. A.D.M No:',
  cnicDigits: 'CNIC must be 13 digits (e.g. 42101-1234567-1).',
  phoneDigits: 'Phone No must be 11 digits (e.g. 03001234567).',
  editExpired: 'This E.R visit is older than 24 hours, so it can not be edited. Press Clear to start a new visit.',
  loadAdmFirst: 'Press Enter in the ADM. Reg. No box (or use its search button) to load this admission first, or press Clear for a new admission.',
  requestLater: 'Admission Request is not connected yet. Please leave A.D.M Request No empty.',
  loadErFirst: 'Press Enter in the ER. Reg. No box (or use its search button) to load this E.R visit first, or press Clear for a new visit.',
  loadMrFirst: 'Press Enter in the Medical Record No box (or use its search button) to load this patient first.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  patient: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0', 'M18 3v4', 'M16 5h4'],
  ambulance: ['M3 7h11v10H3z', 'M14 10h4l3 3v4h-7', 'M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M8.5 9v4', 'M6.5 11h4'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  print: ['M7 9V3h10v6', 'M7 18H4v-7h16v7h-3', 'M7 14h10v7H7z'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  check: ['M5 12l5 5L20 7'],
  chevDown: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
}

export {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  CNIC_DIGITS,
  PHONE_DIGITS,
  SEARCH_WAIT_MS,
  ROWS,
  AMBULANCE_FIELDS,
  EMPTY_FORM,
  PATIENT_KEYS,
  ER_KEYS,
  ADM_KEYS,
  MODALS,
  MODAL_TEXT,
  DIALOG_TEXT,
  API,
  MSG,
  ICONS,
}
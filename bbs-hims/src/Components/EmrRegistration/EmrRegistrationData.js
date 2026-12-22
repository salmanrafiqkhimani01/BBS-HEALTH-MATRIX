const PAGE = {
  eyebrow: 'E.H.I.M.S · EMERGENCY · E.M.R REGISTRATION',
  title: 'Medical Record',
}

/* Counts come from the database (registrations of this hospital / location) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TEXT = {
  title: 'Patient Information',
  editing: 'Editing:',
  saveUpdate: 'Save | Update',
  saving: 'Saving...',
  clear: 'Clear',
  chooseFile: 'Choose File',
  noFile: 'No file chosen',
  savedImage: 'Saved picture',
  search: 'Search...',
  noMatch: 'No results found',
  searchMr: 'Search M.R.No (or type the M.R.No and press Enter)',
  searchDisease: 'Search Disease',
  requiredNote: 'required',
}

const PREFIXES = ['Mr.', 'Mrs.', 'Miss', 'Ms.', 'Master', 'Baby', 'Dr.', 'Prof.']
const RELATIONS = ['S/O', 'D/O', 'W/O', 'F/O']
const GENDERS = ['Male', 'Female', 'Transgender']
const MARITAL_STATUS = ['Single', 'Married', 'Divorced', 'Widowed']
const AGE_UNITS = ['Years', 'Months', 'Days']
const RELIGIONS = ['Islam', 'Christianity', 'Hinduism', 'Sikhism', 'Buddhism', 'Parsi/Zoroastrian']
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
const NATIONALITIES = ['Pakistani', 'Asian', 'North American', 'South American', 'European', 'Australian']

/* CNIC 13 digits (shown as 42101-1234567-1), phone 11 digits */
const CNIC_DIGITS = 13
const PHONE_DIGITS = 11

/* Picture: JPG or PNG, at most 2 MB (the backend checks the same) */
const IMAGE = { types: ['image/jpeg', 'image/png'], maxBytes: 2 * 1024 * 1024 }

/*
  Field types:
  text / number / tel / email = normal input
  select = normal dropdown, combo = dropdown with search box
  combo with "source" = options from the database (provinces / cities / districts), saved as codes
  lookup = input with a search button that opens a popup (modal: 'mr' or 'disease')
  file = Choose File box, empty = blank grid cell
  pair = two fields sharing one grid cell (small + wide)
  Required (sir's rule): patient name, gender, age, CNIC, phone. The M.R.No is made by the backend.
*/
const ROWS = [
  [
    { name: 'mrNo', label: 'Medical Record No', type: 'lookup', modal: 'mr', required: true, auto: true },
    { name: 'oldMrNo', label: 'Old MR No', type: 'text', maxLength: 20 },
    { name: 'image', label: 'Upload Image', type: 'file' },
    { name: 'blank1', type: 'empty' },
  ],
  [
    {
      name: 'pairName',
      type: 'pair',
      fields: [
        { name: 'prefix', label: 'Prefix', type: 'combo', options: PREFIXES },
        { name: 'patientName', label: 'Patient Name', type: 'text', required: true, maxLength: 100 },
      ],
    },
    {
      name: 'pairRelation',
      type: 'pair',
      fields: [
        { name: 'relation', label: 'Relation', type: 'select', options: RELATIONS },
        { name: 'relationName', label: 'Relation Name', type: 'text', maxLength: 100 },
      ],
    },
  ],
  [
    { name: 'gender', label: 'Gender', type: 'select', options: GENDERS, required: true },
    { name: 'maritalStatus', label: 'Marital Status', type: 'select', options: MARITAL_STATUS },
    { name: 'occupation', label: 'Occupation', type: 'text', maxLength: 50 },
    { name: 'disease', label: 'Disease', type: 'lookup', modal: 'disease' },
  ],
  [
    { name: 'age', label: 'Age', type: 'number', required: true, min: 0 },
    { name: 'ageUnit', label: 'UNIT', type: 'select', options: AGE_UNITS },
    { name: 'religion', label: 'Religion', type: 'combo', options: RELIGIONS },
    { name: 'cnic', label: 'CNIC', type: 'text', required: true, mask: 'cnic', maxLength: 15, inputMode: 'numeric', placeholder: '42101-1234567-1' },
  ],
  [
    { name: 'phone', label: 'Phone No', type: 'tel', required: true, mask: 'phone', maxLength: PHONE_DIGITS, inputMode: 'numeric', placeholder: '03001234567' },
    { name: 'email', label: 'Email', type: 'email', maxLength: 100 },
    { name: 'bloodGroup', label: 'Blood Group', type: 'combo', options: BLOOD_GROUPS, placeholder: 'Select Blood Group' },
    { name: 'nationality', label: 'Nationality', type: 'combo', options: NATIONALITIES },
  ],
  [
    { name: 'province', label: 'Province', type: 'combo', source: 'provinces', placeholder: 'Select Province' },
    { name: 'city', label: 'City', type: 'combo', source: 'cities', placeholder: 'Select City' },
    { name: 'district', label: 'District', type: 'combo', source: 'districts', placeholder: 'Select District' },
    { name: 'address', label: 'Address', type: 'text', maxLength: 250 },
  ],
]

/* disease / province / city / district = CODES ('' = nothing chosen); the page shows the names */
const EMPTY_FORM = {
  mrNo: '',
  oldMrNo: '',
  prefix: 'Mr.',
  patientName: '',
  relation: 'S/O',
  relationName: '',
  gender: 'Male',
  maritalStatus: 'Single',
  occupation: '',
  disease: '',
  age: '',
  ageUnit: 'Years',
  religion: 'Islam',
  cnic: '',
  phone: '',
  email: '',
  bloodGroup: '',
  nationality: 'Pakistani',
  province: '',
  city: '',
  district: '',
  address: '',
}

/* Picture state: data = new picture to save (data URL), name = its file name, saved = the record already has one */
const EMPTY_IMAGE = { data: '', name: '', saved: false }

const MR_MODAL = {
  title: 'Search M.R.No',
  fromDate: 'From Date:',
  toDate: 'To Date:',
  search: 'Search',
  columns: ['ACTION', 'M.R.NO', 'PATIENT NAME', 'RELATIVE NAME', 'GENDER', 'CNIC', 'PHONE', 'AGE'],
  empty: 'No records found',
  loading: 'Loading...',
  select: 'Select patient',
  footer: 'BBS HealthMatrix',
}

const DISEASE_MODAL = {
  title: "Disease's Modal",
  columns: ['ACTION', 'DISEASE ID', 'DISEASE NAME'],
  empty: 'No records',
  select: 'Select disease',
  footer: 'Builder And Developed By BBS HealthMatrix',
}

/* Side pop-up with the old records of the typed CNIC / phone */
const HISTORY_TEXT = {
  title: 'Records for',
  clear: 'Clear',
  notFound: 'No history found',
  select: 'Fill the form with this patient',
}

/* How long the "No history found" message stays (milliseconds) */
const TOAST_MS = 3000

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  isRequired: 'is required.',
  cnicDigits: 'CNIC must be 13 digits (e.g. 42101-1234567-1).',
  phoneDigits: 'Phone No must be 11 digits (e.g. 03001234567).',
  ageNumber: 'Age must be a whole number.',
  mrNotLoaded: 'This M.R.No is not loaded. Press Enter in the M.R.No box (or use the search button) to load it, or clear it to save a new patient.',
  imageType: 'Picture must be a JPG or PNG file.',
  imageSize: 'Picture can be at most 2 MB.',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to save this patient?',
  updateMsg: 'Are you sure to update this patient?',
  nameLabel: 'PATIENT NAME',
  close: 'Close',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  emr: '/api/emr',
  counts: '/api/emr/counts',
  lookups: '/api/emr/lookups',
  history: '/api/emr/history',
  search: '/api/emr/search',
  record: '/api/emr/record',
}

const MSG = {
  saved: 'Patient saved successfully. M.R.No:',
  updated: 'Patient updated successfully. M.R.No:',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  patient: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0', 'M18 3v4', 'M16 5h4'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  check: ['M5 12l5 5L20 7'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v6', 'M12 7.5v.5'],
  warn: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16.5v.5'],
  chevDown: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
}

export {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  CNIC_DIGITS,
  PHONE_DIGITS,
  IMAGE,
  ROWS,
  EMPTY_FORM,
  EMPTY_IMAGE,
  MR_MODAL,
  DISEASE_MODAL,
  HISTORY_TEXT,
  TOAST_MS,
  DIALOG_TEXT,
  API,
  MSG,
  ICONS,
}
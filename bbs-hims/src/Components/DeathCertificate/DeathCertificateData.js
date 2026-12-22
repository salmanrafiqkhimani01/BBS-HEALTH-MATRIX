const PAGE = {
  eyebrow: 'E.H.I.M.S · EMERGENCY · DEATH CERTIFICATE',
  title: 'Death Certificate Record',
}

/* Header counters: certificates of this location, read from the database */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Waiting time before the Search Patient pop-up asks the server while typing */
const SEARCH_WAIT_MS = 350

const PATIENT_TEXT = {
  eyebrow: 'ADMITTED PATIENT PROFILE',
  empty: '---',
  mrLabel: 'Medical Record No.',
  mrEmpty: 'MR-0000',
  ipdLabel: 'IPD No.',
  ipdEmpty: 'IPD-0000',
  search: 'Search Patient',
}

/* Info row of the patient card: key = value of the selected patient, icon = ICONS key */
const PATIENT_INFO = [
  { key: 'ageGender', label: 'Age / Gender', icon: 'user' },
  { key: 'dob', label: 'Patient DOB', icon: 'calendar' },
  { key: 'admissionDate', label: 'Admission Date', icon: 'calendar' },
  { key: 'phone', label: 'Contact Number', icon: 'phone' },
  { key: 'cnic', label: 'CNIC Number', icon: 'idCard' },
  { key: 'ward', label: 'Ward', icon: 'bed' },
]

const FORM_TEXT = {
  title: 'Death Certificate',
  select: 'Select',
  save: 'Register',
  update: 'Update',
  clear: 'Clear',
  requiredNote: 'required',
}

const GENDERS = ['Male', 'Female', 'Transgender']
const MARITAL_STATUS = ['Single', 'Married', 'Divorced', 'Widowed']
const MANNER_OF_DEATH = ['Natural', 'Accident', 'Suicide', 'Homicide', 'Pending Investigation', 'Undetermined']
const DEATH_TYPES = ['Hospital Death', 'Brought Dead', 'Maternal Death', 'Neonatal Death', 'Stillbirth']
const YES_NO = ['Yes', 'No']

/* CNIC: 13 digits shown as 12345-1234567-1; phone: 11 digits */
const CNIC_FIELDS = ['cnic', 'recipientCnic']
const PHONE_FIELDS = ['phone', 'recipientPhone']

/*
  Form sections. Each row is a grid with `cols` columns; a field can take `span` columns.
  Field types:
  auto     = read-only, filled when a patient is picked (or the logged-in user for the CMO).
             Handover Date And Time shows the current date and time; the server saves "now" on every save.
  M.R. No, IPD No and Name Of Deceased are not shown in the form: they come from the picked patient
  (patient card above) and are still sent to the backend.
  select   = dropdown with a "Select" first option
  textarea = big text box
  text / tel / date / time / datetime-local = normal inputs
*/
const SECTIONS = [
  {
    key: 'decedent',
    title: "Decedent's Information",
    rows: [
      {
        cols: 3,
        fields: [
          { name: 'fatherName', label: 'Father / Husband Name', type: 'text', maxLength: 100 },
          { name: 'cnic', label: 'Patient CNIC', type: 'text', required: true },
          { name: 'phone', label: 'Patient Contact Number', type: 'tel', required: true },
        ],
      },
      {
        cols: 3,
        fields: [
          { name: 'age', label: 'Age', type: 'text', maxLength: 40 },
          { name: 'gender', label: 'Gender', type: 'select', options: GENDERS, required: true },
          { name: 'maritalStatus', label: 'Marital Status', type: 'select', options: MARITAL_STATUS },
        ],
      },
      {
        cols: 3,
        fields: [
          { name: 'religion', label: 'Religion', type: 'text', maxLength: 20 },
          { name: 'caste', label: 'Caste', type: 'text', maxLength: 80 },
        ],
      },
      {
        cols: 1,
        fields: [{ name: 'address', label: 'Complete Address', type: 'textarea', maxLength: 250 }],
      },
    ],
  },
  {
    key: 'death',
    title: 'Admission & Death Details',
    rows: [
      {
        cols: 4,
        fields: [
          { name: 'admissionDate', label: 'Date Of Admission', type: 'auto' },
          { name: 'admissionTime', label: 'Time Of Admission', type: 'auto' },
          { name: 'deathDate', label: 'Date Of Death', type: 'date', required: true },
          { name: 'deathTime', label: 'Time Of Death', type: 'time', required: true },
        ],
      },
      {
        cols: 3,
        fields: [
          { name: 'ward', label: 'Ward Name', type: 'auto' },
          { name: 'diagnosis', label: 'Diagnosis', type: 'textarea', span: 2, maxLength: 500 },
        ],
      },
    ],
  },
  {
    key: 'cause',
    title: 'Cause of Death',
    rows: [
      {
        cols: 2,
        fields: [
          { name: 'immediateCause', label: 'Immediate Cause Of Death', type: 'textarea', required: true, maxLength: 240 },
          { name: 'underlyingCause', label: 'Underlying Cause Of Death', type: 'textarea', maxLength: 500 },
        ],
      },
      {
        cols: 3,
        fields: [
          { name: 'manner', label: 'Manner Of Death', type: 'select', options: MANNER_OF_DEATH },
          { name: 'deathType', label: 'Death Type', type: 'select', options: DEATH_TYPES },
          { name: 'receivedDead', label: 'Received Dead', type: 'select', options: YES_NO, required: true },
        ],
      },
    ],
  },
  {
    key: 'physician',
    title: 'Certifying Physician',
    rows: [
      {
        cols: 2,
        fields: [
          { name: 'doctor', label: 'Duty Doctor (CMO)', type: 'auto' },
          { name: 'designation', label: 'Designation', type: 'text', maxLength: 100 },
        ],
      },
    ],
  },
  {
    key: 'handover',
    title: 'Receipt of Body Handover',
    rows: [
      {
        cols: 3,
        fields: [
          { name: 'recipientName', label: 'Recipient Name', type: 'text', maxLength: 150 },
          { name: 'recipientParentage', label: 'Recipient Parentage', type: 'text', maxLength: 150 },
          { name: 'recipientCnic', label: 'Recipient CNIC', type: 'text' },
        ],
      },
      {
        cols: 3,
        fields: [
          { name: 'recipientPhone', label: 'Recipient Contact Number', type: 'tel' },
          { name: 'relationship', label: 'Relationship To Deceased', type: 'text', maxLength: 50 },
          { name: 'handoverAt', label: 'Handover Date And Time', type: 'auto' },
        ],
      },
      {
        cols: 1,
        fields: [{ name: 'recipientAddress', label: 'Recipient Address', type: 'textarea', maxLength: 500 }],
      },
      {
        cols: 2,
        fields: [
          { name: 'handoverDoctor', label: 'Body Handing-Over Doctor', type: 'text', maxLength: 150 },
          { name: 'handoverDesignation', label: 'Handover Doctor Designation', type: 'text', maxLength: 100 },
        ],
      },
    ],
  },
]

/* Every field of the form starts empty, except the CMO (filled by the jsx).
   dcno = certificate being edited ('' = new certificate) */
const EMPTY_FORM = {
  dcno: '',
  mrNo: '',
  ipdNo: '',
  patientName: '',
  fatherName: '',
  cnic: '',
  phone: '',
  age: '',
  gender: '',
  maritalStatus: '',
  religion: '',
  caste: '',
  address: '',
  admissionDate: '',
  admissionTime: '',
  deathDate: '',
  deathTime: '',
  ward: '',
  diagnosis: '',
  immediateCause: '',
  underlyingCause: '',
  manner: '',
  deathType: '',
  receivedDead: '',
  doctor: '',
  designation: '',
  recipientName: '',
  recipientParentage: '',
  recipientCnic: '',
  recipientPhone: '',
  relationship: '',
  handoverAt: '',
  recipientAddress: '',
  handoverDoctor: '',
  handoverDesignation: '',
}

/* Patient values copied into the form when a patient is picked (name / date / time are set in the jsx) */
const PATIENT_KEYS = [
  'mrNo', 'ipdNo', 'fatherName', 'cnic', 'phone', 'age', 'gender', 'maritalStatus',
  'religion', 'address', 'ward', 'diagnosis',
]

/* Values sent to the backend when saving */
const SAVE_KEYS = [
  'dcno', 'mrNo', 'ipdNo', 'fatherName', 'cnic', 'phone', 'age', 'gender', 'maritalStatus', 'religion', 'caste',
  'address', 'deathDate', 'deathTime', 'diagnosis', 'immediateCause', 'underlyingCause', 'manner', 'deathType',
  'receivedDead', 'designation', 'recipientName', 'recipientParentage', 'recipientCnic', 'recipientPhone',
  'relationship', 'recipientAddress', 'handoverDoctor', 'handoverDesignation',
]

const ADM_MODAL = {
  title: 'Search Patient',
  fromDate: 'From Date:',
  toDate: 'To Date:',
  search: 'Search:',
  columns: ['ACTION', 'M.R.NO', 'I.P.D NO', 'PATIENT NAME', 'GUARDIAN', 'ADDRESS', 'WARD', 'AGE', 'GENDER', 'DATE&TIME'],
  empty: 'No admitted patient found.',
  loading: 'Loading...',
  select: 'Select patient',
  hasCertificate: 'Death certificate already made:',
  footer: 'BBS HealthMatrix',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  isRequired: 'is required.',
  noPatient: 'Please select a patient first (click Search Patient above).',
  cnicDigits: 'must be 13 digits (e.g. 42101-1234567-1).',
  phoneDigits: 'must be 11 digits (e.g. 03001234567).',
  futureDeath: 'Date and time of death cannot be in the future. Please select a past date and time.',
  beforeAdmission: 'Date of death cannot be before the date of admission.',
  passwordTitle: 'Enter Your Password',
  passwordMsg: 'Enter your password to process.',
  passwordLabel: 'Password',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  passwordEmpty: 'Please enter your password.',
  confirm: 'Confirm',
  saving: 'Saving...',
  cancel: 'Cancel',
  createdTitle: 'Death Certificate Created',
  updatedTitle: 'Death Certificate Updated',
  createdMsg: 'The death certificate has been created successfully.',
  updatedMsg: 'The death certificate has been updated successfully.',
  errorTitle: 'Could Not Save',
  nameLabel: 'NAME OF DECEASED',
  dcLabel: 'DC NO',
  close: 'Close',
  ok: 'OK',
}

const API = {
  counts: '/api/death-certificates/counts',
  patients: '/api/death-certificates/patients',
  certificates: '/api/death-certificates',
}

const MSG = {
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  users: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M16 4.5a3.5 3.5 0 0 1 0 7', 'M18 14.5a6 6 0 0 1 4 6.5'],
  folder: ['M3 6h6l2 2h10v11H3z'],
  bed: ['M3 7v12', 'M3 15h18v4', 'M21 15v-3a3 3 0 0 0-3-3h-7v6', 'M7 11a2 2 0 1 0 0 .01'],
  calendar: ['M4 6h16v15H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  phone: ['M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z'],
  idCard: ['M3 5h18v14H3z', 'M8 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M5.5 16a3 3 0 0 1 5 0', 'M14 10h4', 'M14 14h4'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  certificate: ['M5 3h14v14H5z', 'M8 7h8', 'M8 11h5', 'M10 17v4l2-1.5 2 1.5v-4'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  check: ['M5 12l5 5L20 7'],
  lock: ['M6 11h12v10H6z', 'M8 11V7a4 4 0 0 1 8 0v4', 'M12 15v2'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  eyeOff: ['M3 3l18 18', 'M10.6 6.1A9.8 9.8 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.2 3.9', 'M6.6 6.6C3.7 8.4 2 12 2 12s3.5 6 10 6a9.6 9.6 0 0 0 4.4-1.1', 'M9.9 9.9a3 3 0 0 0 4.2 4.2'],
  close: 'M6 6l12 12M18 6L6 18',
}

export {
  PAGE,
  COUNTERS,
  SEARCH_WAIT_MS,
  PATIENT_TEXT,
  PATIENT_INFO,
  FORM_TEXT,
  CNIC_FIELDS,
  PHONE_FIELDS,
  SECTIONS,
  EMPTY_FORM,
  PATIENT_KEYS,
  SAVE_KEYS,
  ADM_MODAL,
  DIALOG_TEXT,
  API,
  MSG,
  ICONS,
}
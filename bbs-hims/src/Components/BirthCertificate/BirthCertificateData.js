/* Backend address of this page (same server as the other pages) */
const API_URL = '/api/birth-certificates'

const PAGE = {
  eyebrow: 'E.H.I.M.S · EMERGENCY · BIRTH CERTIFICATE',
  title: 'Birth Certificate Record',
}

/* Certificates created today / this month / this year (from the database) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const PATIENT_TEXT = {
  eyebrow: 'ADMITTED PATIENT PROFILE',
  empty: '---',
  mrLabel: 'Medical Record No.',
  mrEmpty: 'MR-0000',
  ipdLabel: 'IPD No.',
  ipdEmpty: 'IPD-0000',
  search: 'Search Patient',
}

/* Info row of the patient card: key = value of the selected admission, icon = ICONS key */
const PATIENT_INFO = [
  { key: 'ageGender', label: 'Age / Gender', icon: 'user' },
  { key: 'dob', label: 'Patient DOB', icon: 'calendar' },
  { key: 'admissionDate', label: 'Admission Date', icon: 'calendar' },
  { key: 'phone', label: 'Contact Number', icon: 'phone' },
  { key: 'cnic', label: 'CNIC Number', icon: 'idCard' },
  { key: 'ward', label: 'Ward', icon: 'bed' },
]

const FORM_TEXT = {
  title: 'Birth Certificate',
  search: 'Search...',
  noMatch: 'No results found',
  save: 'Register',
  update: 'Update',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

const GENDERS = ['Male', 'Female']

/* Consultants, provinces, cities and districts come from the database (setup tables) */

/* CNIC boxes: 13 digits shown as 12345-1234567-1 */
const CNIC_FIELDS = ['motherCnic', 'fatherCnic']
const CNIC_PLACEHOLDER = '12345-1234567-1'

/* Birth weight in Kg: allowed range */
const WEIGHT_MIN = 0.3
const WEIGHT_MAX = 8

/* Height in cm: allowed range (optional field) */
const HEIGHT_MIN = 20
const HEIGHT_MAX = 70

/*
  Form rows. Each row is a grid with `cols` columns.
  Field types:
  auto     = read-only, filled when an admitted patient is picked in Search Patient
             (Status and Procedure are not saved in any table, so they always stay empty)
  combo    = dropdown with search box (dependsOn = stays disabled until that field is chosen)
  select   = normal dropdown
  textarea = big text box (takes the whole row)
  text / date / time / number = normal inputs
*/
const ROWS = [
  {
    cols: 3,
    fields: [
      { name: 'mrNo', label: 'M.R.No', type: 'auto', patient: true },
      { name: 'ipdNo', label: 'IPD No', type: 'auto', patient: true },
      { name: 'consultant', label: 'Consultant Name', type: 'combo', placeholder: 'Select Consultant' },
    ],
  },
  {
    cols: 3,
    fields: [
      { name: 'status', label: 'Status', type: 'auto' },
      { name: 'procedure', label: 'Procedure', type: 'auto' },
      { name: 'babyName', label: 'Baby Name', type: 'text', required: true, maxLength: 150 },
    ],
  },
  {
    cols: 3,
    fields: [
      { name: 'gender', label: 'Gender', type: 'select', placeholder: 'Select Gender', options: GENDERS, required: true },
      { name: 'dob', label: 'Date Of Birth', type: 'date', required: true },
      { name: 'time', label: 'Time Of Birth', type: 'time', required: true },
    ],
  },
  {
    cols: 3,
    fields: [
      { name: 'fatherName', label: 'Father Name', type: 'text', maxLength: 150 },
      { name: 'motherName', label: 'Mother Name', type: 'text', required: true, maxLength: 150 },
      { name: 'province', label: 'Province', type: 'combo', placeholder: 'Select Province' },
    ],
  },
  {
    cols: 3,
    fields: [
      { name: 'city', label: 'City', type: 'combo', placeholder: 'Select City', dependsOn: 'province' },
      { name: 'district', label: 'District', type: 'combo', placeholder: 'Select District', dependsOn: 'city' },
      { name: 'issuedBy', label: 'Issued By', type: 'text', maxLength: 150 },
    ],
  },
  {
    cols: 3,
    fields: [
      { name: 'weight', label: 'Birth Weight (Kg)', type: 'number', required: true },
      { name: 'height', label: 'Height (cm)', type: 'text', maxLength: 5 },
    ],
  },
  {
    cols: 2,
    fields: [
      { name: 'motherCnic', label: "Mother's CNIC", type: 'text' },
      { name: 'fatherCnic', label: "Father's CNIC", type: 'text' },
    ],
  },
  {
    cols: 2,
    fields: [
      { name: 'placeOfBirth', label: 'Place Of Birth', type: 'text', required: true, maxLength: 250 },
      { name: 'handedOverTo', label: 'Baby Handed Over To', type: 'text', maxLength: 150 },
    ],
  },
  {
    cols: 2,
    fields: [{ name: 'relation', label: 'Relation', type: 'text', maxLength: 50 }],
  },
  {
    cols: 1,
    fields: [{ name: 'address', label: 'Address', type: 'textarea', required: true, maxLength: 250 }],
  },
  {
    cols: 1,
    fields: [{ name: 'babyCondition', label: 'Baby Condition', type: 'textarea', required: true, maxLength: 500 }],
  },
  {
    cols: 2,
    fields: [
      { name: 'deliveredBy', label: 'Delivered By (Doctor / Midwife)', type: 'text', required: true, maxLength: 150 },
      { name: 'administrator', label: 'Administrator / Dy. Administrator', type: 'text', maxLength: 150 },
    ],
  },
]

const EMPTY_FORM = {
  mrNo: '',
  ipdNo: '',
  consultant: '',
  status: '',
  procedure: '',
  babyName: '',
  gender: '',
  dob: '',
  time: '',
  fatherName: '',
  motherName: '',
  province: '',
  city: '',
  district: '',
  issuedBy: '',
  weight: '',
  height: '',
  motherCnic: '',
  fatherCnic: '',
  placeOfBirth: '',
  handedOverTo: '',
  relation: '',
  address: '',
  babyCondition: '',
  deliveredBy: '',
  administrator: '',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required or invalid information',
  requiredMsg: 'Correct the highlighted fields before saving.',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to register this birth certificate?',
  updateMsg: 'Are you sure to update this birth certificate?',
  savedTitle: 'Birth Certificate Registered',
  savedMsg: 'The birth certificate has been registered successfully.',
  updatedTitle: 'Birth Certificate Updated',
  updatedMsg: 'The birth certificate has been updated successfully.',
  errorTitle: 'Could not save',
  loadError: 'Could not load data. Please try again.',
  nameLabel: 'BABY NAME',
  birthNoLabel: 'BIRTH NO',
  close: 'Close',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

/* Messages shown under a highlighted field */
const FIELD_ERRORS = {
  required: 'This field is required.',
  noPatient: 'Select an admitted patient first.',
  futureBirth: 'Date and time of birth cannot be in the future.',
  weight: `Enter a weight between ${WEIGHT_MIN} and ${WEIGHT_MAX} Kg.`,
  height: `Enter a height between ${HEIGHT_MIN} and ${HEIGHT_MAX} cm.`,
  cnic: 'CNIC must be 13 digits (e.g. 12345-1234567-1).',
}

const ADM_MODAL = {
  title: 'Search Patient',
  fromDate: 'From Date:',
  toDate: 'To Date:',
  search: 'Search:',
  columns: ['ACTION', 'M.R.NO', 'I.P.D NO', 'PATIENT NAME', 'GUARDIAN', 'ADDRESS', 'WARD', 'AGE', 'GENDER', 'DATE&TIME'],
  empty: 'No records found.',
  loading: 'Loading...',
  select: 'Select patient',
  footer: 'BBS HealthMatrix',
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
  baby: ['M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M10 7h.01', 'M14 7h.01', 'M10.5 9a2 2 0 0 0 3 0', 'M6 21v-3a6 6 0 0 1 12 0v3'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  check: ['M5 12l5 5L20 7'],
  chevDown: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
}

export {
  API_URL,
  PAGE,
  COUNTERS,
  PATIENT_TEXT,
  PATIENT_INFO,
  FORM_TEXT,
  CNIC_FIELDS,
  CNIC_PLACEHOLDER,
  WEIGHT_MIN,
  WEIGHT_MAX,
  HEIGHT_MIN,
  HEIGHT_MAX,
  ROWS,
  EMPTY_FORM,
  DIALOG_TEXT,
  FIELD_ERRORS,
  ADM_MODAL,
  ICONS,
}
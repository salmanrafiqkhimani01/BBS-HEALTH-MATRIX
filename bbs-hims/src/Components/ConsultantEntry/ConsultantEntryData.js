const PAGE = {
  eyebrow: 'CONSULTANT · DOCTOR SETUP',
  title: 'Consultant Entry',
}

const COUNTERS = [
  { key: 'roster', label: 'ON ROSTER' },
  { key: 'locked', label: 'LOCKED' },
]

const FORM_TEXT = {
  title: 'Consultant Form',
  specPlaceholder: '--- Select Speciality ---',
  rptPlaceholder: '--- Select ---',
  save: 'Save',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

const LABELS = {
  name: 'Consultant Name',
  speciality: 'Speciality',
  mobile: 'Mobile No',
  email: 'Email',
  address: 'Address',
  area: 'Area',
  residence: 'Residence',
  office: 'Office',
  ntn: 'N.T.N',
  share: 'Share:',
  rpt: 'RPT',
}

/* RPT choices (same as the old site) */
const RPT_OPTIONS = ['YES', 'NO']

/* speciality = speciality CODE ('' = not chosen); the list itself comes from HIMS_SPECIALITY */
const EMPTY_FORM = {
  name: '',
  speciality: '',
  mobile: '',
  email: '',
  address: '',
  area: '',
  residence: '',
  office: '',
  ntn: '',
  share: '0',
  rpt: '',
}

/* Longest text each field may have (same as the HIMS_DOCTORS columns and the backend) */
const MAX = { name: 50, mobile: 15, email: 30, address: 70, area: 50, residence: 15, office: 15, ntn: 50 }

const TABLE_TEXT = {
  title: 'All Consultants',
  hint: 'CONSULTANTS',
  select: 'Edit',
  lock: 'Lock',
  unlock: 'Unlock',
  active: 'Active',
  locked: 'Locked',
  empty: 'No consultants added yet.',
}

const COLUMNS = ['SELECT', 'UPDATE', 'NAME', 'SPECIALITY', 'MOBILE', 'EMAIL', 'N.T.N', 'SHARE', 'STATUS']

const DIALOG_TEXT = {
  title: 'Are you sure?',
  lockMsg: 'Are you sure to lock this consultant?',
  unlockMsg: 'Are you sure to unlock this consultant?',
  saveMsg: 'Are you sure to save this consultant?',
  updateMsg: 'Are you sure to update this consultant?',
  nameLabel: 'DOCTOR NAME',
  yes: 'Yes',
  no: 'No',
}

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  consultants: '/api/consultants',
}

const MSG = {
  saved: 'Consultant saved successfully.',
  updated: 'Consultant updated successfully.',
  locked: 'Consultant locked.',
  unlocked: 'Consultant unlocked.',
  noName: 'Please enter consultant name.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  edit: ['M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3z', 'M13.5 6.5l3 3'],
  lock: ['M6 11h12v9H6z', 'M8 11V8a4 4 0 0 1 8 0v3'],
  unlock: ['M6 11h12v9H6z', 'M8 11V8a4 4 0 0 1 7.5-2'],
}

export { PAGE, COUNTERS, FORM_TEXT, LABELS, RPT_OPTIONS, EMPTY_FORM, MAX, TABLE_TEXT, COLUMNS, DIALOG_TEXT, API, MSG, ICONS }
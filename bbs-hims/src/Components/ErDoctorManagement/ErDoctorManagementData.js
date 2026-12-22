const PAGE = {
  eyebrow: 'E.R · DOCTOR MANAGEMENT',
  title: 'Casualty Medical Officer',
}

const COUNTERS = [
  { key: 'roster', label: 'ON ROSTER' },
  { key: 'locked', label: 'LOCKED' },
]

/* The database keeps every doctor; the list shows only this many (A-Z). Change it here to show more. */
const MAX_DOCTORS = 10

const FORM_TEXT = {
  title: 'Doctor Form',
  save: 'Save Doctor',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

/* Only the columns of SETUP_HIMS_DR; all are required (sir's rule).
   The doctor code (DR_CODE) is made by the database and never shown. */
const FIELD_ROWS = [
  {
    id: 'row1',
    layout: 'three',
    fields: [
      { name: 'doctorName', label: 'DOCTOR NAME', type: 'text', required: true },
      { name: 'pmdc', label: 'P.M.D.C', type: 'text', mono: true, required: true },
      { name: 'cnic', label: 'CNIC', type: 'text', placeholder: '42101-1234567-1', mono: true, required: true, maxLength: 15, inputMode: 'numeric' },
    ],
  },
  {
    id: 'row2',
    layout: 'two',
    fields: [
      { name: 'phone', label: 'PHONE', type: 'tel', placeholder: '03001234567', mono: true, required: true, maxLength: 11, inputMode: 'numeric' },
      { name: 'doj', label: 'D.O.J', type: 'date', mono: true, required: true },
    ],
  },
  {
    id: 'row3',
    layout: 'two',
    fields: [{ name: 'address', label: 'ADDRESS', type: 'text', required: true }],
  },
]

const EMPTY_FORM = {
  doctorName: '',
  pmdc: '',
  cnic: '',
  phone: '',
  doj: '',
  address: '',
}

const TABLE_TEXT = {
  title: 'Recent Records',
  hint: 'DOCTORS',
  select: 'Select',
  lock: 'Lock',
  unlock: 'Unlock',
  unlocked: 'Unlocked',
  locked: 'Locked',
  empty: 'No doctors added yet.',
}

const COLUMNS = ['SELECT', 'ACTION', 'NAME', 'P.M.D.C NO.', 'CNIC', 'PHONE', 'D.O.J', 'STATUS']

const CONFIRM_TEXT = {
  title: 'Are you sure?',
  lockMsg: 'Are you sure to lock this doctor?',
  unlockMsg: 'Are you sure to unlock this doctor?',
  saveMsg: 'Are you sure to save this doctor?',
  updateMsg: 'Are you sure to update this doctor?',
  nameLabel: 'DOCTOR NAME',
  yes: 'Yes',
  no: 'No',
}

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  doctors: '/api/er-doctors',
}

const MSG = {
  saved: 'Doctor saved successfully.',
  updated: 'Doctor updated successfully.',
  locked: 'Doctor locked successfully.',
  unlocked: 'Doctor unlocked successfully.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
}

export { PAGE, COUNTERS, MAX_DOCTORS, FORM_TEXT, FIELD_ROWS, EMPTY_FORM, TABLE_TEXT, COLUMNS, CONFIRM_TEXT, API, MSG, ICONS }
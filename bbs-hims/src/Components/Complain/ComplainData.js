const PAGE = {
  eyebrow: 'MANAGEMENT · COMPLAINT MANAGEMENT',
  title: "Complain's Record",
}

const COUNTERS = [
  { key: 'total', label: 'COMPLAINS' },
  { key: 'locked', label: 'LOCKED' },
]

const FORM_TEXT = {
  title: 'Complain Registration',
  save: 'Save | Update',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

/* The complain code is made by the database and never shown */
const LABELS = {
  name: 'Complain Name',
}

const EMPTY_FORM = { name: '' }

/* Longest name (the SETUP_HIMS_COMPLAIN.ComplainName column size) */
const MAX = { name: 250 }

const TABLE_TEXT = {
  title: 'Complain Registered',
  hint: 'COMPLAINS',
  select: 'Select',
  lock: 'Lock',
  unlock: 'Unlock',
  unlocked: 'Unlocked',
  locked: 'Locked',
  empty: 'No complains added yet.',
  noDate: 'N/A',
}

const CONFIRM_TEXT = {
  title: 'Are you sure?',
  lockMsg: 'Are you sure to lock this record?',
  unlockMsg: 'Are you sure to unlock this record?',
  saveMsg: 'Are you sure to save this record?',
  updateMsg: 'Are you sure to update this record?',
  nameLabel: 'COMPLAIN NAME',
  yes: 'Yes',
  no: 'No',
}

const COLUMNS = ['SELECT', 'ACTION', 'COMPLAIN NAME', 'STATUS', 'CREATED AT']

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  complains: '/api/complains',
}

const MSG = {
  saved: 'Complain saved successfully.',
  updated: 'Complain updated successfully.',
  locked: 'Complain locked.',
  unlocked: 'Complain unlocked.',
  required: 'is required.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
}

export { PAGE, COUNTERS, FORM_TEXT, LABELS, EMPTY_FORM, MAX, TABLE_TEXT, CONFIRM_TEXT, COLUMNS, API, MSG, ICONS }
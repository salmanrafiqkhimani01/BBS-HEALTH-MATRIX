const PAGE = {
  eyebrow: 'SERVICES · MAIN SERVICES',
  title: 'Head Services Record',
}

const COUNTERS = [
  { key: 'total', label: 'SERVICES' },
  { key: 'locked', label: 'LOCKED' },
]

const FORM_TEXT = {
  title: 'Head Services',
  save: 'Save | Update',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

const LABELS = {
  name: 'Head Name',
}

/* The head code is made by the database and is not shown on the page */
const EMPTY_FORM = { name: '' }

/* Longest head name (same as the SETUP_HIMS_HSERVICE column and the backend) */
const MAX = { name: 200 }

const TABLE_TEXT = {
  title: 'Registered Head Services',
  hint: 'SERVICES',
  select: 'Select',
  lock: 'Lock',
  unlock: 'Unlock',
  unlocked: 'Unlocked',
  locked: 'Locked',
  empty: 'No head services added yet.',
}

const CONFIRM_TEXT = {
  title: 'Are you sure?',
  lockMsg: 'Are you sure to lock this service?',
  unlockMsg: 'Are you sure to unlock this service?',
  saveMsg: 'Are you sure to save this service?',
  updateMsg: 'Are you sure to update this service?',
  nameLabel: 'SERVICE NAME',
  yes: 'Yes',
  no: 'No',
}

const COLUMNS = ['SELECT', 'ACTION', 'SERVICE NAME', 'STATUS']

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  heads: '/api/head-services',
}

const MSG = {
  saved: 'Head service saved successfully.',
  updated: 'Head service updated successfully.',
  locked: 'Head service locked.',
  unlocked: 'Head service unlocked.',
  noName: 'Please enter head name.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
}

export { PAGE, COUNTERS, FORM_TEXT, LABELS, EMPTY_FORM, MAX, TABLE_TEXT, CONFIRM_TEXT, COLUMNS, API, MSG, ICONS }
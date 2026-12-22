const PAGE = {
  eyebrow: 'MANAGEMENT · DISEASE MANAGEMENT',
  title: 'Disease Record',
}

const COUNTERS = [
  { key: 'total', label: 'DISEASES' },
  { key: 'locked', label: 'LOCKED' },
]

const FORM_TEXT = {
  title: 'Disease Registration',
  save: 'Save | Update',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

/* The disease code is made by the database and never shown */
const LABELS = {
  name: 'Disease Name',
  description: 'Disease Description',
}

const EMPTY_FORM = { name: '', description: '' }

/* Longest name (the SETUP_DISEASE.Disease_Name column size; the description has no limit) */
const MAX = { name: 200 }

const TABLE_TEXT = {
  title: 'Registered Disease',
  hint: 'DISEASES',
  select: 'Select',
  lock: 'Lock',
  unlock: 'Unlock',
  unlocked: 'Unlocked',
  locked: 'Locked',
  empty: 'No diseases added yet.',
}

const CONFIRM_TEXT = {
  title: 'Are you sure?',
  lockMsg: 'Are you sure to lock this disease?',
  unlockMsg: 'Are you sure to unlock this disease?',
  saveMsg: 'Are you sure to save this disease?',
  updateMsg: 'Are you sure to update this disease?',
  nameLabel: 'DISEASE NAME',
  yes: 'Yes',
  no: 'No',
}

/* The code column is removed (the code is never shown) */
const COLUMNS = ['SELECT', 'ACTION', 'DISEASE NAME', 'DESCRIPTION', 'CREATE AT', 'UPDATE AT', 'STATUS']

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  diseases: '/api/diseases',
}

const MSG = {
  saved: 'Disease saved successfully.',
  updated: 'Disease updated successfully.',
  locked: 'Disease locked.',
  unlocked: 'Disease unlocked.',
  required: 'is required.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
}

export { PAGE, COUNTERS, FORM_TEXT, LABELS, EMPTY_FORM, MAX, TABLE_TEXT, CONFIRM_TEXT, COLUMNS, API, MSG, ICONS }
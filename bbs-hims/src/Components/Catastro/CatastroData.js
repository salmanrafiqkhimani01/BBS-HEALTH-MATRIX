const PAGE = {
  eyebrow: 'MANAGEMENT · CATASTROPHE MANAGEMENT',
  title: "Catastro's Record",
}

const COUNTERS = [
  { key: 'total', label: 'CATASTROS' },
  { key: 'locked', label: 'LOCKED' },
]

const FORM_TEXT = {
  title: 'Catastro Registration',
  save: 'Save | Update',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

/* The catastro code is made by the database and never shown */
const LABELS = {
  name: 'Catastro Name',
}

const EMPTY_FORM = { name: '' }

/* Longest name (the SETUP_HIMS_Catastro.CatasName column size) */
const MAX = { name: 240 }

const TABLE_TEXT = {
  title: 'Catastro Registered',
  hint: 'CATASTROS',
  select: 'Select',
  lock: 'Lock',
  unlock: 'Unlock',
  unlocked: 'Unlocked',
  locked: 'Locked',
  empty: 'No catastros added yet.',
}

const CONFIRM_TEXT = {
  title: 'Are you sure?',
  lockMsg: 'Are you sure to lock this record?',
  unlockMsg: 'Are you sure to unlock this record?',
  saveMsg: 'Are you sure to save this record?',
  updateMsg: 'Are you sure to update this record?',
  nameLabel: 'CATASTRO NAME',
  yes: 'Yes',
  no: 'No',
}

const COLUMNS = ['SELECT', 'ACTION', 'CATASTRO NAME', 'STATUS', 'CREATED AT']

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  catastros: '/api/catastros',
}

const MSG = {
  saved: 'Catastro saved successfully.',
  updated: 'Catastro updated successfully.',
  locked: 'Catastro locked.',
  unlocked: 'Catastro unlocked.',
  required: 'is required.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
}

export { PAGE, COUNTERS, FORM_TEXT, LABELS, EMPTY_FORM, MAX, TABLE_TEXT, CONFIRM_TEXT, COLUMNS, API, MSG, ICONS }
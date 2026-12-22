const PAGE = {
  eyebrow: 'WARDS · SUB WARD',
  title: "Sub-Ward's Record",
}

const COUNTERS = [
  { key: 'total', label: 'SUB-WARDS' },
  { key: 'locked', label: 'LOCKED' },
]

const FORM_TEXT = {
  title: 'Sub-Ward Registration',
  wardPlaceholder: '--- Select Ward ---',
  save: 'Save | Update',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

const LABELS = {
  ward: 'Ward',
  name: 'Sub-Ward Name',
  floor: 'Floor Name',
}

/* ward = ward code ('' = not chosen). The sub-ward code is made by the database and is not shown. */
const EMPTY_FORM = { ward: '', name: '', floor: '' }

/* Longest text (same as the SETUP_HIMS_SWARDS columns and the backend) */
const MAX = { name: 250, floor: 250 }

const TABLE_TEXT = {
  title: 'Sub-Ward Registered',
  hint: 'SUB-WARDS',
  noWardHint: 'NO WARD SELECTED',
  select: 'Select',
  lock: 'Lock',
  unlock: 'Unlock',
  unlocked: 'Unlocked',
  locked: 'Locked',
  selectWard: 'Please select ward to show sub-wards.',
  empty: 'No sub-wards registered under this ward yet.',
}

const CONFIRM_TEXT = {
  title: 'Are you sure?',
  lockMessage: 'Do you want to Lock this Sub-Ward?',
  unlockMessage: 'Do you want to Unlock this Sub-Ward?',
  yesLock: 'Yes, Lock it!',
  yesUnlock: 'Yes, Unlock it!',
  cancel: 'Cancel',
}

/* Same columns as the old site (the codes are not shown) */
const COLUMNS = ['SELECT', 'ACTION', 'SUB-WARD NAME', 'FLOOR', 'STATUS']

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  subWards: '/api/sub-wards',
}

const MSG = {
  saved: 'Sub-ward saved successfully.',
  updated: 'Sub-ward updated successfully.',
  locked: 'Sub-ward locked.',
  unlocked: 'Sub-ward unlocked.',
  required: 'required.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
}

export { PAGE, COUNTERS, FORM_TEXT, LABELS, EMPTY_FORM, MAX, TABLE_TEXT, CONFIRM_TEXT, COLUMNS, API, MSG, ICONS }
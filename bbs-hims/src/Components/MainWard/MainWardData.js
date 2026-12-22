const PAGE = {
  eyebrow: 'WARDS · MAIN WARD',
  title: "Ward's Record",
}

const COUNTERS = [
  { key: 'total', label: 'WARDS' },
  { key: 'locked', label: 'LOCKED' },
]

const FORM_TEXT = {
  title: 'Ward Registration',
  departmentPlaceholder: '--- SELECT DEPARTMENT ---',
  /* Shown after a locked department's name (only when it is the selected ward's department) */
  lockedDept: '(Locked)',
  save: 'Save | Update',
    clear: 'Clear',
  saving: 'Saving...',
  requiredNote: 'required',
}

const LABELS = {
  department: 'Department',
  name: 'Ward Name',
}

/* department = department code ('' = not chosen). The ward code is made by the database and is not shown. */
const EMPTY_FORM = { department: '', name: '' }

/* Longest ward name (same as the SETUP_HIMS_WARDS column and the backend) */
const MAX = { name: 250 }

const TABLE_TEXT = {
  title: 'Ward Registered',
  hint: 'WARDS',
  select: 'Select',
  lock: 'Lock',
  unlock: 'Unlock',
  unlocked: 'Unlocked',
  locked: 'Locked',
  empty: 'No wards registered yet.',
}

const CONFIRM_TEXT = {
  title: 'Are you sure?',
  lockMessage: 'Do you want to Lock this Ward?',
  unlockMessage: 'Do you want to Unlock this Ward?',
  yesLock: 'Yes, Lock it!',
  yesUnlock: 'Yes, Unlock it!',
  cancel: 'Cancel',
}

const COLUMNS = ['SELECT', 'ACTION', 'WARD NAME', 'STATUS']

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  wards: '/api/wards',
}

const MSG = {
  saved: 'Ward saved successfully.',
  updated: 'Ward updated successfully.',
  locked: 'Ward locked.',
  unlocked: 'Ward unlocked.',
  noBoth: 'Department and ward name are required.',
  noDept: 'Department is required.',
  noName: 'Ward name is required.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
}

export { PAGE, COUNTERS, FORM_TEXT, LABELS, EMPTY_FORM, MAX, TABLE_TEXT, CONFIRM_TEXT, COLUMNS, API, MSG, ICONS }
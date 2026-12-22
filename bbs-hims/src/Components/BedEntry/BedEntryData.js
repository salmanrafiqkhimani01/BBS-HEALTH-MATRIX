const PAGE = {
  eyebrow: 'WARDS · WARD BED ENTRY',
  title: "Bed's Record",
}

const COUNTERS = [
  { key: 'total', label: 'BEDS' },
  { key: 'vacant', label: 'VACANT' },
]

const FORM_TEXT = {
  title: 'Bed Registration',
  subWardPlaceholder: '--- Select Sub-Ward ---',
  search: 'Search...',
  noMatch: 'No results found',
  currency: 'Rs',
  save: 'Save | Update',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

const LABELS = {
  subWard: 'Sub-Ward',
  name: 'Bed Name',
  floor: 'Floor',
  charges: 'Charges',
}

/* subWard = sub-ward code ('' = not chosen). The bed code is made by the database and is not shown. */
const EMPTY_FORM = { subWard: '', name: '', floor: '', charges: '' }

/* Longest text and biggest charges (same as the SETUP_HIMS_BEDS columns and the backend) */
const MAX = { name: 250, floor: 250, charges: 999999999 }

/* Bed status shown in the table (SETUP_HIMS_BEDS.STATUS: 'Available' / 'occupied', set by admission) */
const BED_STATUS = { available: 'Available', occupied: 'Occupied' }

const TABLE_TEXT = {
  title: 'Bed Registered',
  hint: 'BEDS',
  noSubWardHint: 'NO SUB-WARD SELECTED',
  select: 'Select',
  lock: 'Lock',
  unlock: 'Unlock',
  unlocked: 'Unlocked',
  locked: 'Locked',
  lockBlocked: 'A patient is admitted on this bed, so it cannot be locked.',
  selectSubWard: 'Please select Sub-Ward',
  empty: 'No beds registered under this sub-ward yet.',
}

const CONFIRM_TEXT = {
  title: 'Are you sure?',
  lockMessage: 'Do you want to Lock this Bed?',
  unlockMessage: 'Do you want to Unlock this Bed?',
  yesLock: 'Yes, Lock it!',
  yesUnlock: 'Yes, Unlock it!',
  cancel: 'Cancel',
}

/* Same columns as the old site (the bed code is not shown) */
const COLUMNS = ['SELECT', 'ACTION', 'BED NAME', 'SUB-WARD', 'FLOOR', 'BED STATUS', 'STATUS']

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  beds: '/api/beds',
}

const MSG = {
  saved: 'Bed saved successfully.',
  updated: 'Bed updated successfully.',
  locked: 'Bed locked.',
  unlocked: 'Bed unlocked.',
  required: 'required.',
  badCharges: 'Charges must be a whole number, 0 or more.',
  occupiedEdit: 'A patient is admitted on this bed. Only floor and charges can be changed.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  chevDown: 'M6 9l6 6 6-6',
  chevUp: 'M6 15l6-6 6 6',
}

export {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  EMPTY_FORM,
  MAX,
  BED_STATUS,
  TABLE_TEXT,
  CONFIRM_TEXT,
  COLUMNS,
  API,
  MSG,
  ICONS,
}
const PAGE = {
  eyebrow: 'REGION · AREA SETUP',
  title: 'Area Setup',
}

const COUNTERS = [
  { key: 'areas', label: 'AREAS' },
  { key: 'active', label: 'ACTIVE' },
]

const FORM_TEXT = {
  title: 'Area Form',
  namePlaceholder: 'Enter Area Name',
  search: 'Search...',
  noMatch: 'No results found',
  clearValue: 'Clear selection',
  save: 'Save',
  update: 'Update',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

/* The area code is made by the database and never shown */
const LABELS = {
  name: 'Area Name',
}

/* District options come from the database (this location) */
const COMBOS = [
  { key: 'district', label: 'District', placeholder: 'Select District', required: true, place: 'form' },
  { key: 'filter', label: 'District', placeholder: 'All Districts', place: 'filter' },
]

/* district = district CODE ('' = nothing chosen) */
const EMPTY_FORM = { district: '', name: '' }

/* Longest name (the SETUP_AREA.AREA_NAME column size) */
const MAX = { name: 100 }

const LIST_TEXT = {
  title: 'Registered Areas',
  hint: 'AREAS',
  searchLabel: 'Search',
  searchPlaceholder: 'Search Area / Status...',
  active: 'Active',
  inactive: 'Inactive',
  editHint: 'Select',
  deactivateHint: 'Deactivate',
  activateHint: 'Activate',
  empty: 'No areas found.',
}

const COLUMNS = ['SELECT', 'DISTRICT', 'AREA', 'STATUS', 'ACTION']

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  districtRequired: 'Please select a district.',
  nameRequired: 'Area name is required.',
  title: 'Are you sure?',
  saveMsg: 'Are you sure to save this area?',
  updateMsg: 'Are you sure to update this area?',
  deactivateMsg: 'Do you want to deactivate this Area?',
  activateMsg: 'Do you want to activate this Area?',
  nameLabel: 'AREA · DISTRICT',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  areas: '/api/areas',
  districts: '/api/areas/districts',
}

const MSG = {
  saved: 'Area saved successfully.',
  updated: 'Area updated successfully.',
  activated: 'Area activated successfully.',
  deactivated: 'Area deactivated successfully.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  chevDown: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13.5 6.5l4 4'],
  lock: ['M6 11h12v9H6z', 'M8 11V8a4 4 0 0 1 8 0v3'],
  unlock: ['M6 11h12v9H6z', 'M8 11V8a4 4 0 0 1 7.5-2'],
}

export {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  COMBOS,
  EMPTY_FORM,
  MAX,
  LIST_TEXT,
  COLUMNS,
  DIALOG_TEXT,
  API,
  MSG,
  ICONS,
}
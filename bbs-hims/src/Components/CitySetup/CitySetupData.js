const PAGE = {
  eyebrow: 'REGION · CITY SETUP',
  title: 'City Setup',
}

const COUNTERS = [
  { key: 'cities', label: 'CITIES' },
  { key: 'provinces', label: 'PROVINCES' },
]

const FORM_TEXT = {
  title: 'City Form',
  search: 'Search...',
  noMatch: 'No results found',
  clearValue: 'Clear selection',
  save: 'Save',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

/* The city code is made by the database and never shown */
const LABELS = {
  name: 'City Name',
}

/* Province options come from the database (SETUP_PROVINCE of this location) */
const COMBOS = [
  { key: 'province', label: 'Province', placeholder: 'Select', required: true, place: 'form' },
  { key: 'filter', label: 'Filter Province', placeholder: 'All Provinces', place: 'filter' },
]

/* province = province CODE ('' = nothing chosen) */
const EMPTY_FORM = { province: '', name: '' }

/* Longest name (the SETUP_CITY.CT_NAME column size) */
const MAX = { name: 200 }

const TABLE_TEXT = {
  title: 'Recent Records',
  hint: 'CITIES',
  select: 'Select',
  empty: 'No cities found.',
}

const COLUMNS = ['SELECT', 'PROVINCE', 'CITY NAME']

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  provinceRequired: 'Please select a province.',
  nameRequired: 'City name is required.',
  title: 'Are you sure?',
  saveMsg: 'Are you sure to save this city?',
  updateMsg: 'Are you sure to update this city?',
  nameLabel: 'CITY NAME · PROVINCE',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  cities: '/api/cities',
  provinces: '/api/cities/provinces',
}

const MSG = {
  saved: 'City saved successfully.',
  updated: 'City updated successfully.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  chevDown: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
}

export { PAGE, COUNTERS, FORM_TEXT, LABELS, COMBOS, EMPTY_FORM, MAX, TABLE_TEXT, COLUMNS, DIALOG_TEXT, API, MSG, ICONS }
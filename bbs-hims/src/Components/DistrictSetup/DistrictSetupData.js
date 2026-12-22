const PAGE = {
  eyebrow: 'REGION · DISTRICT SETUP',
  title: 'District Setup',
}

const COUNTERS = [
  { key: 'districts', label: 'DISTRICTS' },
  { key: 'cities', label: 'CITIES' },
]

const FORM_TEXT = {
  title: 'District Form',
  search: 'Search...',
  noMatch: 'No results found',
  clearValue: 'Clear selection',
  save: 'Save',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

/* The district code is made by the database and never shown */
const LABELS = {
  name: 'District Name',
}

/* Province and city options come from the database (this location) */
const COMBOS = [
  { key: 'province', label: 'Province', placeholder: 'Select', required: true, place: 'form' },
  { key: 'city', label: 'City', placeholder: 'Select', required: true, place: 'form' },
  { key: 'filterProvince', label: 'Filter Province', placeholder: 'All Provinces', place: 'filter' },
  { key: 'filterCity', label: 'Filter City', placeholder: 'All Cities', place: 'filter' },
]

/* province / city = CODES ('' = nothing chosen) */
const EMPTY_FORM = { province: '', city: '', name: '' }

const EMPTY_FILTERS = { province: '', city: '' }

/* Longest name (the SETUP_DISTRICT.DIST_NAME column size) */
const MAX = { name: 200 }

const TABLE_TEXT = {
  title: 'Recent Records',
  hint: 'DISTRICTS',
  select: 'Select',
  empty: 'No districts found.',
}

const COLUMNS = ['SELECT', 'PROVINCE', 'CITY', 'DISTRICT NAME']

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  provinceRequired: 'Please select a province.',
  cityRequired: 'Please select a city.',
  nameRequired: 'District name is required.',
  title: 'Are you sure?',
  saveMsg: 'Are you sure to save this district?',
  updateMsg: 'Are you sure to update this district?',
  nameLabel: 'DISTRICT NAME · CITY',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  districts: '/api/districts',
  provinces: '/api/districts/provinces',
  cities: '/api/districts/cities',
}

const MSG = {
  saved: 'District saved successfully.',
  updated: 'District updated successfully.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  chevDown: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
}

export {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  COMBOS,
  EMPTY_FORM,
  EMPTY_FILTERS,
  MAX,
  TABLE_TEXT,
  COLUMNS,
  DIALOG_TEXT,
  API,
  MSG,
  ICONS,
}
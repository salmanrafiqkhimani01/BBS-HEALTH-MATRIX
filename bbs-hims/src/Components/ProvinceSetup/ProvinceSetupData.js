const PAGE = {
  eyebrow: 'REGION · PROVINCE SETUP',
  title: 'Province Setup',
}

const COUNTERS = [{ key: 'provinces', label: 'PROVINCES' }]

const FORM_TEXT = {
  title: 'Province Form',
  save: 'Save | Update',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

/* The province code is made by the database and never shown */
const LABELS = {
  name: 'Province Name',
}

const EMPTY_FORM = { name: '' }

/* Longest name (the SETUP_PROVINCE.PRV_NAME column size) */
const MAX = { name: 150 }

const TABLE_TEXT = {
  title: 'Recent Records',
  hint: 'PROVINCES',
  select: 'Select',
  empty: 'No provinces added yet.',
}

const COLUMNS = ['SELECT', 'PROVINCE NAME']

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  nameRequired: 'Province name is required.',
  title: 'Are you sure?',
  saveMsg: 'Are you sure to save this province?',
  updateMsg: 'Are you sure to update this province?',
  nameLabel: 'PROVINCE NAME',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  provinces: '/api/provinces',
}

const MSG = {
  saved: 'Province saved successfully.',
  updated: 'Province updated successfully.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
}

export { PAGE, COUNTERS, FORM_TEXT, LABELS, EMPTY_FORM, MAX, TABLE_TEXT, COLUMNS, DIALOG_TEXT, API, MSG, ICONS }
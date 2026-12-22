const PAGE = {
  eyebrow: 'MANAGEMENT · O.P.D DEPARTMENT MANAGEMENT',
  title: "O.P.D Department's Record",
}

const COUNTERS = [
  { key: 'total', label: 'DEPARTMENTS' },
  { key: 'inactive', label: 'INACTIVE' },
]

const FORM_TEXT = {
  title: "Department's Setup",
  save: 'Save | Update',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

/* The department code is made by the database and never shown */
const LABELS = {
  name: 'Department Name',
  category: 'Category',
}

/* Hospital is selected by default, so the category is never empty */
const EMPTY_FORM = { name: '', category: 'H' }

/* Category buttons: value is saved in HIMS_OPD_DEPART.D_CATE */
const CATEGORIES = [
  { value: 'H', label: 'Hospital', icon: 'bed' },
  { value: 'T', label: 'Token', icon: 'token' },
]

const TABLE_TEXT = {
  title: 'OPD Department Name',
  hint: 'DEPARTMENTS',
  select: 'Select',
  activate: 'Active',
  deactivate: 'Inactive',
  active: 'Active',
  inactive: 'Inactive',
  empty: 'No departments added yet.',
}

const CONFIRM_TEXT = {
  title: 'Are you sure?',
  saveMsg: 'Are you sure to save this department?',
  updateMsg: 'Are you sure to update this department?',
  activateMsg: 'Are you sure to activate this department?',
  deactivateMsg: 'Are you sure to deactivate this department?',
  nameLabel: 'DEPARTMENT NAME',
  yes: 'Yes',
  no: 'No',
}

/* Same order as the old site; the code column is removed (the code is never shown) */
const COLUMNS = ['SELECT', 'ACTIVE / INACTIVE', 'DEPARTMENT NAME', 'CATEGORY', 'STATUS', 'CREATE AT']

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  departments: '/api/opd-departments',
}

const MSG = {
  saved: 'Department saved successfully.',
  updated: 'Department updated successfully.',
  activated: 'Department activated successfully.',
  deactivated: 'Department deactivated successfully.',
  required: 'is required.',
  noCategory: 'Please select Hospital or Token.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  bed: 'M3 5v14M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-8v6M6.5 12a1.5 1.5 0 1 0 0-.01',
  token: 'M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 7v10',
}

export { PAGE, COUNTERS, FORM_TEXT, LABELS, EMPTY_FORM, CATEGORIES, TABLE_TEXT, CONFIRM_TEXT, COLUMNS, API, MSG, ICONS }
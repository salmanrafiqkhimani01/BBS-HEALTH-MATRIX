const PAGE = {
  eyebrow: 'SERVICES · SERVICE CHARGES',
  title: 'Services Charges Record',
}

const COUNTERS = [
  { key: 'heads', label: 'HEADS' },
  { key: 'panels', label: 'PANELS' },
]

const FORM_TEXT = {
  title: 'Charges Information',
  search: 'Search...',
  noMatch: 'No results found',
  clearValue: 'Clear selection',
  save: 'Save All Rates',
  saving: 'Saving...',
  clear: 'Clear',
  saved: 'Rates saved.',
}

const SELECTS = [
  { key: 'head', label: 'Service Head', placeholder: '-- Select Head --' },
  { key: 'panel', label: 'Panel Name', placeholder: '--- Select Panel ---' },
]

const TABLE_TEXT = {
  title: 'Services List',
  rows: 'Rows:',
  selectHead: 'Please select a Service Head to load data',
  selectPanel: 'Please select a Panel Name to load rates',
  loading: 'Loading rates...',
  empty: 'No services registered under this head yet.',
}

const COLUMNS = [
  { key: 'name', label: 'SERVICE NAME' },
  { key: 'charges', label: 'CHARGES' },
  { key: 'dr', label: 'DR CHARGES' },
  { key: 'proc', label: 'PROC CHARGES' },
]

const RATE_FIELDS = ['charges', 'dr', 'proc']

/* A rate is empty (= 0) or 0 or more with at most 1 decimal (SETUP_HIMS_SRATE keeps 1 decimal) */
const RATE_RULE = /^(\d+(\.\d)?)?$/

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  setup: '/api/service-charges',
  rates: '/api/service-charges/rates',
}

const MSG = {
  badRate: 'Rates must be 0 or more, with at most 1 decimal.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  chevDown: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
}

export { PAGE, COUNTERS, FORM_TEXT, SELECTS, TABLE_TEXT, COLUMNS, RATE_FIELDS, RATE_RULE, API, MSG, ICONS }
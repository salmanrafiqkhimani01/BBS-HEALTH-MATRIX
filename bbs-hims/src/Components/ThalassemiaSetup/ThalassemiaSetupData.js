/* Thalassemia Setup (Wards > Thalassemia Management > Thalassemia Setup) */
const PAGE = {
  eyebrow: 'WARDS · THALASSEMIA MANAGEMENT',
  title: 'Thalassemia Setup',
  subtitle: 'Central setup values used across registration, family, visit and transfusion forms.',
}

/* Header counters: setup values added (by date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const FORM = {
  title: 'Setup Entry',
  editTitle: 'Edit Setup Entry',
  type: 'Setup Type',
  code: 'Code',
  name: 'Name',
  order: 'Order',
  status: 'Status',
  save: 'Save Setup',
  update: 'Update Setup',
  clear: 'Clear',
  required: 'Please enter Code and Name.',
  duplicate: 'This code already exists for the selected setup type.',
  saved: 'Setup saved successfully',
  updated: 'Setup updated successfully',
}

const LIST = {
  title: 'Setup List',
  refresh: 'Refresh',
  refreshed: 'List refreshed',
  columns: ['Type', 'Code', 'Name', 'Order', 'Status', 'Action'],
  empty: 'No setup values added yet.',
  edit: 'Edit',
  remove: 'Delete',
  confirm: 'Delete "{name}"?',
  deleted: 'Setup deleted',
}

const SETUP_TYPES = ['Thalassemia Type', 'Family Relation', 'Thalassemia Status', 'Carrier Status', 'Visit Type', 'Visit Priority', 'Chelation Therapy', 'Reaction Type']

const STATUSES = ['Active', 'Inactive']

/* Setup values are kept in the browser */
const STORE = 'hims_thalassemia_setup'

/* Sample setup values (date = yyyy-mm-dd when added) */
const SETUPS = [
  { id: 's1', type: 'Thalassemia Type', code: 'TM', name: 'Thalassemia Major', order: 1, status: 'Active', date: '2026-10-01' },
  { id: 's2', type: 'Thalassemia Type', code: 'TI', name: 'Thalassemia Intermedia', order: 2, status: 'Active', date: '2026-10-01' },
  { id: 's3', type: 'Family Relation', code: 'FTH', name: 'Father', order: 1, status: 'Active', date: '2026-10-01' },
  { id: 's4', type: 'Family Relation', code: 'MTH', name: 'Mother', order: 2, status: 'Active', date: '2026-10-01' },
  { id: 's5', type: 'Visit Type', code: 'TRF', name: 'Transfusion', order: 1, status: 'Active', date: '2026-10-01' },
  { id: 's6', type: 'Visit Type', code: 'FUP', name: 'Follow-up', order: 2, status: 'Active', date: '2026-10-01' },
  { id: 's7', type: 'Visit Priority', code: 'EMR', name: 'Emergency', order: 1, status: 'Active', date: '2026-10-01' },
  { id: 's8', type: 'Visit Priority', code: 'NRM', name: 'Normal', order: 2, status: 'Active', date: '2026-10-01' },
]

const ICONS = {
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  x: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
}

export { PAGE, COUNTERS, ECG, FORM, LIST, SETUP_TYPES, STATUSES, STORE, SETUPS, ICONS }
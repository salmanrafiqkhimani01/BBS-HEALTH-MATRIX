/* Rider Setup (L.M.S > LIMS Setup > Rider Setup) */
const PAGE = {
  eyebrow: 'L.M.S · LIMS SETUP',
  title: 'Rider Setup',
  subtitle: 'Create and manage delivery riders',
}

/* Header counters: riders added (by created date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* ---------- Dark form panel (left) ---------- */
const FORM = {
  title: 'Rider Information',
  editTag: 'Editing {id}',
  id: 'Rider ID',
  idHint: 'Auto',
  /* Shown in the empty Rider ID box: the ID the next rider will get */
  idNext: '{hint} · {id}',
  name: 'Rider Name',
  nameHint: 'Enter Rider Name',
  cnic: 'CNIC',
  cnicHint: 'xxxxx-xxxxxxx-x',
  empCode: 'Employee Code',
  empCodeHint: 'Enter Employee Code',
  phone: 'Telephone No',
  phoneHint: '03xx-xxxxxxx',
  save: 'Save Rider',
  update: 'Update Rider',
  cancel: 'Cancel',
}

/* Small count tiles under the form */
const STATS = [
  { key: 'total', label: 'Total Riders', tone: 'green' },
  { key: 'month', label: 'Added This Month', tone: 'amber' },
]

/* ---------- Rider list (right) ---------- */
const LIST = {
  title: 'Rider List',
  count: '{n} Riders',
  search: 'Search rider, CNIC, employee code, phone...',
  searchBtn: 'Search riders',
  /* Labels shown inside each rider row (same as the old table columns) */
  labels: {
    id: 'Rider ID',
    name: 'Rider Name',
    cnic: 'CNIC',
    empCode: 'Employee Code',
    phone: 'Phone',
    action: 'Action',
  },
  emptyTitle: 'No Rider Found',
  emptyText: 'Saved riders will appear here',
  edit: 'Edit',
  delete: 'Delete',
}

/* Colour of the initials circle, picked from the rider number */
const AVATAR_TONES = ['coral', 'violet', 'green', 'amber', 'pink']

const CONFIRM = {
  title: 'Delete Rider?',
  text: '{name} ({id}) will be removed from the rider list.',
  yes: 'Yes, Delete',
  no: 'No',
}

const MSG = {
  nameRequired: 'Please enter the rider name.',
  cnicInvalid: 'Please enter a valid 13 digit CNIC (xxxxx-xxxxxxx-x).',
  empRequired: 'Please enter the employee code.',
  phoneInvalid: 'Please enter a valid 11 digit phone number (03xx-xxxxxxx).',
  empTaken: 'Employee code {code} is already assigned to {name}.',
  cnicTaken: 'CNIC {cnic} is already registered for {name}.',
  saved: 'Rider {id} saved',
  updated: 'Rider {id} updated',
  deleted: 'Rider {id} deleted',
  loaded: 'Rider {id} loaded for editing',
}

/* Riders are kept in the browser */
const STORE = 'hims_lms_riders'

/* Rider ID: RID-0001 */
const ID_PREFIX = 'RID-'

/* Saved riders: empty, the same as the old site */
const RIDERS = []

const ICONS = {
  userPlus: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M19 8v6', 'M16 11h6'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  bike: ['M5.5 13a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z', 'M18.5 13a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z', 'M5.5 16.5l4-7h5l4 7', 'M14 6h3l1.5 3.5', 'M9.5 9.5L8 6H6'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, FORM, STATS, LIST, AVATAR_TONES, CONFIRM, MSG, STORE, ID_PREFIX, RIDERS, ICONS }
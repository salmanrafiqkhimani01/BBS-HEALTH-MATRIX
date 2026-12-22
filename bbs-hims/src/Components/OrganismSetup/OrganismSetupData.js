/* Organism Setup (L.M.S > Microbiology > Organism Setup) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · LIMS · MICROBIOLOGY SETUP',
  title: 'Organism Setup',
  subtitle: 'Maintain organisms used in Culture & Sensitivity reporting.',
  tag: 'MASTER DATA',
}

/* Header counters: organisms added (by created date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* ---------- Organism master form ---------- */
const FORM = {
  title: 'Organism Master',
  sub: 'Create or update microbiology organism master.',
  newEntry: 'NEW ENTRY',
  editMode: 'EDIT MODE',
  save: 'Save Organism',
  update: 'Update Organism',
  clear: 'Clear',
  note: 'Organisms maintained here are used in Culture & Sensitivity result entry and antibiotic susceptibility mapping.',
}

/* Form fields (type: auto = read only code, select = Status, wide = full row) */
const FIELDS = [
  { key: 'code', label: 'Organism Code', icon: 'barcode', type: 'auto', hint: 'Auto Generated', help: 'System generated code.' },
  { key: 'name', label: 'Organism Name', icon: 'bacteria', hint: 'e.g. Escherichia coli', help: 'Clinical organism / isolate name.', required: true },
  { key: 'group', label: 'Organism Group', icon: 'layers', hint: 'Gram Positive / Gram Negative / Yeast', help: 'Used for classification and reporting.' },
  { key: 'order', label: 'Display Order', icon: 'sort', type: 'number', hint: '0', help: 'Lower numbers appear first.' },
  { key: 'status', label: 'Status', icon: 'toggle', type: 'select', wide: true, help: 'Inactive organisms will remain in history but will not be offered for new result entry.' },
]

const STATUSES = ['Active', 'Inactive']

/* ---------- Directory ---------- */
const DIRECTORY = {
  title: 'Organism Directory',
  sub: 'Existing organism master records.',
  records: '{n} RECORDS',
  note: 'Use browser search or Edit to maintain an existing organism.',
  columns: ['Code', 'Name', 'Group', 'Status', ''],
  edit: 'Edit',
  order: 'Order',
  empty: 'No organism found.',
}

/* Colour and tile text for each organism group (any other group = stone + first letter) */
const GROUP_TONES = {
  'Gram Negative': { tone: 'red', tile: 'G−' },
  'Gram Positive': { tone: 'violet', tile: 'G+' },
  Yeast: { tone: 'amber', tile: 'Y' },
  Fungus: { tone: 'green', tile: 'F' },
}

const ALERT = { ok: 'OK' }

const MSG = {
  name: { title: 'Required', text: 'Organism Name is required.' },
  duplicate: { title: 'Duplicate', text: '{name} already exists.' },
  saved: '{code} saved',
  updated: '{code} updated',
  loaded: '{code} loaded for edit',
}

/* Organisms are kept in the browser */
const STORE = 'hims_lims_organisms'

/* Starting data (same as the old site) */
const SEED = [
  { code: 'ORG-0001', name: 'Escherichia coli', group: 'Gram Negative', order: '10', status: 'Active', createdAt: '2026-08-10' },
  { code: 'ORG-0002', name: 'Staphylococcus aureus', group: 'Gram Positive', order: '20', status: 'Active', createdAt: '2026-08-10' },
  { code: 'ORG-0003', name: 'Pseudomonas aeruginosa', group: 'Gram Negative', order: '30', status: 'Active', createdAt: '2026-09-02' },
  { code: 'ORG-0004', name: 'Candida spp.', group: 'Yeast', order: '40', status: 'Active', createdAt: '2026-11-03' },
]

const ICONS = {
  database: ['M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3z', 'M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6', 'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  barcode: ['M4 5v14', 'M7 5v14', 'M11 5v14', 'M14 5v14', 'M17 5v14', 'M20 5v14'],
  bacteria: ['M8 8a4 4 0 1 0 8 8 4 4 0 0 0-8-8z', 'M12 2v3', 'M12 19v3', 'M2 12h3', 'M19 12h3', 'M5 5l2 2', 'M17 17l2 2', 'M5 19l2-2', 'M17 7l2-2'],
  layers: ['M12 3l9 5-9 5-9-5z', 'M3 13l9 5 9-5'],
  sort: ['M8 4v16', 'M4 8l4-4 4 4', 'M16 20V4', 'M12 16l4 4 4-4'],
  toggle: ['M7 7h10a5 5 0 0 1 0 10H7A5 5 0 0 1 7 7z', 'M16 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  undo: ['M9 14l-5-5 5-5', 'M4 9h11a5 5 0 0 1 0 10h-3'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, FORM, FIELDS, STATUSES, DIRECTORY, GROUP_TONES, ALERT, MSG, STORE, SEED, ICONS }
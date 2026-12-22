/* Antibiotic Setup (L.M.S > Microbiology > Antibiotic Setup) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · LIMS · MICROBIOLOGY SETUP',
  title: 'Antibiotic Setup',
  subtitle: 'Maintain antibiotics used in Culture & Sensitivity susceptibility reporting.',
  tag: 'C&S MASTER',
}

/* Header counters: antibiotics added (by created date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* ---------- Antibiotic master form ---------- */
const FORM = {
  title: 'Antibiotic Master',
  sub: 'Clinical antimicrobial reference setup.',
  badge: 'Rx',
  newEntry: 'NEW ENTRY',
  editMode: 'EDIT MODE',
  save: 'Save Antibiotic',
  update: 'Update Antibiotic',
  clear: 'Clear',
  note: 'Antibiotics maintained here are used in Culture & Sensitivity S / I / R result entry.',
}

/* Form fields (type: auto = read only code, select = Status) */
const FIELDS = [
  { key: 'code', label: 'Antibiotic Code', icon: 'barcode', type: 'auto', hint: 'Auto Generated', help: 'System generated code.' },
  { key: 'name', label: 'Antibiotic Name', icon: 'pill', hint: 'e.g. Ciprofloxacin', help: 'Full antimicrobial name.', required: true },
  { key: 'short', label: 'Short Name', icon: 'tag', hint: 'e.g. CIP', help: 'Compact report abbreviation.' },
  { key: 'drugClass', label: 'Drug Class', icon: 'layers', hint: 'e.g. Fluoroquinolone', help: 'Therapeutic / antimicrobial class.' },
  { key: 'potency', label: 'Disc Potency', icon: 'disc', hint: 'e.g. 30 µg', help: 'Disc diffusion potency where applicable.' },
  { key: 'micUnit', label: 'MIC Unit', icon: 'ruler', hint: 'µg/mL', help: 'Unit used for MIC reporting.' },
  { key: 'order', label: 'Display Order', icon: 'sort', type: 'number', hint: '0', help: 'Lower numbers appear first.' },
  { key: 'status', label: 'Status', icon: 'toggle', type: 'select', help: 'Controls availability in susceptibility entry.' },
]

const STATUSES = ['Active', 'Inactive']

/* ---------- Directory ---------- */
const DIRECTORY = {
  title: 'Antibiotic Directory',
  sub: 'Existing antimicrobial master records.',
  records: '{n} RECORDS',
  note: 'Used by microbiology susceptibility / antibiogram entry.',
  columns: ['Code', 'Name', 'Short', 'Class', 'Potency', 'MIC Unit', 'Status', ''],
  edit: 'Edit',
  potency: 'Potency',
  mic: 'MIC',
  empty: 'No antibiotic found.',
}

/* Colour of the drug class chip on each card (any other class = stone) */
const CLASS_TONES = {
  Aminoglycoside: 'coral',
  Fluoroquinolone: 'violet',
  Cephalosporin: 'amber',
  Nitrofuran: 'green',
  Carbapenem: 'red',
  'Penicillin/Beta-lactamase inhibitor': 'stone',
}

const ALERT = { ok: 'OK' }

const MSG = {
  name: { title: 'Required', text: 'Antibiotic Name is required.' },
  duplicate: { title: 'Duplicate', text: '{name} already exists.' },
  saved: '{code} saved',
  updated: '{code} updated',
  loaded: '{code} loaded for edit',
}

/* Antibiotics are kept in the browser */
const STORE = 'hims_lims_antibiotics'

/* Starting data (same as the old site) */
const SEED = [
  { code: 'AB-0001', name: 'Amikacin', short: 'AK', drugClass: 'Aminoglycoside', potency: '30 µg', micUnit: 'µg/mL', order: '10', status: 'Active', createdAt: '2026-08-10' },
  { code: 'AB-0002', name: 'Ciprofloxacin', short: 'CIP', drugClass: 'Fluoroquinolone', potency: '5 µg', micUnit: 'µg/mL', order: '20', status: 'Active', createdAt: '2026-08-10' },
  { code: 'AB-0003', name: 'Ceftriaxone', short: 'CRO', drugClass: 'Cephalosporin', potency: '30 µg', micUnit: 'µg/mL', order: '30', status: 'Active', createdAt: '2026-08-10' },
  { code: 'AB-0004', name: 'Gentamicin', short: 'GEN', drugClass: 'Aminoglycoside', potency: '10 µg', micUnit: 'µg/mL', order: '40', status: 'Active', createdAt: '2026-09-02' },
  { code: 'AB-0005', name: 'Nitrofurantoin', short: 'NIT', drugClass: 'Nitrofuran', potency: '300 µg', micUnit: 'µg/mL', order: '50', status: 'Active', createdAt: '2026-09-02' },
  { code: 'AB-0006', name: 'Meropenem', short: 'MEM', drugClass: 'Carbapenem', potency: '10 µg', micUnit: 'µg/mL', order: '60', status: 'Active', createdAt: '2026-11-03' },
  { code: 'AB-0007', name: 'Piperacillin/Tazobactam', short: 'TZP', drugClass: 'Penicillin/Beta-lactamase inhibitor', potency: '100/10 µg', micUnit: 'µg/mL', order: '70', status: 'Active', createdAt: '2026-11-03' },
]

const ICONS = {
  box: ['M5 7h14v13H5z', 'M8 3h8v4H8z', 'M10 12h4'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  barcode: ['M4 5v14', 'M7 5v14', 'M11 5v14', 'M14 5v14', 'M17 5v14', 'M20 5v14'],
  pill: ['M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7z', 'M7 7l7 7'],
  tag: ['M3 12V4h8l9 9-8 8z', 'M7.5 7.5h.01'],
  layers: ['M12 3l9 5-9 5-9-5z', 'M3 13l9 5 9-5'],
  disc: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  ruler: ['M3 17L17 3l4 4L7 21z', 'M7 13l2 2', 'M10 10l2 2', 'M13 7l2 2'],
  sort: ['M8 4v16', 'M4 8l4-4 4 4', 'M16 20V4', 'M12 16l4 4 4-4'],
  toggle: ['M7 7h10a5 5 0 0 1 0 10H7A5 5 0 0 1 7 7z', 'M16 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  undo: ['M9 14l-5-5 5-5', 'M4 9h11a5 5 0 0 1 0 10h-3'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, FORM, FIELDS, STATUSES, DIRECTORY, CLASS_TONES, ALERT, MSG, STORE, SEED, ICONS }
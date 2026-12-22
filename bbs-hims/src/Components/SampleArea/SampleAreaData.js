/* Sample Receiving Area (L.M.S > Sample Tracking > Sample Area) */
const PAGE = {
  eyebrow: 'LAB · ACCESSIONING · SAMPLE RECEIVING',
  title: 'Sample Receiving Area',
  subtitle: 'Scan the specimen barcode (SID), check the sample quality, give a rack number and confirm receiving.',
  expected: 'Expected / Stat',
    expected: 'Expected / Stat',
  expectedLabel: 'Expected',
  statLabel: 'Stat',
  badge: 'Accessioning Online',
}

/* Header counters: specimens received (by receiving date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const PATIENT = {
  empty: '--- ---',
  emptyMr: 'MR-000000',
  relative: 'Relative Name:',
  fields: [
    { key: 'ageGender', label: 'Age / Gender' },
    { key: 'phone', label: 'Contact No' },
    { key: 'doc', label: 'Requesting Doc', tone: 'link' },
    { key: 'status', label: 'Status', tone: 'amber' },
  ],
  docEmpty: 'OPD / LAB DIRECT',
  doc: 'OPD / LAB',
  awaiting: 'Awaiting Samples',
  pending: 'Tube Awaiting Receiving',
  received: 'Samples Received',
}

const SCANNER = {
  title: 'Sample Accessioning Terminal',
  hint: 'SCAN SID...',
  ready: 'Ready for Specimen Barcode',
  search: 'Advanced',
  refresh: 'Refresh',
}

const TABLE = {
  columns: ['MR No', 'OPD No', 'Lab No', 'Sample ID', 'Patient Name', 'Gender / Age', 'Tube / Sample / Tests', 'Quality Check', 'Rack #', 'Action'],
  tube: 'Tube #{n}',
  noPatient: 'No Specimen Loaded',
  noPatientText: 'Scan the sample barcode (SID) or use the Advanced search.',
  allReceived: 'All specimens of this lab number are already received.',
  barcode: 'Barcode',
  remove: 'Remove from list',
  rackHint: 'Rack',
  confirm: 'Confirm Receiving (F10)',
  reset: 'Reset Form',
  print: 'Print Tube Barcodes',
  ready: 'Specimens Ready:',
}

/* Quality check options. The first one is the normal "received" result,
   all the others mark the specimen as rejected */
const QUALITY = ['Acceptable', 'Hemolyzed', 'Clotted', 'Lipemic', 'Insufficient Volume', 'Wrong Container', 'Unlabelled']


/* Rack map on the right side (slot names: A-01 ... A-20) */
const RACK = {
  title: 'Rack A',
  prefix: 'A',
  size: 20,
  filled: '{n} / {size} Filled',
  selected: 'Selected:',
  none: 'No specimen selected',
  hint: 'Click an empty slot to set the Rack # of the selected specimen. Dashed = next free slot.',
}

/* Tube cap colour, found by a word in the tube name (first match wins) */
const TUBE_COLORS = [
  { words: ['LAVENDER', 'EDTA'], color: '#A78BFA' },
  { words: ['GOLD', 'SST'], color: '#EAB308' },
  { words: ['RED', 'PLAIN'], color: '#DC2626' },
  { words: ['BLUE', 'CITRATE'], color: '#60A5FA' },
  { words: ['GREY', 'GRAY', 'FLUORIDE'], color: '#9CA3AF' },
]
const TUBE_DEFAULT = '#CBD5E1'

/* Advanced search popup */
const SEARCH = {
  title: 'Search Pending Patient / Lab Accession',
  from: 'From Date',
  to: 'To Date',
  query: 'Search (Patient / M.R. No / Lab No / Sample ID)',
  queryHint: 'Search patient, MR No, Lab No or Sample ID...',
  refresh: 'Refresh list',
  columns: ['Action', 'M.R. No', 'OPD No', 'Lab No', 'Patient Name', 'Relative Name', 'Tubes', 'Gender / Age', 'Collection'],
  select: 'Select',
  pending: '{n} Pending',
  total: '{n} Total',
  stat: 'STAT {n}',
  empty: 'No pending patient accession found',
  close: 'Close',
}

/* Barcode label popup */
const BARCODE = {
  title: 'Tube Barcode Labels',
  sub: '{n} label(s) ready to print',
  print: 'Print',
  close: 'Close',
  stat: 'STAT',
}

const ALERT = {
  error: 'Error',
  warning: 'Warning',
  ok: 'OK',
}

const MSG = {
  noPatient: 'Please select a valid patient!',
  noTube: 'Please select at least one specimen to receive.',
  noPrint: 'There is no tube to print.',
  notFound: 'No pending specimen found for {code}.',
  loaded: '{name} loaded',
  received: '{n} specimen(s) received · {r} rejected',
  removed: 'Sample {sid} removed from the list',
  refreshed: 'Terminal refreshed',
    noRow: 'Click a specimen row first, then pick a rack slot.',
}

/* Received specimens are kept in the browser */
const STORE = 'hims_lims_sample_receiving'

/* Collected samples waiting for receiving (one row = one Lab No).
   Sample ID = Lab No without dashes + tube number (26-08-101-0010 → 2608101001001) */
const ACCESSIONS = [
  {
    lab: '26-08-101-0010', mr: '2026/000021', opd: 'O-26-08-1559', name: 'Mr. ZARAK', relative: 'BALOCH', gender: 'Male', age: '25', phone: '', collected: '2026-08-10T17:13',
    tubes: [
      { tube: 'RED TUBE', sample: 'xyz', tests: 'Lipid Profile', stat: true },
      { tube: 'sdsds', sample: 'abc', tests: 'INS', stat: false },
    ],
  },
  {
    lab: '26-08-101-0011', mr: '2026/000021', opd: 'O-26-08-1559', name: 'Mr. ZARAK', relative: 'BALOCH', gender: 'Male', age: '25', phone: '', collected: '2026-08-10T17:14',
    tubes: [{ tube: 'LAVENDER (EDTA)', sample: 'Whole Blood', tests: 'CBC Profile', stat: false }],
  },
  {
    lab: '26-08-101-0012', mr: '2026/000019', opd: 'O-26-08-1557', name: 'Mr. test', relative: '.', gender: 'Male', age: '22', phone: '', collected: '2026-08-10T17:28',
    tubes: [
      { tube: 'GOLD (SST)', sample: 'Serum', tests: 'CRP (C-Reactive Protein)', stat: true },
      { tube: 'LAVENDER (EDTA)', sample: 'Whole Blood', tests: 'CBC Profile', stat: false },
    ],
  },
  {
    lab: '26-08-101-0018', mr: '2026/000018', opd: 'O-26-08-1556', name: 'Mr. NASIR', relative: 'NISAR', gender: 'Male', age: '26', phone: '', collected: '2026-08-11T19:23',
    tubes: [
      { tube: 'GOLD (SST)', sample: 'Serum', tests: 'Creatinine', stat: false },
      { tube: 'GOLD (SST)', sample: 'Serum', tests: 'Calcium Serum', stat: false },
    ],
  },
  {
    lab: '26-08-101-0035', mr: '2026/000005', opd: 'O-26-08-2996', name: 'Mr. WARD CHECK', relative: 'CHECK 1', gender: 'Male', age: '22', phone: '', collected: '2026-08-18T15:30',
    tubes: [
      { tube: 'GOLD (SST)', sample: 'Serum', tests: 'Amylase Serum', stat: false },
      { tube: 'PLAIN (RED)', sample: 'Serum', tests: 'ANA PROFILE', stat: false },
    ],
  },
  {
    lab: '26-08-101-0042', mr: '2026/000010', opd: 'O-26-08-5410', name: 'Mr. ABC', relative: 'XYZ', gender: 'Male', age: '20', phone: '', collected: '2026-08-31T16:52',
    tubes: [
      { tube: 'GOLD (SST)', sample: 'Serum', tests: 'CEA', stat: false },
      { tube: 'GOLD (SST)', sample: 'Serum', tests: 'Alpha Fetoprotein', stat: false },
    ],
  },
  {
    lab: '26-09-101-0004', mr: '2026/000040', opd: 'O-26-09-2451', name: 'Mr. awadh', relative: 'AIMPG', gender: 'Male', age: '', phone: '', collected: '2026-09-15T11:20',
    tubes: [{ tube: 'UNSPECIFIED TUBE', sample: 'Blood', tests: 'Blood Urea Nitrogen (BUN)', stat: false }],
  },
]

const ICONS = {
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3', 'M7.5 15h9'],
  tube: ['M14 3l7 7', 'M17.5 6.5L8 16a2.8 2.8 0 0 1-4-4l9.5-9.5', 'M7 13h5'],
  tubes: ['M6 3h4', 'M7 3v14a1.5 1.5 0 0 0 3 0V3', 'M14 3h4', 'M15 3v14a1.5 1.5 0 0 0 3 0V3', 'M7 10h3', 'M15 10h3'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  barcode: ['M4 5v14', 'M7 5v14', 'M11 5v14', 'M14 5v14', 'M17 5v14', 'M20 5v14'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  checks: ['M2 12l5 5L17 7', 'M10 15l2 2L22 7'],
  printer: ['M6 9V3h12v6', 'M6 18H4v-7h16v7h-2', 'M6 14h12v7H6z'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, PATIENT, SCANNER, TABLE, QUALITY, RACK, TUBE_COLORS, TUBE_DEFAULT, SEARCH, BARCODE, ALERT, MSG, STORE, ACCESSIONS, ICONS }
/* Phlebotomy Station (L.M.S > Sample Tracking > Phlebotomy Station) */
const PAGE = {
  eyebrow: 'L.M.S · SAMPLE TRACKING',
  title: 'Phlebotomy Station',
  subtitle: 'Scan the patient MR number / Lab ID, check the tubes to draw and confirm sample collection.',
  badge: 'Station Online',
}

/* Header counters: samples collected (by collection date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Stat cards (tone = colour) */
const STATS = [
  { key: 'samples', label: "Today's Samples", icon: 'tubes', tone: 'teal' },
  { key: 'pending', label: 'Pending Load', icon: 'clock', tone: 'amber' },
  { key: 'success', label: 'Successful', icon: 'check', tone: 'green' },
  { key: 'rejected', label: 'Rejected', icon: 'ban', tone: 'red' },
]

const PATIENT = {
  empty: '--- ---',
  emptyMr: 'MR-000000',
  relative: 'Relative Name:',
  fields: [
    { key: 'ageGender', label: 'Age / Gender' },
    { key: 'phone', label: 'Contact No' },
    { key: 'doc', label: 'Requesting Doc', link: true },
    { key: 'cnic', label: 'Identity (CNIC)' },
  ],
  docDefault: 'OPD / SELF-PAY',
  lab: 'Lab No',
  opd: 'OPD No',
}

const SCANNER = {
  title: 'Phlebotomy Scanner Terminal',
  hint: 'WAITING FOR SCAN...',
  ready: 'Ready for MR-Number / Lab ID',
  search: 'Advanced Search',
  refresh: 'Refresh',
}

const TABLE = {
  title: 'Tubes to draw',
  sorted: 'Sorted by order of draw',
  columns: ['Test Information', 'Priority', 'Order of Draw', 'Tube Type', 'Sample Type', 'Vol', 'Tubes', 'Instruction', 'Draw Site'],
  noPatient: 'No Active Patient',
  noPatientText: 'Please scan the patient barcode or use the search tool.',
  noTests: 'No tests found for this patient!',
  allCollected: 'All samples of this patient are already collected.',
  confirm: 'Confirm Collection (F10)',
  reset: 'Reset',
  tests: 'Tests:',
  tubes: 'Required Tubes:',
}

const DRAW_SITES = ['Left Arm', 'Right Arm', 'Left Hand', 'Right Hand', 'Finger Prick', 'Heel Prick', 'Central Line']


/* Cap colour shown next to each tube type */
const TUBE_COLORS = {
  'EDTA (Lavender)': '#A78BFA',
  'SST (Gold)': '#EAB308',
  'Plain (Red)': '#DC2626',
  'Sterile Container': '#94A3B8',
}

/* Advanced search popup */
const SEARCH = {
  title: 'Search Patient Pending Record',
  from: 'From Date',
  to: 'To Date',
  query: 'Search (Name/MR/Phone)',
  queryHint: 'Type to search...',
  refresh: 'Refresh list',
  columns: ['Action', 'M.R.No', 'OPD No', 'Lab No', 'Patient Name', 'Relative Name', 'Gender', 'Phone', 'Age'],
  select: 'Select',
  notGenerated: 'Not Generated',
  empty: 'No records found',
  close: 'Close',
}

const ALERT = {
  error: 'Error',
  warning: 'Warning',
  ok: 'OK',
}

const MSG = {
  noPatient: 'Please select a valid patient!',
  noTest: 'Please select at least one test to collect.',
  notFound: 'No pending record found for {code}.',
  loaded: '{name} loaded',
  collected: 'Samples collected · Lab No {lab}',
  refreshed: 'Station refreshed',
}

/* Collections are kept in the browser */
const STORE = 'hims_lims_phlebotomy'

/* Lab No format: L-26-11-0001 */
const LAB_PREFIX = 'L'

/* Pending OPD visits. "daysAgo" = visit date (0 = today) */
const VISITS = [
  {
    opd: 'O-26-10-0002', daysAgo: 3, mr: '2026/000118', name: 'Mr. FGFDSGFDSGFDS', relative: 'S/O FDGFDSGFD', gender: 'Male', age: '67',
    phone: '03000000000', cnic: '76587-5876587-5', doc: 'OPD / SELF-PAY', tests: [],
  },
  {
    opd: 'O-26-10-0004', daysAgo: 2, mr: '2026/000113', name: 'Mr. ABCD', relative: 'S/O EFGH', gender: 'Male', age: '22',
    phone: '00000000000', cnic: '00000-0000000-0', doc: 'OPD / SELF-PAY', tests: ['806', '4509'],
  },
  {
    opd: 'O-26-10-0005', daysAgo: 2, mr: '2026/000118', name: 'Mr. FGFDSGFDSGFDS', relative: 'S/O FDGFDSGFD', gender: 'Male', age: '67',
    phone: '03000000000', cnic: '76587-5876587-5', doc: 'OPD / SELF-PAY', tests: ['4513', '809'],
  },
  {
    opd: 'O-26-10-0006', daysAgo: 1, mr: '2026/000116', name: 'Mr. ABDUL', relative: 'S/O TALHA', gender: 'Male', age: '25',
    phone: '03212315648', cnic: '42101-2315648-1', doc: 'OPD / SELF-PAY', tests: ['4534', '4523', '4517'],
  },
  {
    opd: 'O-26-10-0007', daysAgo: 1, mr: '2026/000112', name: 'Mr. 434343434', relative: 'S/O 3535353', gender: 'Male', age: '22',
    phone: '2424242424', cnic: '24242-4242424-2', doc: 'OPD / SELF-PAY', tests: ['4500'],
  },
  {
    opd: 'O-26-10-0008', daysAgo: 0, mr: '2026/000119', name: 'Mr. WASIM', relative: 'S/O AKRAM', gender: 'Male', age: '35',
    phone: '03215645645', cnic: '42201-5645645-3', doc: 'OPD / SELF-PAY', tests: ['806', '4514', '4538'],
  },
]

/* Lab tests with their sample / tube requirements */
const TESTS = {
  806: { name: 'CBC Profile', dept: 'GENERAL HEMATOLOGY', priority: 'Routine', order: 3, tube: 'EDTA (Lavender)', sample: 'Whole Blood', vol: '3 ml', tubes: 1, instruction: 'Invert 8-10 times' },
  4509: { name: 'Creatinine', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', order: 2, tube: 'SST (Gold)', sample: 'Serum', vol: '3 ml', tubes: 1, instruction: 'Let clot 30 min' },
  4513: { name: 'Amylase Serum', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', order: 2, tube: 'SST (Gold)', sample: 'Serum', vol: '3 ml', tubes: 1, instruction: 'Let clot 30 min' },
  809: { name: 'Blood Urea Nitrogen (BUN)', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', order: 2, tube: 'SST (Gold)', sample: 'Serum', vol: '3 ml', tubes: 1, instruction: 'Let clot 30 min' },
  4534: { name: 'Alpha Fetoprotein', dept: 'SPECIAL CHEMISTRY I', priority: 'Routine', order: 2, tube: 'SST (Gold)', sample: 'Serum', vol: '5 ml', tubes: 1, instruction: 'Protect from heat' },
  4523: { name: 'CEA', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', order: 2, tube: 'SST (Gold)', sample: 'Serum', vol: '3 ml', tubes: 1, instruction: 'Let clot 30 min' },
  4517: { name: 'CRP (C-Reactive Protein)', dept: 'ROUTINE CHEMISTRY', priority: 'Urgent', order: 2, tube: 'SST (Gold)', sample: 'Serum', vol: '3 ml', tubes: 1, instruction: 'Send immediately' },
  4500: { name: 'Urine Culture & Sensitivity', dept: 'MICROBIOLOGY', priority: 'Routine', order: 1, tube: 'Sterile Container', sample: 'Urine (Midstream)', vol: '20 ml', tubes: 1, instruction: 'Clean catch, before antibiotics' },
  4514: { name: 'Calcium Serum', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', order: 2, tube: 'SST (Gold)', sample: 'Serum', vol: '3 ml', tubes: 1, instruction: 'Avoid tourniquet over 1 min' },
  4538: { name: 'ANA PROFILE', dept: 'SEROLOGY & IMMUNOLOGY ICT', priority: 'Routine', order: 2, tube: 'Plain (Red)', sample: 'Serum', vol: '5 ml', tubes: 1, instruction: 'Let clot 30 min' },
}

const ICONS = {
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3', 'M7.5 15h9'],
  tubes: ['M6 3h4', 'M7 3v14a1.5 1.5 0 0 0 3 0V3', 'M14 3h4', 'M15 3v14a1.5 1.5 0 0 0 3 0V3', 'M7 10h3', 'M15 10h3'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  check: ['M5 12l5 5L20 7'],
  ban: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M5.6 5.6l12.8 12.8'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  barcode: ['M4 5v14', 'M7 5v14', 'M11 5v14', 'M14 5v14', 'M17 5v14', 'M20 5v14'],
  qr: ['M4 4h6v6H4z', 'M14 4h6v6h-6z', 'M4 14h6v6H4z', 'M14 14h3v3h-3z', 'M20 14v6h-6', 'M17 20h.01'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  checks: ['M2 12l5 5L17 7', 'M10 15l2 2L22 7'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, STATS, PATIENT, SCANNER, TABLE, DRAW_SITES, TUBE_COLORS, SEARCH, ALERT, MSG, STORE, LAB_PREFIX, VISITS, TESTS, ICONS }
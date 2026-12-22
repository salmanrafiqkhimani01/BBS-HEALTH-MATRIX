/* Sample Send To Department (L.M.S > Sample Tracking > Sample Sending) */
const PAGE = {
  eyebrow: 'L.M.S · SAMPLE TRACKING',
  title: 'Sample Send To Department',
  subtitle: 'Internal Lab Routing & Quality Verification (Phlebotomy Approved)',
  batch: 'Current Batch',
}

/* Header counters: samples sent (by send date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const SCANNER = {
  hint: 'SCAN LAB / SAMPLE BARCODE HERE...',
  lookup: 'Lookup',
      search: 'Search',
  clear: 'Clear stream',
  help: 'Scan specimen barcode to add into live stream',
}

const STREAM = {
  title: 'Scanned Samples Stream',
  count: '{n} Samples Loaded',
  columns: ['Patient Details', 'MR No', 'OPD No', 'Lab ID', 'Test Name', 'Department', 'Priority'],
  empty: 'No samples scanned yet. Please scan barcode above.',
  stat: 'STAT',
  routine: 'ROUTINE',
      heads: ['Patient Details', 'MR No / OPD No', 'Lab ID', 'Test / Department', 'Priority'],
}

/* Right panel */
const DISPATCH = {
  title: 'Internal Dispatch',
  dept: 'Select Target Department',
  deptEmpty: 'Scan Sample First...',
  deptPick: 'Select Department...',
      ticket: 'Internal Dispatch · Current Batch',
  route: 'Send Route',
  routes: [
    { key: 'direct', label: 'Direct Department', sub: 'Same / Main Lab', icon: 'building', note: 'After send, sample will appear in Department Receiving.' },
    { key: 'rider', label: 'Rider Handover', sub: 'Remote / Small Lab', icon: 'bike', note: 'After send, Rider Handover form will open for rider assignment.' },
  ],
  bag: 'Transit Bag / Carrier ID',
  integrity: 'Sample Integrity Check',
  volume: 'Sample Volume Sufficient',
  leakage: 'No Leakage Detected',
  temp: 'Temp (°C)',
  mode: 'Mode',
  modes: ['Manual Handover', 'Pneumatic Tube', 'Conveyor Belt'],
  readyTitle: 'Logistics Ready',
  readyText: "Status will update to 'In-Transit'.",
  send: 'Confirm Internal Send',
}

/* Default values of the dispatch form */
const DEFAULTS = { dept: '', route: 'direct', bag: '', volume: true, leakage: false, temp: '22.0', mode: 'Manual Handover' }

/* Lookup popup */
const LOOKUP = {
  title: 'Pending Samples Lookup',
  from: 'From Date',
  to: 'To Date',
  query: 'Search Pending Sample',
  queryHint: 'Lab No / MR No / OPD No',
  search: 'Search',
  close: 'Close',
  columns: ['Action', 'Lab No', 'MR No', 'OPD No', 'Patient', 'Tests', 'Department', 'Priority'],
  add: 'Add',
  added: 'Added',
  empty: 'No pending sample found for sending.',
}

const ALERT = { ok: 'OK' }

/* Popup messages (title + text) */
const MSG = {
  deptRequired: { title: 'Department Required', text: 'Please select Target Department before sending samples.' },
  noSamples: { title: 'No Samples', text: 'Please scan or select at least one sample of the selected department.' },
  integrity: { title: 'Integrity Check', text: 'Please confirm Sample Volume Sufficient and No Leakage Detected before sending.' },
  notFound: { title: 'Not Found', text: 'No pending sample found for {code}.' },
  already: 'Sample already in the stream',
  added: '{n} sample(s) added to the stream',
  cleared: 'Stream cleared',
  sent: '{n} sample(s) sent to {dept} · {batch}',
}

/* Sent samples are kept in the browser */
const STORE = 'hims_lims_sample_sending'

/* Route of the Rider Handover page (opened after a rider send) */
const RIDER_PAGE = '/lms/rider-handover'

/* Received specimens waiting to be sent (one row = one Lab No).
   Sample ID = Lab No without dashes + tube number (26-08-101-0010 → 2608101001001) */
const ACCESSIONS = [
  {
    lab: '26-08-101-0010', mr: '2026/000021', opd: 'O-26-08-1559', name: 'Mr. ZARAK', gender: 'Male', age: '25', received: '2026-08-10',
    tubes: [
      { test: 'Lipid Profile', dept: 'ROUTINE CHEMISTRY', stat: true },
      { test: 'INS', dept: 'SPECIAL CHEMISTRY I', stat: false },
    ],
  },
  {
    lab: '26-08-101-0012', mr: '2026/000019', opd: 'O-26-08-1557', name: 'Mr. test', gender: 'Male', age: '22', received: '2026-08-10',
    tubes: [
      { test: 'CRP (C-Reactive Protein)', dept: 'ROUTINE CHEMISTRY', stat: true },
      { test: 'CBC Profile', dept: 'GENERAL HEMATOLOGY', stat: false },
    ],
  },
  {
    lab: '26-08-101-0018', mr: '2026/000018', opd: 'O-26-08-1556', name: 'Mr. NASIR', gender: 'Male', age: '26', received: '2026-08-11',
    tubes: [
      { test: 'Creatinine', dept: 'ROUTINE CHEMISTRY', stat: false },
      { test: 'Calcium Serum', dept: 'ROUTINE CHEMISTRY', stat: false },
    ],
  },
  {
    lab: '26-08-101-0035', mr: '2026/000005', opd: 'O-26-08-2996', name: 'Mr. WARD CHECK', gender: 'Male', age: '22', received: '2026-08-18',
    tubes: [
      { test: 'Amylase Serum', dept: 'ROUTINE CHEMISTRY', stat: false },
      { test: 'ANA PROFILE', dept: 'SEROLOGY & IMMUNOLOGY ICT', stat: false },
    ],
  },
  {
    lab: '26-08-101-0042', mr: '2026/000010', opd: 'O-26-08-5410', name: 'Mr. ABC', gender: 'Male', age: '20', received: '2026-08-31',
    tubes: [
      { test: 'CEA', dept: 'ROUTINE CHEMISTRY', stat: false },
      { test: 'Alpha Fetoprotein', dept: 'SPECIAL CHEMISTRY I', stat: false },
    ],
  },
  {
    lab: '26-09-101-0004', mr: '2026/000040', opd: 'O-26-09-2451', name: 'Mr. awadh', gender: 'Male', age: '', received: '2026-09-15',
    tubes: [{ test: 'Blood Urea Nitrogen (BUN)', dept: 'ROUTINE CHEMISTRY', stat: false }],
  },
]

const ICONS = {
  tubes: ['M6 3h4', 'M7 3v14a1.5 1.5 0 0 0 3 0V3', 'M14 3h4', 'M15 3v14a1.5 1.5 0 0 0 3 0V3', 'M7 10h3', 'M15 10h3'],
  barcode: ['M4 5v14', 'M7 5v14', 'M11 5v14', 'M14 5v14', 'M17 5v14', 'M20 5v14'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13', 'M10 11v6', 'M14 11v6'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  building: ['M5 21V4h10v17', 'M15 9h4v12', 'M8 8h4', 'M8 12h4', 'M8 16h4', 'M3 21h18'],
  bike: ['M5.5 18a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M18.5 18a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M5.5 14.5L9 8h5l4.5 6.5', 'M12 14.5L9 8', 'M14 5h3'],
  box: ['M3 8l9-5 9 5v8l-9 5-9-5z', 'M3 8l9 5 9-5', 'M12 13v8'],
  arrow: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12h8', 'M13 9l3 3-3 3'],
  send: ['M22 2L11 13', 'M22 2l-7 20-4-9-9-4z'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, SCANNER, STREAM, DISPATCH, DEFAULTS, LOOKUP, ALERT, MSG, STORE, RIDER_PAGE, ACCESSIONS, ICONS }
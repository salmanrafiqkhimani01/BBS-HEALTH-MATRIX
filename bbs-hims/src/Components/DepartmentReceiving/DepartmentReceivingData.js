/* Department Receiving (L.M.S > Sample Tracking > Department Receiving) */
const PAGE = {
  eyebrow: 'L.M.S · SAMPLE TRACKING',
  title: 'Department Receiving',
  subtitle: 'Receive samples from internal sample sending before rider handover.',
  badge: 'Dept Receive',
}

/* Header counters: samples received (by receive date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Stat cards (tone = colour) */
const STATS = [
  { key: 'pending', label: 'Pending Receive', icon: 'hourglass', tone: 'amber' },
  { key: 'received', label: 'Received Today', icon: 'checkCircle', tone: 'green' },
  { key: 'rejected', label: 'Rejected Today', icon: 'alert', tone: 'red' },
  { key: 'selected', label: 'Selected Samples', icon: 'tubes', tone: 'teal' },
]

const FILTER = {
  from: 'From Date',
  to: 'To Date',
  dept: 'Department',
  allDepts: 'All Departments',
  search: 'Search',
  searchHint: 'Lab No / MR No / OPD No / Patient Name',
  searchBtn: 'Search',
  lookup: 'Lookup',
}

/* Department list (same as the old site) */
const DEPARTMENTS = [
  'ABGS ARTERIAL BLOOD GASES', 'BLOOD BANK', 'BODY FLUID', 'CLINICAL PATHOLOGY', 'CLINICAL PATHOLOGY 1', 'CLINICAL PATHOLOGY 2',
  'COAGULATOIN', 'CUT OFF VALUE', 'FLUID CHEMISTRY', 'GENERAL HEMATOLOGY', 'HISTOPATHOLOGY', 'MICROBIOLOGY', 'MOLECULAR PATHOLOGY',
  'RADIOLOGY', 'ROUTINE CHEMISTRY', 'SEROLOGY & IMMUNOLOGY ICT', 'SEROLOGY & IMMUNOLOGY II', 'SERVICES', 'SPECIAL CHEMISTRY I',
]

const GRID = {
  title: 'Pending Department Receiving',
  sub: 'Samples sent from Sample Sending and waiting for department receiving',
  clear: 'Clear',
  columns: ['Lab No', 'OPD No', 'MR No', 'Patient', 'Test Name', 'Department', 'Sent Time', 'Status'],
  empty: 'Please enter Lab No / MR No / OPD No, then click Search.',
  noResult: 'No pending sample found for this search.',
  foot: 'Select samples and receive or reject them from right side panel.',
  sent: 'SENT',
  hold: 'HOLD',
}

const VERIFY = {
  title: 'Receiving Verification',
  sub: 'Department receiver confirmation',
  dept: 'Receiving Department',
  deptEmpty: 'Select test(s) from grid',
  deptMany: 'Multiple Departments ({n})',
  by: 'Received By',
  byHint: 'Auto current user / staff name',
  date: 'Receive Date',
  time: 'Receive Time',
  status: 'Receive Status',
  statuses: ['Received', 'Rejected', 'Hold'],
  integrity: 'Sample Integrity Check',
  checks: [
    { key: 'seal', label: 'Seal / Bag Intact' },
    { key: 'volume', label: 'Volume Sufficient' },
    { key: 'leakage', label: 'No Leakage / Hemolysis' },
  ],
  temp: 'Temperature °C',
  reason: 'Rejection Reason',
  reasonPick: 'Select if rejected',
  reasons: ['Insufficient Sample', 'Leaked Sample', 'Wrong Tube', 'Hemolyzed Sample', 'Clotted Sample', 'Barcode Mismatch'],
  remarks: 'Remarks',
  remarksHint: 'Receiving remarks...',
  receive: 'Receive Selected',
  reject: 'Reject Selected',
  clear: 'Clear Form',
}

/* Logged-in user, used when "Received By" is left empty */
const CURRENT_USER = 'HIMS'

/* Default values of the verification form (date and time are filled with "now") */
const DEFAULTS = { by: '', status: 'Received', seal: true, volume: true, leakage: true, temp: '22.0', reason: '', remarks: '' }

/* Pending sample lookup popup */
const LOOKUP = {
  title: 'Pending Sample Lookup',
  sub: 'Select a pending Lab No to load it in Department Receiving',
  find: 'Find Pending Sample',
  hint: 'Lab No / MR No / OPD No / Patient Name',
  search: 'Search',
  refresh: 'Refresh',
  note: 'Department and date filters from the main screen are retained.',
  count: '{n} Lab(s)',
  columns: ['Lab No', 'Patient', 'MR No', 'OPD No', 'Department', 'Tests', 'Sent', 'Action'],
  select: 'Select',
  empty: 'No pending department samples found.',
  foot: 'Select loads the Lab No into the existing Department Receiving grid.',
  close: 'Close',
}

const ALERT = { ok: 'OK' }

/* Popup messages (title + text) */
const MSG = {
  searchRequired: { title: 'Search Required', text: 'Please enter Lab No / MR No / OPD No first.' },
  noSample: { title: 'No Sample Selected', text: 'Please select at least one sample.' },
  integrity: { title: 'Integrity Check', text: 'Please confirm Seal / Bag Intact, Volume Sufficient and No Leakage / Hemolysis, or reject the sample.' },
  noReason: { title: 'Rejection Reason Required', text: 'Please select the rejection reason before rejecting samples.' },
  found: '{n} pending sample(s) found',
  loaded: 'Lab No {lab} loaded · {n} test(s)',
  cleared: 'Grid cleared',
  received: '{n} sample(s) received',
  held: '{n} sample(s) put on hold',
  rejected: '{n} sample(s) rejected',
  refreshed: 'List refreshed',
}

/* Received / rejected samples are kept in the browser */
const STORE = 'hims_lims_dept_receiving'

/* Samples sent on the Sample Sending page (read only here) */
const SENDING_STORE = 'hims_lims_sample_sending'

/* Samples already sent to the departments. "sentAgo" = days ago, "sentAt" = time.
   Sample ID = Lab No without dashes + tube number (same as Sample Sending) */
const ACCESSIONS = [
  {
    lab: '26-08-101-0010', mr: '2026/000021', opd: 'O-26-08-1559', name: 'Mr. ZARAK', gender: 'Male', age: '25', sentAgo: 0, sentAt: '10:15',
    tests: [
      { test: 'Lipid Profile', dept: 'ROUTINE CHEMISTRY' },
      { test: 'INS', dept: 'SPECIAL CHEMISTRY I' },
    ],
  },
  {
    lab: '26-08-101-0012', mr: '2026/000019', opd: 'O-26-08-1557', name: 'Mr. test', gender: 'Male', age: '22', sentAgo: 0, sentAt: '11:02',
    tests: [
      { test: 'CRP (C-Reactive Protein)', dept: 'ROUTINE CHEMISTRY' },
      { test: 'CBC Profile', dept: 'GENERAL HEMATOLOGY' },
    ],
  },
  {
    lab: '26-08-101-0018', mr: '2026/000018', opd: 'O-26-08-1556', name: 'Mr. NASIR', gender: 'Male', age: '26', sentAgo: 1, sentAt: '16:40',
    tests: [
      { test: 'Creatinine', dept: 'ROUTINE CHEMISTRY' },
      { test: 'Calcium Serum', dept: 'ROUTINE CHEMISTRY' },
    ],
  },
  {
    lab: '26-08-101-0035', mr: '2026/000005', opd: 'O-26-08-2996', name: 'Mr. WARD CHECK', gender: 'Male', age: '22', sentAgo: 1, sentAt: '12:20',
    tests: [
      { test: 'Amylase Serum', dept: 'ROUTINE CHEMISTRY' },
      { test: 'ANA PROFILE', dept: 'SEROLOGY & IMMUNOLOGY ICT' },
    ],
  },
  {
    lab: '26-08-101-0042', mr: '2026/000010', opd: 'O-26-08-5410', name: 'Mr. ABC', gender: 'Male', age: '20', sentAgo: 2, sentAt: '09:45',
    tests: [
      { test: 'CEA', dept: 'ROUTINE CHEMISTRY' },
      { test: 'Alpha Fetoprotein', dept: 'SPECIAL CHEMISTRY I' },
    ],
  },
  {
    lab: '26-09-101-0004', mr: '2026/000040', opd: 'O-26-09-2451', name: 'Mr. awadh', gender: 'Male', age: '', sentAgo: 0, sentAt: '12:30',
    tests: [{ test: 'Blood Urea Nitrogen (BUN)', dept: 'ROUTINE CHEMISTRY' }],
  },
]

const ICONS = {
  building: ['M5 21V4h10v17', 'M15 9h4v12', 'M8 8h4', 'M8 12h4', 'M8 16h4', 'M3 21h18'],
  calendar: ['M4 5h16v15H4z', 'M4 10h16', 'M9 3v4', 'M15 3v4'],
  hourglass: ['M7 3h10', 'M7 21h10', 'M8 3v4l4 5-4 5v4', 'M16 3v4l-4 5 4 5v4'],
  tubes: ['M6 3h4', 'M7 3v14a1.5 1.5 0 0 0 3 0V3', 'M14 3h4', 'M15 3v14a1.5 1.5 0 0 0 3 0V3', 'M7 10h3', 'M15 10h3'],
  list: ['M10 6h10', 'M10 12h10', 'M10 18h10', 'M4 6l1.5 1.5L8 5', 'M4 12l1.5 1.5L8 11', 'M4 18l1.5 1.5L8 17'],
  clipboard: ['M8 4h8v3H8z', 'M6 5H5v16h14V5h-1', 'M9 14l2 2 4-4'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  table: ['M3 5h18v14H3z', 'M3 10h18', 'M3 15h18', 'M9 5v14'],
  undo: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-8L4 10'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  barcode: ['M4 5v14', 'M7 5v14', 'M11 5v14', 'M14 5v14', 'M17 5v14', 'M20 5v14'],
  inbox: ['M3 13h5l1.5 3h5L16 13h5', 'M5 5h14l2 8v6H3v-6z'],
  ban: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M5.6 5.6l12.8 12.8'],
  eraser: ['M4 15l8-8 6 6-6 6H8z', 'M10 21h10'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, STATS, FILTER, DEPARTMENTS, GRID, VERIFY, CURRENT_USER, DEFAULTS, LOOKUP, ALERT, MSG, STORE, SENDING_STORE, ACCESSIONS, ICONS }
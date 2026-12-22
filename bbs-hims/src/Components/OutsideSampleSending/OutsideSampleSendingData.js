/* Outside Sample Sending (L.M.S > Sample Tracking > Outside Sample Sending) */
const PAGE = {
  eyebrow: 'L.M.S · SAMPLE TRACKING',
  title: 'Outside Sample Sending',
  subtitle: 'Send-out / reference laboratory specimen dispatch',
  badge: 'Send-Out Desk',
}

/* Header counters: samples sent outside (by send date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const SCANNER = {
  title: 'Scan / Find Pending Sample',
  hint: 'SCAN SAMPLE ID / LAB NO / MR NO / OPD NO...',
  search: 'Search',
  lookup: 'Lookup',
  note: 'Only tests configured as Outside / Referral, mapped to an active vendor, collected and Sample Area received are shown.',
}

const GRID = {
  title: 'Configured Referral Samples',
  selected: '{n} Selected',
  columns: ['Sample / Lab', 'Patient', 'Test', 'Specimen', 'Department', 'Priority'],
  empty: 'Scan or search a pending sample.',
  remove: 'Remove from list',
  stat: 'STAT',
  routine: 'ROUTINE',
}

const DISPATCH = {
  title: 'Outside Dispatch Details',
      tabs: ['1 · Vendor', '2 · Courier', '3 · Send'],
    next: 'Next',
    back: 'Back',
  vendor: 'Outside / Reference Vendor *',
  vendorPick: 'Select mapped vendor...',
  vendorHint: 'Select sample(s) first. Vendor list is controlled by Outside Referral Setup.',
  vendorNone: 'No single vendor is mapped to all selected tests. Select fewer samples.',
  vendorDefault: 'Default',
  refNo: 'External Ref No',
  tat: 'Expected TAT (Hours)',
  reason: 'Send Reason',
  method: 'Dispatch Method',
  methods: ['Courier', 'Rider', 'Hand Carry', 'Lab Pickup'],
  courier: 'Courier / Rider Name',
  tracking: 'Tracking / AWB No',
  bag: 'Transit Bag / Seal ID',
  integrity: 'Sample Integrity',
  checks: [
    { key: 'seal', label: 'Seal Intact' },
    { key: 'volume', label: 'Volume Sufficient' },
    { key: 'leakage', label: 'No Leakage' },
  ],
  temp: 'Temperature °C',
  tempHint: 'Normal range 20–25°C',
  tempWarn: 'Outside the normal range (20–25°C).',
  sentBy: 'Sent By',
  date: 'Send Date',
  time: 'Send Time',
  remarks: 'Remarks',
  send: 'Confirm Outside Send',
}

/* Normal transport range (°C) */
const TEMP_RANGE = { min: 20, max: 25 }

/* Logged-in user shown in "Sent By" */
const SENT_BY = 'HIMS'

/* Default values of the dispatch form (date and time are filled with "now") */
const DEFAULTS = {
  vendor: '', refNo: '', tat: '24', reason: 'Referral / unavailable test / confirmation', method: 'Courier', courier: '', tracking: '', bag: '',
  seal: true, volume: true, leakage: true, temp: '22.0', remarks: '',
}

/* Lookup popup */
const LOOKUP = {
  title: 'Pending Configured Referral Samples',
  hint: 'Lab No / Sample ID / MR No / OPD No / Patient / Test',
  columns: ['Action', 'Lab No', 'Sample ID', 'Patient', 'Test', 'Specimen', 'Department'],
  select: 'Select',
  added: 'Added',
  empty: 'No configured referral samples found.',
  close: 'Close',
}

const ALERT = { ok: 'OK' }

/* Popup messages (title + text) */
const MSG = {
  searchRequired: { title: 'Search Required', text: 'Scan Sample ID or enter Lab / MR / OPD No.' },
  notFound: { title: 'Not Found', text: 'No pending configured referral sample found for {code}.' },
  noSample: { title: 'No Sample Selected', text: 'Select at least one configured referral sample.' },
  noVendor: { title: 'Vendor Required', text: 'Please select the outside / reference vendor.' },
  integrity: { title: 'Integrity Check', text: 'Please confirm Seal Intact, Volume Sufficient and No Leakage before sending.' },
  added: '{n} sample(s) added',
  already: 'Sample already in the list',
  removed: 'Sample removed from the list',
  sent: '{n} sample(s) sent to {vendor} · {no}',
}

/* Sent samples are kept in the browser */
const STORE = 'hims_lims_outside_sending'

/* Vendors, outside tests and vendor mappings saved on the Outside Referral Setup page (read only here) */
const SETUP_STORE = 'hims_lims_referral_setup'

/* Dispatch No format: OS-051126-001 */
const DISPATCH_PREFIX = 'OS'

/* Used when Outside Referral Setup has no outside test saved yet */
const DEFAULT_SETUP = {
  vendors: [
    { code: 'AKU-REF', name: 'Aga Khan Reference Lab', tat: '48', active: true },
    { code: 'CHG-REF', name: 'Chughtai Reference Lab', tat: '24', active: true },
  ],
  tests: [
    { ser: '4528', outside: true, active: true, reason: 'Test not available in-house' },
    { ser: '4524', outside: true, active: true, reason: 'Referral / unavailable test / confirmation' },
    { ser: '4527', outside: true, active: true, reason: 'Referral / unavailable test / confirmation' },
    { ser: '4529', outside: true, active: true, reason: 'Referral / unavailable test / confirmation' },
    { ser: '4534', outside: true, active: true, reason: 'Analyzer under maintenance' },
    { ser: '4538', outside: true, active: true, reason: 'Confirmation by reference lab' },
  ],
  maps: [
    { ser: '4528', vendor: 'AKU-REF', tat: '72', isDefault: true, active: true },
    { ser: '4524', vendor: 'AKU-REF', tat: '48', isDefault: false, active: true },
    { ser: '4524', vendor: 'CHG-REF', tat: '24', isDefault: true, active: true },
    { ser: '4527', vendor: 'AKU-REF', tat: '48', isDefault: true, active: true },
    { ser: '4527', vendor: 'CHG-REF', tat: '24', isDefault: false, active: true },
    { ser: '4529', vendor: 'CHG-REF', tat: '24', isDefault: true, active: true },
    { ser: '4534', vendor: 'AKU-REF', tat: '48', isDefault: false, active: true },
    { ser: '4534', vendor: 'CHG-REF', tat: '24', isDefault: true, active: true },
    { ser: '4538', vendor: 'AKU-REF', tat: '72', isDefault: true, active: true },
  ],
}

/* Received specimens (one row = one Lab No). Only tests set as Outside / Referral are shown.
   Sample ID = Lab No without dashes + tube number (26-09-101-0011 → 2609101001101) */
const ACCESSIONS = [
  {
    lab: '26-08-101-0035', mr: '2026/000005', opd: 'O-26-08-2996', name: 'Mr. WARD CHECK', gender: 'Male', age: '22',
    tests: [
      { ser: '4513', test: 'Amylase Serum', specimen: 'Serum', dept: 'ROUTINE CHEMISTRY', stat: false },
      { ser: '4538', test: 'ANA PROFILE', specimen: 'Serum', dept: 'SEROLOGY & IMMUNOLOGY ICT', stat: false },
    ],
  },
  {
    lab: '26-09-101-0011', mr: '2026/000044', opd: 'O-26-09-2610', name: 'Mr. HAMZA ALI', gender: 'Male', age: '34',
    tests: [
      { ser: '4528', test: 'ANTI dsDNA (IgG) by ECLIA Method', specimen: 'Serum', dept: 'ROUTINE CHEMISTRY', stat: true },
      { ser: '4509', test: 'Creatinine', specimen: 'Serum', dept: 'ROUTINE CHEMISTRY', stat: false },
    ],
  },
  {
    lab: '26-09-101-0015', mr: '2026/000047', opd: 'O-26-09-2688', name: 'Mrs. SADIA BIBI', gender: 'Female', age: '41',
    tests: [
      { ser: '4524', test: 'CA-125', specimen: 'Serum', dept: 'ROUTINE CHEMISTRY', stat: false },
      { ser: '4527', test: 'CA 15-3', specimen: 'Serum', dept: 'ROUTINE CHEMISTRY', stat: false },
    ],
  },
  {
    lab: '26-10-101-0003', mr: '2026/000052', opd: 'O-26-10-0011', name: 'Mr. IMRAN', gender: 'Male', age: '58',
    tests: [
      { ser: '4529', test: 'CA19-9', specimen: 'Serum', dept: 'ROUTINE CHEMISTRY', stat: false },
      { ser: '4534', test: 'Alpha Fetoprotein', specimen: 'Serum', dept: 'SPECIAL CHEMISTRY I', stat: true },
    ],
  },
]

const ICONS = {
  ambulance: ['M3 7h11v10H3z', 'M14 10h4l3 3v4h-7', 'M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M8.5 9.5v4', 'M6.5 11.5h4'],
  barcode: ['M4 5v14', 'M7 5v14', 'M11 5v14', 'M14 5v14', 'M17 5v14', 'M20 5v14'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  table: ['M3 5h18v14H3z', 'M3 10h18', 'M3 15h18', 'M9 5v14'],
  tubes: ['M6 3h4', 'M7 3v14a1.5 1.5 0 0 0 3 0V3', 'M14 3h4', 'M15 3v14a1.5 1.5 0 0 0 3 0V3', 'M7 10h3', 'M15 10h3'],
  building: ['M5 21V4h10v17', 'M15 9h4v12', 'M8 8h4', 'M8 12h4', 'M8 16h4', 'M3 21h18'],
  send: ['M22 2L11 13', 'M22 2l-7 20-4-9-9-4z'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, SCANNER, GRID, DISPATCH, TEMP_RANGE, SENT_BY, DEFAULTS, LOOKUP, ALERT, MSG, STORE, SETUP_STORE, DISPATCH_PREFIX, DEFAULT_SETUP, ACCESSIONS, ICONS }
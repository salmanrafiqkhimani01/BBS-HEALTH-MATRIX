/* Medication & MAR Module (Wards > I.P.D Services > Medication E.M.R System) */
const PAGE = {
  eyebrow: 'WARDS · I.P.D SERVICES',
  title: 'Medication & MAR Module',
  sub: 'Electronic Medication Administration Record v2026',
  badge: 'Barcode System Active',
}

/* Header counters: MAR records saved (by save date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const TABS = [
  { key: 'orders', label: 'Medicine Orders', icon: 'file' },
  { key: 'schedule', label: 'Schedule Matrix', icon: 'calendar' },
  { key: 'nurse', label: 'Nurse Administration', icon: 'nurse' },
  { key: 'missed', label: 'Missed Doses', icon: 'alert' },
  { key: 'pharmacy', label: 'Pharmacy Verification', icon: 'checkCircle' },
]

/* ---------- Medicine Orders tab ---------- */
const ORDERS = {
  barcode: 'Scan Medication Barcode',
  scan: 'Simulate Scan',
  scanCode: 'MED-99021',
  name: 'Medication Name',
  namePh: 'e.g. Amoxicillin 500mg',
  route: 'Route',
  frequency: 'Frequency',
  frequencyPh: 'e.g. BID or Q8H',
  instructions: 'Special Instructions',
  instructionsPh: 'Take after meal, etc...',
}
const ROUTES = ['Oral (PO)', 'Intravenous (IV)', 'Subcutaneous (SC)', 'Intramuscular (IM)']

/* ---------- Schedule Matrix tab ---------- */
const SCHEDULE = {
  columns: ['Medication', 'Route', 'Frequency', 'Target Times', 'Last Given'],
  rows: [
    { medication: 'Metformin 850mg', route: 'PO', frequency: 'BID', times: '08:00, 20:00', lastGiven: 'Today 08:05 AM' },
    { medication: 'Ceftriaxone 1g', route: 'IV', frequency: 'Q12H', times: '06:00, 18:00', lastGiven: 'Yesterday 06:15 PM' },
  ],
}

/* ---------- Nurse Administration tab ---------- */
const NURSE = {
  card: 'Point-Of-Care Bedside Verification',
  barcodePh: 'Scan medicine barcode at bedside...',
  verify: 'Verify Dose',
  verifyCode: 'VERIFIED-BK-22',
  time: 'Actual Time Administered',
  status: 'Action Status',
  signature: 'Nurse Signature ID',
  signaturePh: 'Enter Staff ID',
}
const ACTION_STATUS = ['Given / Administered', 'Patient Refused', 'Withheld']

/* ---------- Missed Doses tab ---------- */
const MISSED = {
  columns: ['Alert Type', 'Medication', 'Scheduled Slot', 'Delay', 'Action'],
  dismiss: 'Dismiss Alert',
  track: 'Track Dose',
  empty: 'No missed or pending doses.',
  dismissed: 'Alert dismissed',
  tracking: 'Dose tracking started for',
  /* type: overdue (red) / pending (amber) */
  rows: [
    { id: 1, type: 'overdue', label: 'Overdue', medication: 'Enoxaparin 40mg SC', slot: '09:00 AM', delay: '+2 Hours' },
    { id: 2, type: 'pending', label: 'Pending', medication: 'Insulin Aspart 6 Units', slot: '13:00 PM', delay: '-15 Mins' },
  ],
}

/* ---------- Pharmacy Verification tab ---------- */
const PHARMACY = {
  review: 'Pending Clinical Review',
  decision: 'Verification Decision',
  notes: 'Pharmacist Clinical Notes',
  notesPh: 'Enter renal dosage adjustments or drug interaction notes...',
}
const PENDING_ORDERS = ['Order #88241 - Piperacillin IV', 'Order #88245 - Vancomycin 1.25g']
const DECISIONS = ['Verified & Released', 'Hold - Clarification Needed', 'Rejected - Dose High']

/* ---------- Bottom bar + messages ---------- */
const ACTIONS = {
  history: 'View Administration History',
  cancel: 'Cancel',
  save: 'Save MAR Record (F10)',
  scannedTitle: 'Barcode Scanned',
  scannedText: 'Barcode scanned successfully:',
  validationTitle: 'Validation',
  nameRequired: 'Please enter medication name first!',
  ok: 'OK',
  saved: 'MAR record saved successfully',
  cleared: 'Form cleared',
}

/* ---------- Administration History popup ---------- */
const HISTORY = {
  title: 'Administration History',
  columns: ['Date & Time', 'Medication', 'Route', 'Frequency', 'Action Status', 'Nurse ID', 'Pharmacy Decision'],
  empty: 'No MAR record saved yet.',
  footer: 'BBS HealthMatrix',
}

/* Saved MAR records are kept in the browser under this key */
const STORE = 'hims_mar_records'

const ICONS = {
  pills: ['M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7z', 'M7 10l7 7', 'M17 13a4 4 0 1 1 0 8 4 4 0 0 1 0-8z'],
  barcode: ['M4 5v14', 'M7 5v14', 'M10 5v14', 'M14 5v14', 'M17 5v14', 'M20 5v14'],
  file: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h6', 'M9 17h4'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  nurse: ['M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M6 21a6 6 0 0 1 12 0', 'M9 4h6l-1 2h-4z'],
  alert: ['M12 3l10 18H2z', 'M12 10v5', 'M12 18h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  qr: ['M4 4h6v6H4z', 'M14 4h6v6h-6z', 'M4 14h6v6H4z', 'M14 14h2v2h-2z', 'M18 18h2v2h-2z', 'M14 18h2'],
  fingerprint: ['M12 11v4', 'M8 12a4 4 0 0 1 8 0v3', 'M5 12a7 7 0 0 1 14 0'],
  history: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4', 'M12 8v5l3 2'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  check: ['M5 12l5 5L20 7'],
  warn: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16.5h.01'],
}

export { PAGE, COUNTERS, ECG, TABS, ORDERS, ROUTES, SCHEDULE, NURSE, ACTION_STATUS, MISSED, PHARMACY, PENDING_ORDERS, DECISIONS, ACTIONS, HISTORY, STORE, ICONS }
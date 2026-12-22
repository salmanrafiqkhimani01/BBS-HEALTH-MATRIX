/* Reception / Pre-Dialysis (Wards > Dialysis Daily Operations > Dialysis Reception) */
const PAGE = {
  eyebrow: 'WARDS · PRE-DIALYSIS',
  title: 'Reception / Pre-Dialysis',
  subtitle: 'Receive a scheduled patient, verify resources and staff, capture PRE vitals and start treatment.',
}

/* Header counters: patients received (pre-dialysis saved, by session date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const FILTERS = {
  date: 'Date',
  shift: 'Shift',
  search: 'Patient / Scheduled Session',
  placeholder: 'MR No / patient / registration...',
  lookup: 'Session Lookup',
  load: 'Load Queue',
  refresh: 'Refresh',
  refreshed: 'Reception board refreshed',
}

const SHIFTS = ['Morning', 'Evening', 'Night']

/* Small boxes under the filters */
const INFO = {
  eligible: 'Eligible Sessions',
  selected: 'Selected',
  none: 'None',
  noneFound: 'No eligible session found for {date} / {shift}.',
  found: '{n} eligible session(s) found for {date} / {shift}. Select a patient from the queue.',
}

const QUEUE = {
  title: 'Scheduled Queue',
  columns: [
    { key: 'time', label: 'Time' },
    { key: 'mr', label: 'MR No' },
    { key: 'patient', label: 'Patient' },
    { key: 'dialysis', label: 'Dialysis' },
    { key: 'bed', label: 'Bed' },
    { key: 'machine', label: 'Machine' },
    { key: 'doctor', label: 'Doctor' },
    { key: 'nurse', label: 'Nurse' },
  ],
  empty: 'No eligible sessions for selected Date / Shift.',
}

/* Right card: selected patient + pre assessment */
const ASSESS = {
  title: 'Selected Patient / Pre Assessment',
  notSelected: 'NOT SELECTED',
  emptyTitle: 'Select scheduled dialysis session',
  emptySub: 'Patient details will load from the live reception board.',
  boxes: [
    { key: 'area', label: 'Area' },
    { key: 'bed', label: 'Bed' },
    { key: 'machine', label: 'Machine' },
    { key: 'doctor', label: 'Doctor' },
    { key: 'nurse', label: 'Nurse' },
  ],
  received: 'Received Time',
  dialyzer: 'Dialyzer Size',
  dialyzerHint: 'HD only / optional',
  reuse: 'Reuse No',
  targetWeight: 'Target Weight Kg',
  ufTarget: 'UF Target',
  vitalsTitle: 'Pre-Dialysis Vitals',
  vitals: [
    { key: 'bpSys', label: 'BP Sys' },
    { key: 'bpDia', label: 'BP Dia' },
    { key: 'pulse', label: 'Pulse' },
    { key: 'temp', label: 'Temp °C' },
    { key: 'resp', label: 'Resp' },
    { key: 'spo2', label: 'SpO₂' },
    { key: 'weight', label: 'Weight' },
    { key: 'pain', label: 'Pain 0-10' },
  ],
  remarks: 'Reception / PRE Remarks',
  save: 'Save Pre-Dialysis',
  start: 'Start Dialysis',
  hint: 'Select a session. Start is validated by database readiness rules.',
  hintSelected: 'Save PRE vitals first. Start needs bed, machine, doctor and nurse assigned.',
}

/* Status labels (key = session status) */
const STATUS = {
  SCHEDULED: 'SCHEDULED',
  RECEIVED: 'RECEIVED',
  STARTED: 'STARTED',
}

const MSG = {
  selectFirst: 'Select scheduled dialysis session.',
  vitalsRequired: 'Please enter BP Sys, BP Dia, Pulse and Weight.',
  saved: 'Pre-dialysis saved for {name}',
  notReceived: 'Save Pre-Dialysis before starting dialysis.',
  notReady: 'Cannot start: {missing} not assigned.',
  started: 'Dialysis started for {name}',
  selected: '{name} selected',
}

/* Session lookup popup */
const LOOKUP = {
  title: 'Reception Patient / Session Lookup',
  subtitle: 'Eligible scheduled dialysis sessions for the selected Date and Shift.',
  search: 'Search',
  placeholder: 'MR No / Patient / Dialysis Reg No',
  dateShift: 'Date / Shift',
  count: '{n} Sessions',
  columns: ['Select', 'Time', 'MR No', 'Patient', 'Dialysis', 'Access', 'Bed', 'Machine', 'Doctor', 'Nurse', 'Status'],
  empty: 'No eligible session found for selected Date / Shift.',
  info: 'Only sessions eligible for Reception / PRE-Dialysis are shown.',
  close: 'Close',
}

/* Saved reception records are kept in the browser */
const STORE = 'hims_dialysis_reception'

/* Sample scheduled sessions.
   No "date" = scheduled for today, so the page always has a queue to try. */
const AREA = 'Dialysis Unit - Hall A'
const KK = 'KISHOR KUMAR (NEPHRO)'
const SESSIONS = [
  { id: 'ds1', shift: 'Morning', time: '08:00', mr: '2026/000004', patient: 'Mr. MEHTA', reg: 'DR-2026-000003', dialysis: 'Hemodialysis', access: 'AV Fistula - Left Arm', area: AREA, bed: 'L-02', machine: 'M-02', doctor: KK, nurse: 'UTMANZAI' },
  { id: 'ds2', shift: 'Morning', time: '09:30', mr: '2026/000002', patient: 'Mr. SATTAR', reg: 'DR-2026-000002', dialysis: 'Hemodialysis', access: 'AV Fistula - Left Arm', area: AREA, bed: 'L-03', machine: 'M-03', doctor: KK, nurse: '-' },
  { id: 'ds3', shift: 'Evening', time: '14:00', mr: '2026/000003', patient: 'Mr. SHAREEF', reg: 'DR-2026-000005', dialysis: 'Hemodialysis', access: 'AV Fistula - Left Arm', area: AREA, bed: 'L-02', machine: 'M-02', doctor: KK, nurse: 'UTMANZAI' },
  { id: 'ds4', shift: 'Evening', time: '16:00', mr: '2026/000001', patient: 'Mr. UXAIR KHAN', reg: 'DR-2026-000001', dialysis: 'Peritoneal Dialysis', access: 'AV Graft', area: AREA, bed: 'L-04', machine: '-', doctor: KK, nurse: 'UTMANZAI' },
  { id: 'ds5', shift: 'Night', time: '23:00', mr: '2026/000006', patient: 'Mr. ISMAIL', reg: 'DR-2026-000006', dialysis: 'Peritoneal Dialysis', access: 'PD Catheter - Tenckhoff', area: AREA, bed: 'L-01', machine: '23232', doctor: KK, nurse: 'UTMANZAI' },
]

const ICONS = {
  clipboard: ['M9 4h6v3H9z', 'M9 5H6v16h12V5h-3', 'M9 13l2 2 4-4'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  users: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M16 4a4 4 0 0 1 0 8', 'M18 14a6 6 0 0 1 4 7'],
  userCheck: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M16 11l2 2 4-4'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  heartPulse: ['M20.8 8.6a5 5 0 0 0-8.8-3.2 5 5 0 0 0-8.8 3.2c0 5.4 8.8 11 8.8 11s8.8-5.6 8.8-11z', 'M3.5 12h4l2-3 3 6 2-3h6'],
  stethoscope: ['M6 3v6a4 4 0 0 0 8 0V3', 'M10 13v3a5 5 0 0 0 10 0v-2', 'M20 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  play: ['M7 4l13 8-13 8z'],
  folder: ['M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, FILTERS, SHIFTS, INFO, QUEUE, ASSESS, STATUS, MSG, LOOKUP, STORE, SESSIONS, ICONS }
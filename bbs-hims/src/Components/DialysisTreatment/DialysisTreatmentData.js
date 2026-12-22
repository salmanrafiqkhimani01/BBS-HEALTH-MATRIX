/* On Dialysis Monitoring & Services (Wards > Dialysis Daily Operations > Dialysis Treatment) */
const PAGE = {
  eyebrow: 'WARDS · LIVE DIALYSIS TREATMENT',
  title: 'On Dialysis Monitoring & Services',
  subtitle: 'Live treatment monitoring, clinical notes, medicines, dialysis items and post-dialysis completion.',
}

/* Header counters: completed dialysis sessions (by session date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Toolbar: "path" buttons open the pages we already built */
const TOOLBAR = [
  { key: 'reception', label: 'Reception', icon: 'arrowLeft', path: '/wards/dialysis-reception' },
  { key: 'doctor', label: 'Doctor Review', icon: 'doctor', path: '/wards/dialysis-doctor-assignment' },
  { key: 'summary', label: 'Patient Summary', icon: 'folder', path: '/wards/dialysis-patient-summary' },
  { key: 'refresh', label: 'Refresh', icon: 'refresh' },
]

const FILTERS = {
  date: 'Date',
  shift: 'Shift',
  session: 'Patient / Active Session',
  pick: 'Select Session',
  load: 'Load',
}

const SHIFTS = ['Morning', 'Evening', 'Night']

/* Patient strip */
const BANNER = {
  emptyTitle: 'Select dialysis session',
  tags: [
    { key: 'area', label: 'Area' },
    { key: 'bed', label: 'Bed' },
    { key: 'machine', label: 'Machine' },
    { key: 'doctor', label: 'Doctor' },
    { key: 'nurse', label: 'Nurse' },
  ],
  status: { ACTIVE: 'IN TREATMENT', COMPLETED: 'COMPLETED' },
}

/* Treatment detail boxes (key = field in the session) */
const DETAILS = [
  { key: 'dialysis', label: 'Dialysis Type' },
  { key: 'access', label: 'Access' },
  { key: 'dryWeight', label: 'Dry Weight' },
  { key: 'targetWeight', label: 'Target Weight' },
  { key: 'ufTarget', label: 'UF Target' },
  { key: 'dialyzer', label: 'Dialyzer' },
  { key: 'start', label: 'Actual Start' },
  { key: 'elapsed', label: 'Elapsed' },
]

/* Vital & machine monitoring form */
const MONITOR = {
  title: 'Vital & Machine Monitoring',
  readings: '{n} Readings',
  stage: 'Stage *',
  stages: ['Pre-Dialysis', 'Intra-Dialysis', 'Post-Dialysis'],
  time: 'Reading Time *',
  /* tone = coloured top line of the field box */
  fields: [
    { key: 'bpSys', label: 'BP Sys', tone: 'blue' },
    { key: 'bpDia', label: 'BP Dia', tone: 'blue' },
    { key: 'pulse', label: 'Pulse', tone: 'red' },
    { key: 'temp', label: 'Temp °C', tone: 'amber' },
    { key: 'spo2', label: 'SpO₂ %', tone: 'teal' },
    { key: 'resp', label: 'Resp Rate', tone: 'purple' },
    { key: 'weight', label: 'Weight Kg', tone: 'green' },
    { key: 'pain', label: 'Pain 0-10', tone: 'pink' },
    { key: 'bloodFlow', label: 'Blood Flow Rate' },
    { key: 'venous', label: 'Venous Pressure' },
    { key: 'ufRate', label: 'UF Rate' },
    { key: 'ufTarget', label: 'UF Target' },
    { key: 'heparinBolus', label: 'Heparin Bolus' },
    { key: 'heparinInfusion', label: 'Heparin Infusion' },
  ],
  save: 'Save Monitoring Reading',
}

const TIMELINE = {
  title: 'Vitals Timeline',
  columns: ['Time', 'Stage', 'BP', 'Pulse', 'Temp', 'SpO₂', 'Weight', 'Blood Flow', 'Venous P.', 'UF Rate', 'Entered By'],
  empty: 'No monitoring readings recorded.',
}

const NOTES = {
  title: 'Nursing / Clinical Notes',
  placeholder: 'Enter dialysis clinical / nursing note...',
  save: 'Save Note',
  empty: 'No notes recorded.',
}

const MEDICINES = {
  title: 'Medicine Used',
  code: 'Code (optional)',
  name: 'Medicine name',
  qty: 'Qty',
  unit: 'Unit',
  add: 'Add Medicine',
  empty: 'No medicines used.',
}

const ITEMS = {
  title: 'Dialysis Items / Consumables',
  code: 'Item code (optional)',
  name: 'Item name',
  qty: 'Qty',
  unit: 'Unit',
  add: 'Add Item',
  empty: 'No dialysis items recorded.',
}

const COMPLETE = {
  title: 'Complete Session',
  hintEmpty: 'Select a dialysis session from the selected Date and Shift.',
  hintActive: 'Record POST-dialysis vitals before completing the session.',
  hintDone: 'Session completed on {at}.',
  placeholder: 'Completion remarks...',
  button: 'Complete Dialysis Session',
  confirm: 'Complete the dialysis session for {name}?',
}

const MSG = {
  selectFirst: 'Select dialysis session.',
  loaded: '{name} loaded',
  refreshed: 'Treatment board refreshed',
  vitalsRequired: 'Please enter BP Sys, BP Dia and Pulse.',
  readingSaved: 'Monitoring reading saved',
  noteRequired: 'Please enter the note.',
  noteSaved: 'Note saved',
  nameRequired: 'Please enter the name and quantity.',
  medicineAdded: 'Medicine added',
  itemAdded: 'Dialysis item added',
  removed: 'Removed',
  completed: 'Dialysis session completed for {name}',
  locked: 'This session is already completed.',
  remove: 'Remove',
}

/* Treatment records are kept in the browser */
const STORE = 'hims_dialysis_treatment'

/* Sample active sessions (started from Reception).
   No "date" = today, so the page always has a session to try. */
const KK = 'KISHOR KUMAR (NEPHRO)'
const AREA = 'Dialysis Unit - Hall A'
const SESSIONS = [
  {
    id: 'ts1', shift: 'Morning', time: '08:00', mr: '2026/000004', patient: 'Mr. MEHTA', gender: 'Male', age: '80 YEARS',
    area: AREA, bed: 'BED-08', machine: 'HD-01', doctor: KK, nurse: 'UZAIR KHAN',
    dialysis: 'Hemodialysis', access: 'AV Fistula - Left Arm', dryWeight: '58 Kg', targetWeight: '58 Kg', ufTarget: '2.0 L', dialyzer: 'F6', start: '08:10',
  },
  {
    id: 'ts2', shift: 'Evening', time: '14:00', mr: '2026/000003', patient: 'Mr. SHAREEF', gender: 'Male', age: '50 YEARS',
    area: AREA, bed: 'BED-10', machine: 'HD-02', doctor: KK, nurse: 'SANA FATIMA',
    dialysis: 'Hemodialysis', access: 'AV Fistula - Left Arm', dryWeight: '68 Kg', targetWeight: '68 Kg', ufTarget: '2.5 L', dialyzer: 'F8', start: '14:15',
  },
  {
    id: 'ts3', shift: 'Night', time: '23:00', mr: '2026/000006', patient: 'Mr. ISMAIL', gender: 'Male', age: '20 YEARS',
    area: AREA, bed: 'T-01', machine: '23232', doctor: KK, nurse: 'UTMANZAI',
    dialysis: 'Peritoneal Dialysis', access: 'PD Catheter - Tenckhoff', dryWeight: '60 Kg', targetWeight: '60 Kg', ufTarget: '1.5 L', dialyzer: '-', start: '23:05',
  },
]

const ICONS = {
  arrowLeft: ['M19 12H5', 'M11 6l-6 6 6 6'],
  doctor: ['M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0', 'M12 15v4', 'M10 17h4'],
  folder: ['M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  play: ['M7 4l13 8-13 8z'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  heart: ['M20.8 8.6a5 5 0 0 0-8.8-3.2 5 5 0 0 0-8.8 3.2c0 5.4 8.8 11 8.8 11s8.8-5.6 8.8-11z'],
  history: ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5', 'M12 7v5l3 2'],
  note: ['M5 3h10l4 4v14H5z', 'M9 11h6', 'M9 15h6'],
  pill: ['M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7z', 'M7 10l7 7'],
  box: ['M3 7l9-4 9 4v10l-9 4-9-4z', 'M3 7l9 4 9-4', 'M12 11v10'],
  circleCheck: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  plus: ['M12 5v14', 'M5 12h14'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, TOOLBAR, FILTERS, SHIFTS, BANNER, DETAILS, MONITOR, TIMELINE, NOTES, MEDICINES, ITEMS, COMPLETE, MSG, STORE, SESSIONS, ICONS }
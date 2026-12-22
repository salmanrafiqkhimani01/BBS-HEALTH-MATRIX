/* Dialysis Scheduling Board (Wards > Dialysis Patient & Scheduling > Dialysis Scheduling Board) */
const PAGE = {
  eyebrow: 'WARDS · DIALYSIS MANAGEMENT',
  title: 'Dialysis Scheduling Board',
  subtitle: 'Plan recurring dialysis sessions by patient, shift, nephrologist and treatment frequency.',
  /* Generate Day Plan opens the Day by Day page (next page to build) */
  dayPlanPath: '/wards/day-by-day-dialysis-schedule',
}

/* Header counters: dialysis sessions (by session date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const TOOLBAR = [
  { key: 'new', label: 'New Schedule', icon: 'plus', primary: true },
  { key: 'dayPlan', label: 'Generate Day Plan', icon: 'calendarCheck' },
  { key: 'print', label: 'Print', icon: 'printer' },
]

/* Stat cards (tone = icon colour) */
const STATS = [
  { key: 'patients', label: 'Active Dialysis Patients', hint: 'Registered active dialysis schedules', icon: 'users', tone: 'teal' },
  { key: 'today', label: 'Today Sessions', hint: 'Morning {m} · Evening {e} · Night {n}', icon: 'calendarCheck', tone: 'blue' },
  { key: 'range', label: 'Sessions In Range', hint: 'Selected board date range', icon: 'calendar', tone: 'purple' },
  { key: 'doctors', label: 'Assigned Nephrologists', hint: 'Distinct doctors assigned in selected range', icon: 'doctor', tone: 'amber' },
]

const FILTERS = {
  from: 'From Date',
  to: 'To Date',
  type: 'Dialysis Type',
  allTypes: 'All Types',
  doctor: 'Nephrologist',
  allDoctors: 'All Nephrologists',
  frequency: 'Frequency',
  allFrequencies: 'All Frequencies',
  shift: 'Shift',
  allShifts: 'All Shifts',
  reset: 'Reset',
  load: 'Load Board',
  /* Default board range: today + 6 days */
  days: 7,
  maxDays: 31,
}

/* Session status colours (legend + cards) */
const STATUSES = [
  { key: 'Scheduled', color: '#16A34A' },
  { key: 'On Hold', color: '#F59E0B' },
  { key: 'Emergency', color: '#DC2626' },
  { key: 'Completed', color: '#2563EB' },
  { key: 'Cancelled', color: '#6B7280' },
]

const DIALYSIS_TYPES = ['Hemodialysis', 'Peritoneal Dialysis']
const NEPHROLOGISTS = ['KISHOR KUMAR (NEPHRO)']
const ACCESS = ['AV Fistula - Left Arm', 'AV Fistula - Right Arm', 'AV Graft', 'Permcath', 'Temporary Catheter', 'PD Catheter', 'PD Catheter - Tenckhoff']

/* Frequency → week days (0 = Sun ... 6 = Sat). Custom uses the days picked in the form */
const FREQUENCIES = [
  { key: 'Mon, Wed, Fri', days: [1, 3, 5] },
  { key: 'Tue, Thu, Sat', days: [2, 4, 6] },
  { key: 'Daily', days: [0, 1, 2, 3, 4, 5, 6] },
  { key: 'Custom', days: [] },
]
const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/* Board rows (tone = colour of the shift label) */
const SHIFTS = [
  { key: 'Morning', label: 'MORNING', time: '06:00 AM - 02:00 PM', start: '08:00', icon: 'sun', tone: 'green' },
  { key: 'Evening', label: 'EVENING', time: '02:00 PM - 10:00 PM', start: '14:00', icon: 'cloudSun', tone: 'amber' },
  { key: 'Night', label: 'NIGHT', time: '10:00 PM - 06:00 AM', start: '22:00', icon: 'moon', tone: 'purple' },
]

const DURATIONS = ['04:00 Hours', '03:30 Hours', '03:00 Hours', '02:30 Hours', '02:00 Hours']
const PRIORITIES = ['Routine', 'Priority', 'Emergency']

const BOARD = {
  corner: 'Shift / Time',
  sessions: '{n} sessions',
  empty: 'No session',
}

/* Create schedule popup */
const FORM = {
  title: 'Create Dialysis Schedule',
    editTitle: 'Edit Dialysis Schedule',
  patient: 'Patient / MR No *',
  patientHint: 'Select patient from lookup',
  lookup: 'Patient Lookup',
  type: 'Dialysis Type *',
  typePick: 'Select Dialysis Service',
  doctor: 'Nephrologist *',
  doctorPick: 'Select Nephrologist',
  access: 'Vascular Access',
  accessPick: 'Select Access',
  startDate: 'Start Date *',
  endDate: 'End Date *',
  frequency: 'Frequency *',
  customDays: 'Custom Days *',
  shift: 'Shift *',
  startTime: 'Start Time *',
  duration: 'Duration *',
  dryWeight: 'Dry Weight (Kg)',
  priority: 'Priority',
  notes: 'Clinical / Scheduling Notes',
  notesHint: 'Clinical or scheduling notes...',
  /* Selected patient strip */
  strip: [
    { key: 'type', label: 'Type' },
    { key: 'opd', label: 'OPD' },
    { key: 'ipd', label: 'IPD' },
    { key: 'genderAge', label: 'Gender/Age' },
    { key: 'phone', label: 'Phone' },
  ],
  cancel: 'Cancel',
  save: 'Save Schedule',
}

/* Schedule detail popup (opens when a session card is clicked) */
const DETAIL = {
  title: 'Dialysis Schedule Detail',
  fields: [
    { key: 'id', label: 'Schedule No' },
    { key: 'status', label: 'Status' },
    { key: 'mr', label: 'MR No' },
    { key: 'patient', label: 'Patient' },
    { key: 'source', label: 'Patient Source' },
    { key: 'opdIpd', label: 'OPD / IPD' },
    { key: 'type', label: 'Dialysis Type' },
    { key: 'doctor', label: 'Nephrologist' },
    { key: 'dates', label: 'Start / End Date' },
    { key: 'frequency', label: 'Frequency' },
    { key: 'shiftTime', label: 'Shift / Time' },
    { key: 'duration', label: 'Duration' },
    { key: 'access', label: 'Vascular Access' },
    { key: 'dryWeight', label: 'Dry Weight' },
    { key: 'priority', label: 'Priority' },
    { key: 'total', label: 'Total Sessions' },
    { key: 'notes', label: 'Clinical / Scheduling Notes', wide: true },
  ],
  cancel: 'Cancel Schedule',
  edit: 'Edit',
  close: 'Close',
}

const CONFIRM = {
  title: 'Cancel Dialysis Schedule?',
  text: 'Pending sessions of this schedule will be cancelled.',
  yes: 'Yes, Cancel',
  no: 'No',
}

/* Patient lookup popup */
const LOOKUP = {
  title: 'Patient / MR Lookup',
  subtitle: 'Select patient from Medical Record, OPD or active IPD registration.',
  search: 'Search Patient',
  placeholder: 'MR No, patient name, phone, CNIC, OPD No or IPD No',
  type: 'Patient Type',
  types: [
    { key: '', label: 'All Patients' },
    { key: 'IPD', label: 'IPD' },
    { key: 'OPD', label: 'OPD' },
    { key: 'MR', label: 'MR Only' },
  ],
  count: '{n} Patients',
  columns: ['Select', 'MR No', 'Patient Name', 'Gender / Age', 'Phone', 'CNIC', 'Blood Group', 'OPD No', 'IPD No', 'Type'],
  empty: 'No patient found.',
  note: 'Active IPD is preferred, otherwise latest OPD, otherwise MR.',
  close: 'Close',
}

const MSG = {
  selectPatient: 'Select Patient / MR No.',
  typeRequired: 'Select Dialysis Type.',
  doctorRequired: 'Select Nephrologist.',
  datesRequired: 'Select Start Date and End Date.',
  dateOrder: 'End Date cannot be before Start Date.',
  customRequired: 'Select at least one day for the custom frequency.',
  timeRequired: 'Select Start Time.',
  noSessions: 'No dialysis session falls between the selected dates.',
  clash: '{name} already has a {shift} session on {date}.',
    saved: 'Dialysis schedule {no} saved · {n} sessions created',
  updated: 'Dialysis schedule {no} updated · {n} sessions',
  cancelled: 'Dialysis schedule {no} cancelled',
  rangeOrder: 'To Date cannot be before From Date.',
  rangeMax: 'Board date range cannot exceed 31 days.',
  loaded: 'Board loaded · {n} sessions',
  reset: 'Filters reset',
}

const REPORT = {
  company: 'BBS HEALTH MATRIX',
  title: 'Dialysis Scheduling Board',
  printed: 'Printed:',
  filters: 'From: {from}   |   To: {to}   |   Type: {type}   |   Nephrologist: {doctor}   |   Frequency: {frequency}   |   Shift: {shift}',
  columns: ['Date', 'Day', 'Shift', 'Time', 'MR No', 'Patient', 'Dialysis Type', 'Nephrologist', 'Priority', 'Status'],
  empty: 'No dialysis session in the selected range.',
  page: 'Page {p} of {n}',
  footer: '(c) 2026 Design and Developed by BBS HealthMatrix',
}

/* Schedules are kept in the browser */
const STORE = 'hims_dialysis_schedules'

/* Registered active dialysis patients (lookup list) */
const PATIENTS = [
  { mr: '2026/000006', name: 'Mr. ISMAIL', gender: 'Male', age: '20 YEARS', phone: '03217948561', cnic: '12141-5648923-1', blood: '-', opd: '-', ipd: 'ADM-2026/000007', type: 'IPD', doctor: 'KISHOR KUMAR (NEPHRO)' },
  { mr: '2026/000004', name: 'Mr. MEHTA', gender: 'Male', age: '80 YEARS', phone: '03212484123', cnic: '54531-5456015-6', blood: '-', opd: '-', ipd: 'ADM-2026/000004', type: 'IPD', doctor: 'KISHOR KUMAR (NEPHRO)' },
  { mr: '2026/000007', name: 'Mr. SAIFULLAH', gender: 'Male', age: '25 YEARS', phone: '03971133775', cnic: '42156-3998744-5', blood: '-', opd: '-', ipd: '-', type: 'MR', doctor: 'KISHOR KUMAR (NEPHRO)' },
  { mr: '2026/000002', name: 'Mr. SATTAR', gender: 'Male', age: '45 YEARS', phone: '03333333333', cnic: '41234-5678912-3', blood: '-', opd: '-', ipd: 'ADM-2026/000002', type: 'IPD', doctor: 'KISHOR KUMAR (NEPHRO)' },
  { mr: '2026/000003', name: 'Mr. SHAREEF', gender: 'Male', age: '50 YEARS', phone: '03215689150', cnic: '48964-3156415-1', blood: '-', opd: '-', ipd: 'ADM-2026/000003', type: 'IPD', doctor: 'KISHOR KUMAR (NEPHRO)' },
  { mr: '2026/000001', name: 'Mr. UXAIR KHAN', gender: 'Male', age: '22 YEARS', phone: '03215648978', cnic: '89789-4564321-5', blood: '-', opd: '-', ipd: 'ADM-2026/000001', type: 'IPD', doctor: 'KISHOR KUMAR (NEPHRO)' },
]

/* Saved schedules: empty, the same as the old site (0 sessions) */
const SCHEDULES = []

const ICONS = {
  plus: ['M12 5v14', 'M5 12h14'],
  calendar: ['M4 5h16v16H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  calendarCheck: ['M4 5h16v16H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4', 'M9 15l2 2 4-4'],
  calendarPlus: ['M4 5h16v16H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4', 'M12 13v5', 'M9.5 15.5h5'],
  printer: ['M7 8V3h10v5', 'M5 8h14a2 2 0 0 1 2 2v6h-4', 'M7 16H3v-6a2 2 0 0 1 2-2', 'M7 13h10v8H7z'],
  users: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M16 4a4 4 0 0 1 0 8', 'M18 14a6 6 0 0 1 4 7'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  doctor: ['M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0', 'M12 15v4', 'M10 17h4'],
  idCard: ['M3 5h18v14H3z', 'M8 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M5 16a3 3 0 0 1 6 0', 'M14 10h4', 'M14 14h4'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  reset: ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5'],
  filter: ['M3 5h18l-7 8v6l-4 2v-8z'],
  sun: ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M12 2v2', 'M12 20v2', 'M4.9 4.9l1.4 1.4', 'M17.7 17.7l1.4 1.4', 'M2 12h2', 'M20 12h2', 'M4.9 19.1l1.4-1.4', 'M17.7 6.3l1.4-1.4'],
  cloudSun: ['M8 4v1.5', 'M3.5 8.5H5', 'M4.8 4.8l1 1', 'M11 9.5a4 4 0 0 0-6.5 2', 'M7 20h10a4 4 0 0 0 0-8 5 5 0 0 0-9.6 1.5A3.3 3.3 0 0 0 7 20z'],
  moon: ['M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  check: ['M5 12l5 5L20 7'],
    edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  ban: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M5.6 5.6l12.8 12.8'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  warning: ['M12 3l10 18H2z', 'M12 10v5', 'M12 18h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export {
  PAGE, COUNTERS, ECG, TOOLBAR, STATS, FILTERS, STATUSES, DIALYSIS_TYPES, NEPHROLOGISTS, ACCESS, FREQUENCIES, WEEK_DAYS,
  SHIFTS, DURATIONS, PRIORITIES, BOARD, FORM, DETAIL, CONFIRM, LOOKUP, MSG, REPORT, STORE, PATIENTS, SCHEDULES, ICONS,
}
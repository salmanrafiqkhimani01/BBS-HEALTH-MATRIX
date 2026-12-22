/* Dialysis Doctor Assignment (Wards > Dialysis Daily Operations > Dialysis Doctor Assignment) */
const PAGE = {
  eyebrow: 'WARDS · CLINICAL STAFFING',
  title: 'Dialysis Doctor Assignment',
  subtitle: 'Live session-wise doctor assignment using the HIMS DOCTORS master.',
}

/* Header counters: sessions with an effective doctor (by session date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const TOOLBAR = [
  { key: 'prev', label: 'Previous Day', icon: 'chevronLeft' },
  { key: 'today', label: 'Today', icon: 'calendar', primary: true },
  { key: 'next', label: 'Next Day', icon: 'chevronRight', iconAfter: true },
  { key: 'refresh', label: 'Refresh', icon: 'refresh' },
  { key: 'print', label: 'Print', icon: 'printer' },
]

const FILTERS = {
  date: 'Date',
  shift: 'Shift',
  search: 'Search Doctor / Patient',
  placeholder: 'Doctor, specialty, MR No, patient...',
  load: 'Load',
  reset: 'Reset',
}

const SHIFTS = [
  { key: 'Morning', label: 'Morning 06:00 AM - 02:00 PM' },
  { key: 'Evening', label: 'Evening 02:00 PM - 10:00 PM' },
  { key: 'Night', label: 'Night 10:00 PM - 06:00 AM' },
]

const STATS = [
  { key: 'master', label: 'Doctors Master', sub: 'Nephrologists configured for dialysis (DR_SPEC = 16)', icon: 'doctor', tone: 'navy' },
  { key: 'assigned', label: 'Assigned Doctors', sub: 'Distinct doctors covering this shift', icon: 'userCheck', tone: 'blue' },
  { key: 'covered', label: 'Sessions Covered', sub: '{c} of {n} sessions covered', icon: 'calendarCheck', tone: 'green' },
  { key: 'pending', label: 'Doctor Pending', sub: 'Sessions without effective doctor', icon: 'userClock', tone: 'amber' },
]

const SESSIONS_CARD = {
  title: 'Dialysis Sessions',
  shift: '{shift} Shift',
  count: '{n} Sessions',
  columns: ['Time', 'MR No', 'Patient', 'Dialysis', 'Bed', 'Machine', 'Schedule Doctor', 'Effective Doctor', 'Action'],
  empty: 'No dialysis sessions for selected date / shift.',
  assign: 'Assign',
  override: 'Changed',
}

const DIRECTORY = {
  title: 'Nephrologists Directory',
  count: '{n} Doctor',
  counts: '{n} Doctors',
  sessions: '{n} session(s)',
  empty: 'No doctor matches this search.',
}

/* Assign doctor popup */
const ASSIGN = {
  title: 'Assign Effective Doctor',
  subtitle: 'Choose the doctor who will cover this dialysis session.',
  schedule: 'Schedule Doctor',
  doctor: 'Effective Doctor *',
  pick: 'Select doctor...',
  remarks: 'Reason / Remarks',
  remarksHint: 'e.g. Covering for scheduled doctor...',
  save: 'Save Assignment',
  clear: 'Use Schedule Doctor',
  close: 'Close',
  info: 'The effective doctor is used for the dialysis EMR and doctor notes.',
}

const MSG = {
  refreshed: 'Doctor board refreshed',
  pickDoctor: 'Please select the effective doctor.',
  saved: 'Doctor assigned to {name}',
  cleared: 'Schedule doctor restored for {name}',
}

/* Printed board (PDF) */
const REPORT = {
  company: 'BBS HEALTH MATRIX',
  title: 'Dialysis Doctor Assignment',
  printed: 'Printed:',
  filters: 'Date: {date}   |   Shift: {shift}',
  sessions: 'Dialysis Sessions',
  directory: 'Nephrologists Directory',
  directoryCols: ['Doctor', 'Specialty', 'Phone', 'Sessions'],
  page: 'Page {p} of {n}',
  footer: '(c) 2026 Design and Developed by BBS HealthMatrix',
}

/* Doctor changes are kept in the browser */
const STORE = 'hims_dialysis_doctor_assignment'

/* HIMS DOCTORS master: nephrologists (specialty code 16) */
const DOCTORS = [
  { id: 'd1', name: 'KISHOR KUMAR (NEPHRO)', spec: '16', phone: '-' },
]

/* Sample sessions.
   No "date" = scheduled for today, so the board always has sessions to try.
   doctor = schedule doctor ('' = not scheduled yet). */
const KK = 'KISHOR KUMAR (NEPHRO)'
const SESSIONS = [
  { id: 'ds1', shift: 'Morning', time: '08:00', mr: '2026/000004', patient: 'Mr. MEHTA', dialysis: 'Hemodialysis', bed: 'BED-08', machine: 'HD-01', doctor: KK },
  { id: 'ds2', shift: 'Morning', time: '09:30', mr: '2026/000002', patient: 'Mr. SATTAR', dialysis: 'Hemodialysis', bed: 'BED-09', machine: 'HD-02', doctor: '' },
  { id: 'ds3', shift: 'Evening', time: '14:00', mr: '2026/000003', patient: 'Mr. SHAREEF', dialysis: 'Hemodialysis', bed: '-', machine: '-', doctor: KK },
  { id: 'ds4', shift: 'Evening', time: '16:00', mr: '2026/000001', patient: 'Mr. UXAIR KHAN', dialysis: 'Peritoneal Dialysis', bed: '-', machine: '-', doctor: '' },
  { id: 'ds5', shift: 'Night', time: '23:00', mr: '2026/000006', patient: 'Mr. ISMAIL', dialysis: 'Peritoneal Dialysis', bed: 'T-01', machine: '23232', doctor: KK },
]

const ICONS = {
  chevronLeft: ['M15 6l-6 6 6 6'],
  chevronRight: ['M9 6l6 6-6 6'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  calendarCheck: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4', 'M9 15l2 2 4-4'],
  calendarX: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4', 'M10 13l4 4', 'M14 13l-4 4'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  printer: ['M7 9V3h10v6', 'M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2', 'M7 14h10v7H7z'],
  filter: ['M4 5h16l-6 8v6l-4 2v-8z'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  doctor: ['M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0', 'M12 15v4', 'M10 17h4'],
  userCheck: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M16 11l2 2 4-4'],
  userClock: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 12-5', 'M18 14a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M18 16v2l1 1'],
  userPlus: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M19 8v6', 'M16 11h6'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  book: ['M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z', 'M5 18a2 2 0 0 1 2-2h12', 'M10 8h5'],
  phone: ['M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2'],
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  undo: ['M9 14l-5-5 5-5', 'M4 9h10a6 6 0 0 1 0 12h-3'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, TOOLBAR, FILTERS, SHIFTS, STATS, SESSIONS_CARD, DIRECTORY, ASSIGN, MSG, REPORT, STORE, DOCTORS, SESSIONS, ICONS }
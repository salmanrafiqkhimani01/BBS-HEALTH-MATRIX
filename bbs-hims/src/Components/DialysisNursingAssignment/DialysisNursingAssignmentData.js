/* Dialysis Nursing Assignment (Wards > Dialysis Daily Operations > Dialysis Nursing Assignment) */
const PAGE = {
  eyebrow: 'WARDS · NURSING OPERATIONS',
  title: 'Dialysis Nursing Assignment',
  subtitle: 'Live nursing coverage using HR Employee, designation, rota, leave and attendance data.',
}

/* Header counters: sessions with a nurse (by session date) */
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
  { key: 'print', label: 'Print Roster', icon: 'printer' },
]

const FILTERS = {
  date: 'Date',
  shift: 'Shift',
  assignment: 'Assignment',
  search: 'Search',
  placeholder: 'Patient, MR, nurse, designation...',
  load: 'Load',
  reset: 'Reset',
}

const SHIFTS = [
  { key: 'Morning', label: 'Morning 06:00 AM - 02:00 PM' },
  { key: 'Evening', label: 'Evening 02:00 PM - 10:00 PM' },
  { key: 'Night', label: 'Night 10:00 PM - 06:00 AM' },
]

/* Assignment filter (value = key) */
const ASSIGNMENTS = [
  { key: '', label: 'All Sessions' },
  { key: 'unassigned', label: 'Unassigned' },
  { key: 'assigned', label: 'Assigned' },
]

const STATS = [
  { key: 'duty', label: 'Duty Nurses', sub: '{active} active nursing employees · {leave} on approved leave', icon: 'nurse', tone: 'navy' },
  { key: 'assigned', label: 'Assigned Nurses', sub: 'Distinct nurses covering sessions', icon: 'userCheck', tone: 'blue' },
  { key: 'pending', label: 'Nursing Pending', sub: 'Sessions without nurse', icon: 'userClock', tone: 'amber' },
  { key: 'coverage', label: 'Coverage', sub: '{c} of {n} sessions covered', icon: 'pie', tone: 'green' },
]

const SESSIONS_CARD = {
  title: 'Patient Nursing Coverage',
  shift: '{shift} Shift',
  count: '{n} Sessions',
  columns: ['Time', 'MR No', 'Patient', 'Dialysis', 'Doctor', 'Bed', 'Machine', 'Nurse', 'Status', 'Vitals', 'Action'],
  /* Columns printed in the roster (no buttons) */
  printColumns: ['Time', 'MR No', 'Patient', 'Dialysis', 'Doctor', 'Bed', 'Machine', 'Nurse', 'Status'],
  empty: 'No dialysis sessions for selected date / shift.',
  assigned: 'ASSIGNED',
  pending: 'PENDING',
  assign: 'Assign',
  vitals: 'Vitals',
}

/* Vitals popup (PRE / INTRA / POST readings of a session) */
const VITALS = {
  title: 'Dialysis Vitals',
  subtitle: 'Record PRE / INTRA / POST dialysis vitals for this session.',
  stage: 'Stage *',
  stages: ['PRE', 'INTRA', 'POST'],
  fields: [
    { key: 'bpSys', label: 'BP Sys *' },
    { key: 'bpDia', label: 'BP Dia *' },
    { key: 'pulse', label: 'Pulse *' },
    { key: 'temp', label: 'Temp °C' },
    { key: 'resp', label: 'Resp' },
    { key: 'spo2', label: 'SpO₂' },
    { key: 'weight', label: 'Weight' },
    { key: 'pain', label: 'Pain 0-10' },
    { key: 'bloodFlow', label: 'Blood Flow' },
    { key: 'venous', label: 'Venous P.' },
    { key: 'ufRate', label: 'UF Rate' },
  ],
  listTitle: 'Recorded Vitals',
  columns: ['Date / Time', 'Stage', 'BP', 'Pulse', 'Temp', 'Resp', 'SpO₂', 'Weight', 'Pain', 'Blood Flow', 'Venous P.', 'UF Rate', 'Entered By'],
  empty: 'No vitals recorded for this session.',
  save: 'Save Vitals',
  close: 'Close',
  info: 'Vitals are saved against the assigned nurse.',
}

const BOARD = {
  title: 'Nursing Duty Board',
  count: '{n} Nurses',
  load: 'Load:',
  shift: '{shift} Shift',
  empty: 'No nurse matches this search.',
  status: {
    AVAILABLE: 'AVAILABLE',
    MISMATCH: 'SHIFT MISMATCH',
    LEAVE: 'ON LEAVE',
  },
}

/* Assign nurse popup */
const ASSIGN = {
  title: 'Assign Dialysis Nurse',
  subtitle: 'Choose the nurse who will look after this dialysis session.',
  doctor: 'Doctor',
  nurse: 'Nurse *',
  pick: 'Select nurse...',
  mismatch: 'Shift mismatch',
  leave: 'On leave',
  remarks: 'Remarks',
  remarksHint: 'e.g. Covering from Surgery Unit...',
  save: 'Save Assignment',
  remove: 'Remove Nurse',
  close: 'Close',
  info: 'Nurses on approved leave cannot be assigned.',
}

const MSG = {
  refreshed: 'Nursing board refreshed',
  pickNurse: 'Please select a nurse.',
  onLeave: 'This nurse is on approved leave.',
  saved: 'Nurse assigned to {name}',
  removed: 'Nurse removed from {name}',
  vitalsRequired: 'Please enter BP Sys, BP Dia and Pulse.',
  vitalsSaved: '{stage} vitals saved for {name}',
}

/* Printed roster (PDF) */
const REPORT = {
  company: 'BBS HEALTH MATRIX',
  title: 'Dialysis Nursing Roster',
  printed: 'Printed:',
  filters: 'Date: {date}   |   Shift: {shift}',
  sessions: 'Patient Nursing Coverage',
  board: 'Nursing Duty Board',
  boardCols: ['Nurse', 'Emp No', 'Designation', 'Department', 'Shift', 'Phone', 'Status', 'Load'],
  page: 'Page {p} of {n}',
  footer: '(c) 2026 Design and Developed by BBS HealthMatrix',
}

/* Nurse changes and vitals are kept in the browser */
const STORE = 'hims_dialysis_nursing_assignment'
const VITALS_STORE = 'hims_dialysis_nursing_vitals'

/* HR Employee: nursing staff (rota shift, approved leave) */
const NURSES = [
  { id: 'n1', name: 'UZAIR KHAN', emp: 'emp-256', designation: 'Staff Nurse', department: 'Accident & Emergency', shift: 'Morning', phone: '03171043099', leave: false },
  { id: 'n2', name: 'SANA FATIMA', emp: 'EMP-214', designation: 'Staff Nurse', department: 'Surgery Unit W-26', shift: 'Evening', phone: '03121234567', leave: false },
  { id: 'n3', name: 'UTMANZAI', emp: 'EMP-223', designation: 'Staff Nurse', department: 'Surgery Unit W-26', shift: 'Night', phone: '-', leave: false },
]

/* Sample sessions.
   No "date" = scheduled for today, so the board always has sessions to try.
   nurse = nurse already assigned ('' = pending). */
const KK = 'KISHOR KUMAR (NEPHRO)'
const SESSIONS = [
  { id: 'ns1', shift: 'Morning', time: '08:00', mr: '2026/000004', patient: 'Mr. MEHTA', dialysis: 'Hemodialysis', doctor: KK, bed: 'BED-08', machine: 'HD-01', nurse: 'UZAIR KHAN' },
  { id: 'ns2', shift: 'Morning', time: '09:30', mr: '2026/000002', patient: 'Mr. SATTAR', dialysis: 'Hemodialysis', doctor: KK, bed: 'BED-09', machine: 'HD-02', nurse: '' },
  { id: 'ns3', shift: 'Evening', time: '14:00', mr: '2026/000003', patient: 'Mr. SHAREEF', dialysis: 'Hemodialysis', doctor: KK, bed: '-', machine: '-', nurse: '' },
  { id: 'ns4', shift: 'Evening', time: '16:00', mr: '2026/000001', patient: 'Mr. UXAIR KHAN', dialysis: 'Peritoneal Dialysis', doctor: KK, bed: '-', machine: '-', nurse: '' },
  { id: 'ns5', shift: 'Night', time: '23:00', mr: '2026/000006', patient: 'Mr. ISMAIL', dialysis: 'Peritoneal Dialysis', doctor: KK, bed: 'T-01', machine: '23232', nurse: 'UTMANZAI' },
]

const ICONS = {
  chevronLeft: ['M15 6l-6 6 6 6'],
  chevronRight: ['M9 6l6 6-6 6'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  calendarX: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4', 'M10 13l4 4', 'M14 13l-4 4'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  printer: ['M7 9V3h10v6', 'M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2', 'M7 14h10v7H7z'],
  filter: ['M4 5h16l-6 8v6l-4 2v-8z'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  nurse: ['M12 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M8 4h8l-1 3H9z', 'M4 22a8 8 0 0 1 16 0'],
  userCheck: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M16 11l2 2 4-4'],
  userClock: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 12-5', 'M18 14a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M18 16v2l1 1'],
  userPlus: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M19 8v6', 'M16 11h6'],
  pie: ['M12 3a9 9 0 1 0 9 9h-9z', 'M15 3.5A9 9 0 0 1 20.5 9H15z'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11h.01'],
  users: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M16 4a4 4 0 0 1 0 8', 'M18 14a6 6 0 0 1 4 7'],
  heart: ['M20.8 8.6a5 5 0 0 0-8.8-3.2 5 5 0 0 0-8.8 3.2c0 5.4 8.8 11 8.8 11s8.8-5.6 8.8-11z'],
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  unlink: ['M9 15l6-6', 'M11 6l1-1a5 5 0 0 1 7 7l-1 1', 'M13 18l-1 1a5 5 0 0 1-7-7l1-1'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, TOOLBAR, FILTERS, SHIFTS, ASSIGNMENTS, STATS, SESSIONS_CARD, VITALS, BOARD, ASSIGN, MSG, REPORT, STORE, VITALS_STORE, NURSES, SESSIONS, ICONS }
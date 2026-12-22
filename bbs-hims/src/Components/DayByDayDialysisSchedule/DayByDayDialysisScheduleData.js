/* Day by Day Dialysis Schedule (Wards > Dialysis Patient & Scheduling > Day By Day Dialysis Schedule) */
const PAGE = {
  eyebrow: 'WARDS · DAILY OPERATIONS',
  title: 'Day by Day Dialysis Schedule',
  subtitle: 'Operational day plan across morning, evening and night shifts with bed, machine and staff allocation.',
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
  { key: 'prev', label: 'Previous Day', icon: 'chevronLeft' },
  { key: 'today', label: 'Today', icon: 'calendarCheck', primary: true },
  { key: 'next', label: 'Next Day', icon: 'chevronRight', iconAfter: true },
  { key: 'refresh', label: 'Refresh', icon: 'refresh' },
  { key: 'print', label: 'Print Day Plan', icon: 'printer' },
]

const DAYBAR = {
  prev: 'Previous day',
  next: 'Next day',
  live: 'Live Operational View',
  refresh: 'Last refresh {time}',
}

/* Board rows (tone = colour of the shift) */
const SHIFTS = [
  { key: 'Morning', label: 'MORNING SHIFT', time: '06:00 AM - 02:00 PM', icon: 'sun', tone: 'green', empty: 'No morning dialysis session scheduled.' },
  { key: 'Evening', label: 'EVENING SHIFT', time: '02:00 PM - 10:00 PM', icon: 'cloudSun', tone: 'amber', empty: 'No evening dialysis session scheduled.' },
  { key: 'Night', label: 'NIGHT SHIFT', time: '10:00 PM - 06:00 AM', icon: 'moon', tone: 'purple', empty: 'No night dialysis session scheduled.' },
]

/* Stat cards (tone = icon colour) */
const STATS = [
  { key: 'Morning', label: 'Morning Shift', icon: 'sun', tone: 'green', hint: '{s} scheduled · {p} in progress · {c} completed' },
  { key: 'Evening', label: 'Evening Shift', icon: 'cloudSun', tone: 'amber', hint: '{s} scheduled · {p} in progress · {c} completed' },
  { key: 'Night', label: 'Night Shift', icon: 'moon', tone: 'purple', hint: '{s} scheduled · {p} in progress · {c} completed' },
  { key: 'bed', label: 'Bed Pending', icon: 'bed', tone: 'blue', hint: '{n} of {t} active sessions need bed allocation' },
  { key: 'machine', label: 'Machine Pending', icon: 'server', tone: 'teal', hint: '{n} of {t} active sessions need machine allocation' },
]

const TABLE = {
  total: 'Total: {n} {word}',
  one: 'Session',
  many: 'Sessions',
  columns: ['Time', 'MR No', 'Patient Name', 'Dialysis Type', 'Doctor', 'Nurse', 'Bed / Station', 'Machine', 'Status', 'Action'],
  to: 'to {time}',
  view: 'View',
  notAllocated: 'Not Allocated',
  notAssigned: 'Not Assigned',
}

/* Session status (legend + pills) */
const STATUSES = [
  { key: 'IN PROGRESS', label: 'In Progress', color: '#16A34A' },
  { key: 'SCHEDULED', label: 'Scheduled', color: '#2563EB' },
  { key: 'ON HOLD', label: 'On Hold / Pending', color: '#F59E0B' },
  { key: 'COMPLETED', label: 'Completed', color: '#6B7280' },
  { key: 'CANCELLED', label: 'Cancelled', color: '#DC2626' },
]

/* Right side panels */
const ALERTS = {
  title: 'Day Alerts',
  count: '{n} Alerts',
  none: 'No operational alerts for the selected day.',
  bed: '{name} ({shift}) - bed / station not allocated.',
  machine: '{name} ({shift}) - machine not allocated.',
  nurse: '{name} ({shift}) - nurse not assigned.',
}

const COVERAGE = {
  title: 'Day Allocation Coverage',
  rows: [
    { key: 'bed', label: 'Bed Allocation' },
    { key: 'machine', label: 'Machine Allocation' },
    { key: 'nurse', label: 'Nursing Coverage' },
  ],
}

/* Operations links: the pages we already built (date is passed as ?date=) */
const OPERATIONS = {
  title: 'Operations',
  links: [
    { key: 'board', label: 'Scheduling Board', icon: 'calendar', path: '/wards/dialysis-scheduling-board' },
    { key: 'bed', label: 'Bed / Machine Allocation', icon: 'bed', path: '/wards/dialysis-bed-machine' },
    { key: 'doctor', label: 'Doctor Assignment', icon: 'doctor', path: '/wards/dialysis-doctor-assignment' },
    { key: 'nursing', label: 'Nursing Assignment', icon: 'nurse', path: '/wards/dialysis-nursing-assignment' },
  ],
}

/* Session detail popup */
const DETAIL = {
  title: 'Dialysis Session Detail',
  fields: [
    { key: 'session', label: 'Schedule / Session' },
    { key: 'status', label: 'Status' },
    { key: 'mr', label: 'MR No' },
    { key: 'patient', label: 'Patient' },
    { key: 'source', label: 'Patient Source' },
    { key: 'opdIpd', label: 'OPD / IPD' },
    { key: 'type', label: 'Dialysis Type' },
    { key: 'doctor', label: 'Doctor' },
    { key: 'dateShift', label: 'Date / Shift' },
    { key: 'planned', label: 'Planned Time' },
    { key: 'bed', label: 'Bed / Station', warn: true },
    { key: 'machine', label: 'Machine', warn: true },
    { key: 'nurse', label: 'Nurse', warn: true },
    { key: 'access', label: 'Vascular Access' },
    { key: 'dryWeight', label: 'Dry Weight' },
    { key: 'priority', label: 'Priority' },
    { key: 'actualStart', label: 'Actual Start' },
    { key: 'actualEnd', label: 'Actual End' },
    { key: 'notes', label: 'Clinical / Scheduling Notes', wide: true },
    { key: 'remarks', label: 'Session Remarks', wide: true },
  ],
  /* Buttons that open the pages we already built */
  bedMachine: { label: 'Bed / Machine', icon: 'bed', path: '/wards/dialysis-bed-machine' },
  nursing: { label: 'Nursing', icon: 'nurse', path: '/wards/dialysis-nursing-assignment' },
  close: 'Close',
}

const MSG = {
  refreshed: 'Day plan refreshed',
}

const REPORT = {
  company: 'BBS HEALTH MATRIX',
  title: 'Day by Day Dialysis Schedule',
  printed: 'Printed:',
  date: 'Date: {date}',
  columns: ['Time', 'MR No', 'Patient', 'Dialysis Type', 'Doctor', 'Nurse', 'Bed / Station', 'Machine', 'Priority', 'Status'],
  page: 'Page {p} of {n}',
  footer: '(c) 2026 Design and Developed by BBS HealthMatrix',
}

/* Schedules are saved by the Dialysis Scheduling Board page (same browser key) */
const STORE = 'hims_dialysis_schedules'

/* Frequency → week days (0 = Sun ... 6 = Sat), same as the Scheduling Board */
const FREQUENCIES = {
  'Mon, Wed, Fri': [1, 3, 5],
  'Tue, Thu, Sat': [2, 4, 6],
  Daily: [0, 1, 2, 3, 4, 5, 6],
}

/* Registered dialysis patients */
const PATIENTS = [
  { mr: '2026/000006', name: 'Mr. ISMAIL', type: 'IPD', opd: '-', ipd: 'ADM-2026/000007' },
  { mr: '2026/000004', name: 'Mr. MEHTA', type: 'IPD', opd: '-', ipd: 'ADM-2026/000004' },
  { mr: '2026/000007', name: 'Mr. SAIFULLAH', type: 'MR', opd: '-', ipd: '-' },
  { mr: '2026/000002', name: 'Mr. SATTAR', type: 'IPD', opd: '-', ipd: 'ADM-2026/000002' },
  { mr: '2026/000003', name: 'Mr. SHAREEF', type: 'IPD', opd: '-', ipd: 'ADM-2026/000003' },
  { mr: '2026/000001', name: 'Mr. UXAIR KHAN', type: 'IPD', opd: '-', ipd: 'ADM-2026/000001' },
]

const ICONS = {
  chevronLeft: ['M15 6l-6 6 6 6'],
  chevronRight: ['M9 6l6 6-6 6'],
  calendar: ['M4 5h16v16H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  calendarCheck: ['M4 5h16v16H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4', 'M9 15l2 2 4-4'],
  calendarPlus: ['M4 5h16v16H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4', 'M12 13v5', 'M9.5 15.5h5'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  printer: ['M7 8V3h10v5', 'M5 8h14a2 2 0 0 1 2 2v6h-4', 'M7 16H3v-6a2 2 0 0 1 2-2', 'M7 13h10v8H7z'],
  sun: ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M12 2v2', 'M12 20v2', 'M4.9 4.9l1.4 1.4', 'M17.7 17.7l1.4 1.4', 'M2 12h2', 'M20 12h2', 'M4.9 19.1l1.4-1.4', 'M17.7 6.3l1.4-1.4'],
  cloudSun: ['M8 4v1.5', 'M3.5 8.5H5', 'M4.8 4.8l1 1', 'M11 9.5a4 4 0 0 0-6.5 2', 'M7 20h10a4 4 0 0 0 0-8 5 5 0 0 0-9.6 1.5A3.3 3.3 0 0 0 7 20z'],
  moon: ['M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z'],
  bed: ['M3 7v12', 'M3 15h18v4', 'M21 15v-3a3 3 0 0 0-3-3h-7v6', 'M7 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  server: ['M4 4h16v6H4z', 'M4 14h16v6H4z', 'M8 7h.01', 'M8 17h.01'],
  doctor: ['M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0', 'M12 15v4', 'M10 17h4'],
  nurse: ['M12 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M8 4h8l-1 3H9z', 'M4 21a8 8 0 0 1 16 0', 'M12 3v2'],
  warning: ['M12 3l10 18H2z', 'M12 10v5', 'M12 18h.01'],
  gauge: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 12l4-4', 'M7 12h.01', 'M12 7h.01'],
  arrowRight: ['M5 12h14', 'M13 6l6 6-6 6'],
  broadcast: ['M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z', 'M8.5 8.5a5 5 0 0 0 0 7', 'M15.5 8.5a5 5 0 0 1 0 7', 'M5.6 5.6a9 9 0 0 0 0 12.8', 'M18.4 5.6a9 9 0 0 1 0 12.8'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export {
  PAGE, COUNTERS, ECG, TOOLBAR, DAYBAR, SHIFTS, STATS, TABLE, STATUSES, ALERTS, COVERAGE, OPERATIONS, DETAIL, MSG, REPORT, STORE,
  FREQUENCIES, PATIENTS, ICONS,
}
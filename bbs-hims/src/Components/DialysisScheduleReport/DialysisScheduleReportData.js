/* Dialysis Schedule Report (Wards > Dialysis Reports > Dialysis Schedule Report) */
const PAGE = {
  eyebrow: 'WARDS · RDLC REPORTING',
  title: 'Dialysis Schedule Report',
  subtitle: 'Professional date-wise dialysis schedule with patient, nephrologist, nursing, bed and machine allocation.',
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
  { key: 'preview', label: 'Preview Report', icon: 'eye', primary: true },
  { key: 'pdf', label: 'Download PDF', icon: 'filePdf' },
  { key: 'excel', label: 'Excel', icon: 'fileExcel' },
  { key: 'print', label: 'Print', icon: 'printer' },
]

const FILTERS = {
  from: 'From Date *',
  to: 'To Date *',
  type: 'Dialysis Type',
  allTypes: 'All Dialysis Types',
  doctor: 'Nephrologist',
  allDoctors: 'All Nephrologists',
  shift: 'Shift',
  allShifts: 'All Shifts',
  status: 'Status',
  allStatuses: 'All Statuses',
  search: 'Patient / MR / IPD / OPD',
  searchHint: 'Search patient, MR no, IPD/OPD...',
  load: 'Load',
  reset: 'Reset',
  /* Default range: today + 6 days */
  days: 7,
}

const DIALYSIS_TYPES = ['Hemodialysis', 'Peritoneal Dialysis']
const NEPHROLOGISTS = ['KISHOR KUMAR (NEPHRO)']
const SHIFTS = [
  { key: 'Morning', time: '06:00 AM - 02:00 PM' },
  { key: 'Evening', time: '02:00 PM - 10:00 PM' },
  { key: 'Night', time: '10:00 PM - 06:00 AM' },
]
const STATUSES = [
  { key: 'SCHEDULED', label: 'Scheduled' },
  { key: 'IN PROGRESS', label: 'In Progress' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
]

/* Stat cards (tone = icon colour) */
const STATS = [
  { key: 'total', label: 'Total Sessions', icon: 'calendarCheck', tone: 'teal', hint: '{n} patients' },
  { key: 'Morning', label: 'Morning', icon: 'sun', tone: 'green', hint: '06:00 AM - 02:00 PM' },
  { key: 'Evening', label: 'Evening', icon: 'cloudSun', tone: 'amber', hint: '02:00 PM - 10:00 PM' },
  { key: 'Night', label: 'Night', icon: 'moon', tone: 'purple', hint: '10:00 PM - 06:00 AM' },
  { key: 'completed', label: 'Completed', icon: 'checkCircle', tone: 'blue', hint: 'Scheduled {s} · In Progress {p} · Cancelled {c}' },
]

const PREVIEW = {
  title: 'RDLC Report Preview',
  tags: [
    { key: 'a4', label: 'A4 Landscape', tone: 'teal' },
    { key: 'rdlc', label: 'RDLC', tone: 'blue' },
    { key: 'ready', label: 'Ready', tone: 'green' },
  ],
  frameTitle: 'DIALYSIS_SCHEDULE_REPORT',
}

/* The PDF / Excel report */
const REPORT = {
  company: 'BBS HEALTH MATRIX',
  hospital: 'JINNAH POSTGRADUATE MEDICAL CENTRE',
  city: 'KARACHI',
  title: 'DIALYSIS SCHEDULE REPORT',
  period: 'Period: {from} to {to}   |   {type}   |   {doctor}',
  filters: '{shift}   |   {status}   |   Patient Filter: {patient}',
  allPatients: 'All Patients',
  boxes: [
    { key: 'total', label: 'Total Sessions', color: [15, 118, 110] },
    { key: 'patients', label: 'Patients', color: [37, 99, 235] },
    { key: 'Morning', label: 'Morning', color: [22, 163, 74] },
    { key: 'Evening', label: 'Evening', color: [245, 158, 11] },
    { key: 'Night', label: 'Night', color: [124, 58, 237] },
  ],
  columns: ['Date', 'Time', 'MR No', 'Patient', 'Dialysis', 'Nephrologist', 'Nurse', 'Bed', 'Machine', 'Shift', 'Status'],
  empty: 'No dialysis session found for the selected filters.',
  notAssigned: 'Not Assigned',
  notAllocated: 'Not Allocated',
  printedBy: 'Printed By: HIMS   |   {date}',
  page: 'Page {p} of {n}',
  /* File names: Dialysis_Schedule_20261030_20261105.pdf / .xls */
  fileName: 'Dialysis_Schedule_{from}_{to}',
}

const MSG = {
  datesRequired: 'Please select From Date and To Date.',
  dateOrder: 'To Date cannot be before From Date.',
  loaded: 'Report loaded · {n} sessions',
  reset: 'Filters reset',
  pdf: 'PDF downloaded',
  excel: 'Excel file downloaded',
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
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  filePdf: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h6', 'M9 17h4'],
  fileExcel: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9.5 12l5 6', 'M14.5 12l-5 6'],
  printer: ['M7 8V3h10v5', 'M5 8h14a2 2 0 0 1 2 2v6h-4', 'M7 16H3v-6a2 2 0 0 1 2-2', 'M7 13h10v8H7z'],
  filter: ['M3 5h18l-7 8v6l-4 2v-8z'],
  reset: ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5'],
  calendarCheck: ['M4 5h16v16H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4', 'M9 15l2 2 4-4'],
  sun: ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M12 2v2', 'M12 20v2', 'M4.9 4.9l1.4 1.4', 'M17.7 17.7l1.4 1.4', 'M2 12h2', 'M20 12h2', 'M4.9 19.1l1.4-1.4', 'M17.7 6.3l1.4-1.4'],
  cloudSun: ['M8 4v1.5', 'M3.5 8.5H5', 'M4.8 4.8l1 1', 'M11 9.5a4 4 0 0 0-6.5 2', 'M7 20h10a4 4 0 0 0 0-8 5 5 0 0 0-9.6 1.5A3.3 3.3 0 0 0 7 20z'],
  moon: ['M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z'],
  report: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 17v-3', 'M12 17v-6', 'M15 17v-4'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export {
  PAGE, COUNTERS, ECG, TOOLBAR, FILTERS, DIALYSIS_TYPES, NEPHROLOGISTS, SHIFTS, STATUSES, STATS, PREVIEW, REPORT, MSG, STORE,
  FREQUENCIES, PATIENTS, ICONS,
}
const PAGE = {
  eyebrow: 'E.H.I.M.S · PATIENT TOKEN SYSTEM · TOKEN MANAGEMENT',
  title: 'Token Management',
  subtitle: 'View, manage and control patient tokens across all departments',
}

/* Header buttons. OPD Registration opens the page that already exists in O.P.D */
const BUTTONS = {
  opd: 'OPD Registration',
  export: 'Export',
  refresh: 'Refresh',
}
const OPD_PATH = '/ehims/opd-registration'
const CONSOLE_PATH = '/ehims/doctor-counter-console'

const FILTERS = {
  from: 'From Date',
  to: 'To Date',
  department: 'Department',
  allDepartments: 'All Departments',
  status: 'Status',
  allStatus: 'All Status',
  search: 'Search Token / Patient / MR No',
  searchHint: 'Enter token no, patient name, MR no or OPD no',
}

const DEPARTMENTS = ['Gen Surgery', 'Physiotherapy', 'Neurosurgery', 'Othopaedic', 'General Medicine', 'Employees Clinic', 'E.N.T', 'Special Clinics', 'Dermatology']

/* key = status saved on the token; label = text in the Status filter and the pill */
const STATUSES = [
  { key: 'waiting', label: 'Waiting' },
  { key: 'called', label: 'Called' },
  { key: 'serving', label: 'Serving' },
  { key: 'hold', label: 'Hold' },
  { key: 'completed', label: 'Completed' },
  { key: 'skipped', label: 'Skipped' },
  { key: 'cancelled', label: 'Cancelled' },
]

/* Six count boxes. status = which tokens are counted ('' = all) */
const STATS = [
  { key: 'total', label: 'Total Tokens', note: 'Selected period', status: '', icon: 'ticket' },
  { key: 'waiting', label: 'Waiting', note: 'In queue', status: 'waiting', icon: 'clock' },
  { key: 'called', label: 'Called', note: 'Patient called', status: 'called', icon: 'megaphone' },
  { key: 'serving', label: 'Serving', note: 'Service in progress', status: 'serving', icon: 'doctor' },
  { key: 'completed', label: 'Completed', note: 'Consultation done', status: 'completed', icon: 'check' },
  { key: 'skipped', label: 'Skipped', note: 'Skipped tokens', status: 'skipped', icon: 'forward' },
]

const TABLE = {
  title: 'Token List',
  columns: ['#', 'Token No', 'MR No', 'Patient Name', 'Department', 'Counter / Room', 'Issue Time', 'Status', 'Priority', 'Action'],
  pageSizes: [10, 20, 50, 100],
  showing: 'Showing {from} - {to} of {total} records',
  records: 'records',
  emptyTitle: 'No tokens found',
  emptyText: 'Try changing the selected filters.',
}

/* Row buttons. Hold / Skip show for active tokens, Restore replaces Hold for tokens on hold */
const ACTIONS = {
  view: 'View',
  hold: 'Hold',
  restore: 'Restore',
  skip: 'Skip',
  console: 'Open Doctor / Counter Console',
  active: ['waiting', 'called', 'serving'],
  /* what each action changes the status to */
  result: { hold: 'hold', restore: 'waiting', skip: 'skipped' },
}

/* {action} is replaced with HOLD, RESTORE or SKIP */
const CONFIRM = {
  title: '{action} token?',
  text: 'The token queue status will be updated.',
  yes: 'Yes, continue',
  cancel: 'Cancel',
}

const DETAIL = {
  eyebrow: 'PATIENT TOKEN DETAIL',
  fields: [
    { key: 'name', label: 'Patient' },
    { key: 'mrNo', label: 'MR No' },
    { key: 'opdNo', label: 'OPD No' },
    { key: 'department', label: 'Department' },
    { key: 'consultant', label: 'Consultant' },
    { key: 'room', label: 'Counter / Room' },
    { key: 'priority', label: 'Priority' },
    { key: 'status', label: 'Status' },
    { key: 'time', label: 'Issue Time' },
    { key: 'callTime', label: 'Call Time' },
    { key: 'serveTime', label: 'Serving Time' },
    { key: 'completeTime', label: 'Complete Time' },
  ],
  close: 'Close',
}

const EXPORT = {
  fileName: 'Token_Management_{from}_{to}.csv',
  columns: ['#', 'Token No', 'MR No', 'Patient Name', 'OPD No', 'Department', 'Counter / Room', 'Issue Time', 'Status', 'Priority'],
}

const TOAST = {
  updated: 'Token {token} status updated',
  refreshed: 'Token list refreshed',
  exported: 'Token list exported',
}

/* ---------- Shared token list ----------
   Token Management, Queue Management and Doctor / Counter Console all read and save
   the same list in the browser under this name, so a change on one page shows on the others.
   RECORDS below is the starting list (used until something is saved). */
const TOKEN_STORE = 'hims_tokens'

/* Today's date (yyyy-mm-dd) for the sample tokens of today */
const pad = (n) => String(n).padStart(2, '0')
const now = new Date()
const TODAY = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`

/* ---------- Sample tokens (date = yyyy-mm-dd, times = HH:MM, '' = not yet) ---------- */
const RECORDS = [
  { id: 1, tokenNo: 'T-001', mrNo: '2026/000013', name: 'SALMAN', opdNo: 'O-26-09-1463', department: 'Physiotherapy', room: 'Room 01', counter: 'Physiotherapy Counter', consultant: 'ABDULLAH', date: '2026-09-09', time: '11:33', callTime: '12:50', serveTime: '12:52', completeTime: '12:52', status: 'completed', priority: 'NORMAL' },
  { id: 2, tokenNo: 'T-002', mrNo: '2026/000014', name: 'USAMA', opdNo: 'O-26-09-1487', department: 'Physiotherapy', room: 'Room 01', counter: 'Physiotherapy Counter', consultant: 'ABDULLAH', date: '2026-09-09', time: '12:31', callTime: '12:55', serveTime: '12:57', completeTime: '13:10', status: 'completed', priority: 'NORMAL' },
  { id: 3, tokenNo: 'T-003', mrNo: '2026/000016', name: 'TANZEEL', opdNo: 'O-26-09-1508', department: 'Physiotherapy', room: 'Room 01', counter: 'Physiotherapy Counter', consultant: 'ABDULLAH', date: '2026-09-09', time: '13:31', callTime: '13:40', serveTime: '13:42', completeTime: '14:00', status: 'completed', priority: 'NORMAL' },
  { id: 4, tokenNo: 'T-004', mrNo: '2026/000017', name: 'UZAIR', opdNo: 'O-26-09-1534', department: 'Physiotherapy', room: 'Room 01', counter: 'Physiotherapy Counter', consultant: 'ABDULLAH', date: '2026-09-09', time: '15:04', callTime: '15:10', serveTime: '15:12', completeTime: '15:30', status: 'completed', priority: 'NORMAL' },
  { id: 5, tokenNo: 'T-005', mrNo: '2026/000018', name: 'NASIR', opdNo: 'O-26-09-1550', department: 'Physiotherapy', room: 'Room 01', counter: 'Physiotherapy Counter', consultant: 'ABDULLAH', date: '2026-09-09', time: '16:14', callTime: '16:20', serveTime: '16:21', completeTime: '16:40', status: 'completed', priority: 'NORMAL' },
  { id: 6, tokenNo: 'T-006', mrNo: '2026/000021', name: 'ZARAK', opdNo: 'O-26-09-1594', department: 'Physiotherapy', room: 'Room 01', counter: 'Physiotherapy Counter', consultant: 'ABDULLAH', date: '2026-09-09', time: '19:38', callTime: '19:45', serveTime: '19:46', completeTime: '20:05', status: 'completed', priority: 'NORMAL' },
  { id: 7, tokenNo: 'T-007', mrNo: '2026/000022', name: 'UZAIR', opdNo: 'O-26-09-1596', department: 'Physiotherapy', room: 'Room 01', counter: 'Physiotherapy Counter', consultant: 'ABDULLAH', date: '2026-09-09', time: '19:43', callTime: '20:10', serveTime: '', completeTime: '', status: 'called', priority: 'NORMAL' },
  { id: 8, tokenNo: 'T-001', mrNo: '2026/000023', name: 'rahim', opdNo: 'O-26-09-1726', department: 'Physiotherapy', room: 'Room 01', counter: 'Physiotherapy Counter', consultant: 'ABDULLAH', date: '2026-09-11', time: '15:23', callTime: '15:30', serveTime: '', completeTime: '', status: 'called', priority: 'NORMAL' },
  { id: 9, tokenNo: 'T-002', mrNo: '2026/000024', name: 'khurrum', opdNo: 'O-26-09-1727', department: 'Physiotherapy', room: '', counter: '', consultant: 'ABDULLAH', date: '2026-09-11', time: '15:24', callTime: '', serveTime: '', completeTime: '', status: 'waiting', priority: 'NORMAL' },
  { id: 10, tokenNo: 'GS-001', mrNo: '2026/000025', name: 'HUNAIN', opdNo: 'O-26-09-1784', department: 'Gen Surgery', room: 'Room 02', counter: 'Gen Surgery', consultant: 'DR. HAMZA', date: '2026-09-12', time: '19:49', callTime: '19:55', serveTime: '', completeTime: '', status: 'called', priority: 'NORMAL' },
  { id: 11, tokenNo: 'GS-002', mrNo: '2026/000026', name: 'FAIZAN', opdNo: 'O-26-09-1790', department: 'Gen Surgery', room: 'Room 02', counter: 'Gen Surgery', consultant: 'DR. HAMZA', date: '2026-09-12', time: '19:52', callTime: '20:02', serveTime: '', completeTime: '', status: 'called', priority: 'NORMAL' },
  { id: 12, tokenNo: 'GS-003', mrNo: '2026/000027', name: 'ABDUL SAMAD', opdNo: 'O-26-09-1795', department: 'Gen Surgery', room: 'Room 02', counter: 'Gen Surgery', consultant: 'DR. HAMZA', date: '2026-09-12', time: '20:01', callTime: '20:12', serveTime: '', completeTime: '', status: 'called', priority: 'NORMAL' },
  { id: 13, tokenNo: 'GS-004', mrNo: '2026/000028', name: 'BILAL', opdNo: 'O-26-09-1801', department: 'Gen Surgery', room: 'Room 02', counter: 'Gen Surgery', consultant: 'DR. HAMZA', date: '2026-09-12', time: '20:06', callTime: '20:20', serveTime: '', completeTime: '', status: 'called', priority: 'NORMAL' },
  { id: 14, tokenNo: 'GS-005', mrNo: '2026/000029', name: 'HASSAN', opdNo: 'O-26-09-1820', department: 'Gen Surgery', room: 'Room 02', counter: 'Gen Surgery', consultant: 'DR. HAMZA', date: '2026-09-13', time: '10:05', callTime: '10:15', serveTime: '10:16', completeTime: '10:35', status: 'completed', priority: 'NORMAL' },
  { id: 15, tokenNo: 'GS-006', mrNo: '2026/000030', name: 'UZAIR KHAN', opdNo: 'O-26-09-1822', department: 'Gen Surgery', room: 'Room 02', counter: 'Gen Surgery', consultant: 'DR. HAMZA', date: '2026-09-13', time: '10:12', callTime: '10:40', serveTime: '10:41', completeTime: '11:00', status: 'completed', priority: 'NORMAL' },
  { id: 16, tokenNo: 'GS-007', mrNo: '2026/000031', name: 'KAMRAN', opdNo: 'O-26-09-1830', department: 'Gen Surgery', room: 'Room 02', counter: 'Gen Surgery', consultant: 'DR. HAMZA', date: '2026-09-13', time: '10:30', callTime: '11:05', serveTime: '11:06', completeTime: '11:25', status: 'completed', priority: 'NORMAL' },
  { id: 17, tokenNo: 'GS-008', mrNo: '2026/000032', name: 'IMRAN', opdNo: 'O-26-09-1836', department: 'Gen Surgery', room: 'Room 02', counter: 'Gen Surgery', consultant: 'DR. HAMZA', date: '2026-09-13', time: '10:44', callTime: '11:30', serveTime: '11:31', completeTime: '11:50', status: 'completed', priority: 'NORMAL' },
  { id: 18, tokenNo: 'GS-009', mrNo: '2026/000033', name: 'SHAHID', opdNo: 'O-26-09-1840', department: 'Gen Surgery', room: 'Room 02', counter: 'Gen Surgery', consultant: 'DR. HAMZA', date: '2026-09-14', time: '09:20', callTime: '09:30', serveTime: '', completeTime: '', status: 'skipped', priority: 'NORMAL' },
  { id: 19, tokenNo: 'GS-010', mrNo: '2026/000034', name: 'WAQAS', opdNo: 'O-26-09-1844', department: 'Gen Surgery', room: 'Room 02', counter: 'Gen Surgery', consultant: 'DR. HAMZA', date: '2026-09-14', time: '09:35', callTime: '09:45', serveTime: '', completeTime: '', status: 'skipped', priority: 'NORMAL' },
  { id: 20, tokenNo: 'GS-011', mrNo: '2026/000035', name: 'ADEEL', opdNo: 'O-26-09-1849', department: 'Gen Surgery', room: 'Room 02', counter: 'Gen Surgery', consultant: 'DR. HAMZA', date: '2026-09-14', time: '09:50', callTime: '10:00', serveTime: '', completeTime: '', status: 'skipped', priority: 'NORMAL' },
  { id: 21, tokenNo: 'GS-012', mrNo: '2026/000036', name: 'JUNAID', opdNo: 'O-26-09-1853', department: 'Gen Surgery', room: 'Room 02', counter: 'Gen Surgery', consultant: 'DR. HAMZA', date: '2026-09-14', time: '10:05', callTime: '10:15', serveTime: '', completeTime: '', status: 'skipped', priority: 'NORMAL' },
  { id: 22, tokenNo: 'GM-001', mrNo: '2026/000037', name: 'ARSALAN', opdNo: 'O-26-09-1860', department: 'General Medicine', room: 'Room 05', counter: 'General Medicine', consultant: 'DR. SARA', date: '2026-09-15', time: '09:10', callTime: '09:20', serveTime: '', completeTime: '', status: 'called', priority: 'NORMAL' },
  { id: 23, tokenNo: 'GM-002', mrNo: '2026/000038', name: 'AYESHA', opdNo: 'O-26-09-1862', department: 'General Medicine', room: '', counter: '', consultant: 'DR. SARA', date: '2026-09-15', time: '09:25', callTime: '', serveTime: '', completeTime: '', status: 'waiting', priority: 'NORMAL' },
  { id: 24, tokenNo: 'NS-001', mrNo: '2026/000039', name: 'FARHAN', opdNo: 'O-26-09-1870', department: 'Neurosurgery', room: 'Room 03', counter: 'Neurosurgery', consultant: 'DR. KHAN', date: '2026-09-16', time: '11:00', callTime: '11:12', serveTime: '', completeTime: '', status: 'called', priority: 'NORMAL' },
  { id: 25, tokenNo: 'NS-002', mrNo: '2026/000040', name: 'SANA', opdNo: 'O-26-09-1873', department: 'Neurosurgery', room: '', counter: '', consultant: 'DR. KHAN', date: '2026-09-16', time: '11:15', callTime: '', serveTime: '', completeTime: '', status: 'waiting', priority: 'NORMAL' },
  { id: 26, tokenNo: 'OR-001', mrNo: '2026/000041', name: 'TALHA', opdNo: 'O-26-09-1880', department: 'Othopaedic', room: 'Room 04', counter: 'Orthopaedic', consultant: 'DR. AHMED', date: '2026-09-17', time: '12:00', callTime: '12:10', serveTime: '', completeTime: '', status: 'called', priority: 'NORMAL' },
  { id: 27, tokenNo: 'OR-002', mrNo: '2026/000042', name: 'MARIAM', opdNo: 'O-26-09-1882', department: 'Othopaedic', room: '', counter: '', consultant: 'DR. AHMED', date: '2026-09-17', time: '12:05', callTime: '', serveTime: '', completeTime: '', status: 'waiting', priority: 'NORMAL' },
  { id: 28, tokenNo: 'GM-003', mrNo: '2026/000043', name: 'OWAIS', opdNo: 'O-26-09-1890', department: 'General Medicine', room: 'Room 05', counter: 'General Medicine', consultant: 'DR. SARA', date: '2026-09-18', time: '10:00', callTime: '10:12', serveTime: '', completeTime: '', status: 'called', priority: 'NORMAL' },
  { id: 29, tokenNo: 'EN-001', mrNo: '2026/000044', name: 'HIRA', opdNo: 'O-26-09-1895', department: 'E.N.T', room: '', counter: '', consultant: 'DR. NADIA', date: '2026-09-18', time: '10:20', callTime: '', serveTime: '', completeTime: '', status: 'waiting', priority: 'NORMAL' },
  { id: 30, tokenNo: 'DM-001', mrNo: '2026/000045', name: 'SAAD', opdNo: 'O-26-09-1899', department: 'Dermatology', room: '', counter: '', consultant: 'DR. AMNA', date: '2026-09-19', time: '11:40', callTime: '', serveTime: '', completeTime: '', status: 'waiting', priority: 'NORMAL' },
  { id: 31, tokenNo: 'T-003', mrNo: '2026/000046', name: 'NOMAN', opdNo: 'O-26-09-1905', department: 'Physiotherapy', room: 'Room 01', counter: 'Physiotherapy Counter', consultant: 'ABDULLAH', date: '2026-09-19', time: '12:15', callTime: '12:30', serveTime: '', completeTime: '', status: 'called', priority: 'NORMAL' },
    /* today's tokens (show in Queue Management and the Console) */
  { id: 32, tokenNo: 'GM-001', mrNo: '2026/000050', name: 'ZAINAB', opdNo: 'O-26-10-0490', department: 'General Medicine', room: 'Room 05', counter: 'General Medicine', consultant: 'DR. SARA', date: TODAY, time: '08:30', callTime: '08:40', serveTime: '08:41', completeTime: '08:55', status: 'completed', priority: 'NORMAL' },
  { id: 33, tokenNo: 'GS-001', mrNo: '2026/000051', name: 'KASHIF', opdNo: 'O-26-10-0495', department: 'Gen Surgery', room: 'Room 02', counter: 'Gen Surgery', consultant: 'DR. HAMZA', date: TODAY, time: '08:50', callTime: '09:00', serveTime: '09:02', completeTime: '', status: 'serving', priority: 'NORMAL' },
  { id: 34, tokenNo: 'T-001', mrNo: '2026/000052', name: 'SAIMA', opdNo: 'O-26-10-0498', department: 'Physiotherapy', room: 'Room 01', counter: 'Physiotherapy Counter', consultant: 'ABDULLAH', date: TODAY, time: '09:05', callTime: '09:20', serveTime: '', completeTime: '', status: 'called', priority: 'NORMAL' },
  { id: 35, tokenNo: 'OR-001', mrNo: '2026/000047', name: 'ALI RAZA', opdNo: 'O-26-10-0501', department: 'Othopaedic', room: '', counter: '', consultant: 'DR. AHMED', date: TODAY, time: '09:15', callTime: '', serveTime: '', completeTime: '', status: 'waiting', priority: 'NORMAL' },
  { id: 36, tokenNo: 'OR-002', mrNo: '2026/000048', name: 'FATIMA', opdNo: 'O-26-10-0504', department: 'Othopaedic', room: '', counter: '', consultant: 'DR. AHMED', date: TODAY, time: '09:32', callTime: '', serveTime: '', completeTime: '', status: 'waiting', priority: 'NORMAL' },
  { id: 37, tokenNo: 'OR-003', mrNo: '2026/000049', name: 'HAMID', opdNo: 'O-26-10-0510', department: 'Othopaedic', room: '', counter: '', consultant: 'DR. AHMED', date: TODAY, time: '09:48', callTime: '', serveTime: '', completeTime: '', status: 'waiting', priority: 'NORMAL' },
]


const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  clipboard: ['M9 4h6v3H9z', 'M7 5H5v16h14V5h-2', 'M9 12h6', 'M9 16h6'],
  userPlus: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M19 8v6', 'M16 11h6'],
  download: ['M12 4v11', 'M7 10l5 5 5-5', 'M5 20h14'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  ticket: ['M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v8a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2z', 'M9 6v12'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  megaphone: ['M3 10v4h4l7 4V6L7 10z', 'M17 9a4 4 0 0 1 0 6', 'M7 14l1 5h2'],
  doctor: ['M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0', 'M12 15v4', 'M10 17h4'],
  check: ['M5 12l5 5L20 7'],
  forward: ['M4 6l7 6-7 6z', 'M13 6l7 6-7 6z'],
  list: ['M6 3h12v18H6z', 'M9 8h6', 'M9 12h6', 'M9 16h4'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  pause: ['M8 5v14', 'M16 5v14'],
  undo: ['M9 14L4 9l5-5', 'M4 9h11a5 5 0 0 1 0 10h-3'],
  monitor: ['M3 4h18v12H3z', 'M8 20h8', 'M12 16v4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  chevLeft: ['M15 6l-6 6 6 6'],
  chevRight: ['M9 6l6 6-6 6'],
  question: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14', 'M12 17h.01'],
}

export { PAGE, BUTTONS, OPD_PATH, CONSOLE_PATH, FILTERS, DEPARTMENTS, STATUSES, STATS, TABLE, ACTIONS, CONFIRM, DETAIL, EXPORT, TOAST, TOKEN_STORE, RECORDS, ICONS }
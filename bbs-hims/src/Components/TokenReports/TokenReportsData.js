const PAGE = {
  eyebrow: 'E.H.I.M.S · PATIENT TOKEN SYSTEM · TOKEN REPORTS',
  title: 'Token Reports',
  subtitle: 'Analyze patient token statistics, queue performance and departmental efficiency',
}

/* Tokens issued (all departments) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FILTERS = {
  from: 'From Date',
  to: 'To Date',
  department: 'Department',
  allDepartments: 'All Departments',
  consultant: 'Consultant',
  allConsultants: 'All Consultants',
  counter: 'Counter',
  allCounters: 'All Counters',
  status: 'Status',
  allStatus: 'All Status',
  priority: 'Priority Type',
  allPriorities: 'All Types',
  search: 'Search',
  searchHint: 'Enter MR No / Patient Name / Token No / OPD No',
  view: 'View Report',
}

const PRIORITIES = ['Normal', 'Priority', 'Emergency', 'Senior', 'Disabled', 'Pregnant']

/* Extra consultants shown in the Consultant list (doctors from Token Configuration are added after these) */
const CONSULTANT_EXTRA = ['SELF', 'OPD Consultation']

/* Six count boxes */
const STATS = [
  { key: 'total', label: 'Total Tokens Issued', note: 'Selected filters', icon: 'users' },
  { key: 'served', label: 'Tokens Served', note: 'Completed service', icon: 'check' },
  { key: 'skipped', label: 'Tokens Skipped', note: 'Skipped queue', icon: 'forward' },
  { key: 'wait', label: 'Average Wait Time', note: 'Issue to call', icon: 'clock' },
  { key: 'service', label: 'Average Service Time', note: 'Serving to complete', icon: 'timer' },
  { key: 'peak', label: 'Peak Hour', note: '{n} tokens', icon: 'chart' },
]

const CHARTS = {
  deptTitle: 'Tokens by Department',
  deptNote: 'Issued vs Completed',
  deptEmpty: 'No department data',
  hourTitle: 'Hourly Queue Trend',
  hourEmpty: 'No hourly queue data',
  issued: 'Issued',
  completed: 'Completed',
  tokensIssued: 'Tokens Issued',
  tokensServed: 'Tokens Served',
  unassigned: 'Unassigned',
}

const REPORT_BOX = {
  title: 'Department Wise Report',
  print: 'Print',
  pdf: 'Export PDF',
  excel: 'Export Excel',
  tabs: [
    { key: 'summary', label: 'Department Summary' },
    { key: 'detail', label: 'Token Detail' },
  ],
  summaryColumns: ['#', 'Department', 'Tokens Issued', 'Called', 'Completed', 'Skipped', 'Avg Wait', 'Avg Service', 'Efficiency %'],
  detailColumns: ['Date', 'Token', 'MR No', 'Patient', 'Department', 'Consultant', 'Counter / Room', 'Status', 'Priority', 'Wait', 'Service'],
  summaryEmpty: 'No department data found.',
  detailEmpty: 'No token detail found.',
  min: 'min',
}

/* ---------- PDF (Export PDF downloads it, Print opens it with the print box) ---------- */
const REPORT = {
  tabTitle: 'TOKEN_EXECUTIVE_REPORT',
  fileName: 'Token_Executive_Report_{from}_{to}.pdf',
  logo: ['BBS HEALTH', 'MATRIX'],
  company: 'BUSINESS BRAIN SYSTEM',
  branch: 'BBS-WORK',
  city: 'Karachi Pakistan',
  title: 'PATIENT TOKEN EXECUTIVE REPORT',
  to: 'to',
  printed: 'Printed:',
  printedBy: 'Printed By: HIMS',
  location: 'System / Location: 1 / 01',
  statusLabel: 'Status:',
  priorityLabel: 'Priority:',
  searchLabel: 'Search:',
  all: 'All',
  allPriority: 'All Priority Types',
  stats: [
    { key: 'total', label: 'Total Tokens' },
    { key: 'served', label: 'Tokens Served' },
    { key: 'skipped', label: 'Tokens Skipped' },
    { key: 'wait', label: 'Avg Wait' },
    { key: 'service', label: 'Avg Service' },
    { key: 'peak', label: 'Peak Hour' },
  ],
  deptChart: 'TOKENS BY DEPARTMENT',
  hourChart: 'HOURLY QUEUE TREND',
  summaryTitle: 'DEPARTMENT WISE SUMMARY',
  summaryColumns: ['#', 'Department', 'Issued', 'Called', 'Serving', 'Completed', 'Skipped', 'Avg Wait', 'Avg Service', 'Efficiency'],
  detailTitle: 'TOKEN DETAIL  |  {from} to {to}',
  detailColumns: ['#', 'Date', 'Token', 'MR No', 'Patient', 'Department', 'Consultant', 'Counter / Room', 'Priority', 'Status', 'Wait', 'Service'],
  empty: 'No records found for the selected filters.',
  page: 'Page {p} of {n}',
  popupBlocked: 'Please allow pop-ups to print the report',
}

/* PDF look (A4 landscape, sizes in points). Colours follow the theme */
const PDF = {
  format: 'a4',
  orientation: 'landscape',
  margin: 28,
  font: 'helvetica',
  colors: {
    navy: [22, 32, 46],
    coral: [194, 65, 12],
    coralSoft: [242, 162, 126],
    cream: [245, 241, 234],
    line: [217, 210, 197],
    tint: [253, 236, 227],
    stripe: [251, 248, 243],
    muted: [107, 100, 88],
    green: [21, 128, 61],
  },
}

/* ---------- Excel (CSV that opens in Excel) ---------- */
const EXCEL = {
  fileName: 'Token_Report_{from}_{to}.csv',
  summaryTitle: 'Department Wise Summary',
  detailTitle: 'Token Detail',
}

const TOAST = {
  pdf: 'Token report downloaded',
  excel: 'Token report exported',
  print: 'Token report opened for printing',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* Shared token list name (the same as Token Management, Queue Management, the Console and the Public Display) */
const TOKEN_STORE = 'hims_tokens'

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  users: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M17 4a3.5 3.5 0 0 1 0 7', 'M19 14a6 6 0 0 1 3 7'],
  check: ['M5 12l5 5L20 7'],
  forward: ['M4 6l7 6-7 6z', 'M13 6l7 6-7 6z'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  timer: ['M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', 'M12 9v4', 'M10 2h4', 'M18 6l1.5-1.5'],
  chart: ['M4 20V10', 'M10 20V4', 'M16 20v-7', 'M22 20H2'],
  bars: ['M4 6h10', 'M4 12h16', 'M4 18h7'],
  trend: ['M3 17l6-6 4 4 8-8', 'M15 7h6v6'],
  report: ['M6 3h9l4 4v14H6z', 'M9 12h7', 'M9 16h7', 'M9 8h3'],
  print: ['M7 9V3h10v6', 'M5 9h14a2 2 0 0 1 2 2v6h-4', 'M7 17H3v-6a2 2 0 0 1 2-2', 'M7 14h10v7H7z'],
  pdf: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h1.5a1.5 1.5 0 0 1 0 3H9v-3z', 'M9 16v2'],
  excel: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 12l5 6', 'M14 12l-5 6'],
}

export { PAGE, COUNTERS, FILTERS, PRIORITIES, CONSULTANT_EXTRA, STATS, CHARTS, REPORT_BOX, REPORT, PDF, EXCEL, TOAST, MONTHS, TOKEN_STORE, ICONS }
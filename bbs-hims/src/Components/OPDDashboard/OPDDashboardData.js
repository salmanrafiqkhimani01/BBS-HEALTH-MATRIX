/* O.P.D Dashboard (Dashboard > O.P.D Dashboard) */
const PAGE = {
  eyebrow: 'DASHBOARD · O.P.D',
  title: 'O.P.D Dashboard Record',
}

/* Header counters: O.P.D visits today / this month / this year */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FILTER_TEXT = {
  from: 'From Date',
  to: 'To Date',
  excel: 'Excel',
  generating: 'Generating...',
}

/* center: true = column text in the middle */
const GENDER = {
  title: 'Gender Wise Data',
  chartTitle: 'Gender Wise Chart',
  empty: 'No records found for this range.',
  columns: [
    { key: 'no', label: '#' },
    { key: 'name', label: 'Patient Name' },
    { key: 'mrNo', label: 'M.R.No' },
    { key: 'opdNo', label: 'O.P.D.No' },
    { key: 'address', label: 'Address' },
    { key: 'regDate', label: 'Reg Date' },
  ],
  summary: [
    { key: 'male', label: 'MALE' },
    { key: 'female', label: 'FEMALE' },
    { key: 'others', label: 'OTHERS' },
    { key: 'shemale', label: 'SHEMALE' },
    { key: 'total', label: 'TOTAL' },
  ],
  /* keys = which summary counts make each slice */
  chart: [
    { label: 'Male', color: '#1B2433', keys: ['male'] },
    { label: 'Female', color: '#C2410C', keys: ['female'] },
    { label: 'Others / Shemale', color: '#F59E0B', keys: ['others', 'shemale'] },
  ],
}

const REGISTRATION = {
  title: 'User Registration Performance',
  chartTitle: 'Registration Distribution',
  chartLabel: 'Registrations',
  empty: 'No data available.',
  columns: [
    { key: 'user', label: 'User Name' },
    { key: 'count', label: 'Count' },
    { key: 'perDay', label: 'Entries/Day' },
  ],
  summary: [
    { key: 'avgDay', label: 'AVG/DAY' },
    { key: 'totalReg', label: 'TOTAL REG' },
  ],
}

/* The charts of these three sections show the top 5 only */
const SERVICE = {
  title: 'Service Wise Statistics',
  chartTitle: 'Service Distribution',
  empty: 'No data available.',
  none: 'N/A',
  columns: [
    { key: 'service', label: 'Service Description' },
    { key: 'count', label: 'Total Count', center: true },
    { key: 'percent', label: 'Percentage', center: true },
  ],
  summary: [
    { key: 'top', label: 'TOP SERVICE' },
    { key: 'chronic', label: 'CHRONIC' },
    { key: 'acute', label: 'ACUTE' },
    { key: 'total', label: 'TOTAL CASES' },
  ],
}

const CONSULTANT = {
  title: 'Consultant Wise Patient Record',
  chartTitle: 'Consultant Distribution',
  chartLabel: 'Patients',
  empty: 'No data available.',
  none: 'N/A',
  columns: [
    { key: 'consultant', label: 'Consultant Name' },
    { key: 'count', label: 'Total Count', center: true },
    { key: 'percent', label: 'Percentage', center: true },
  ],
  summary: [
    { key: 'top', label: 'TOP CONSULTANT' },
    { key: 'total', label: 'TOTAL PATIENTS' },
  ],
}

const DEPARTMENT = {
  title: 'O.P.D Department Wise Patient Record',
  chartTitle: 'O.P.D Department Distribution',
  empty: 'No data available.',
  none: 'N/A',
  columns: [
    { key: 'department', label: 'Department Name' },
    { key: 'count', label: 'Total Count', center: true },
    { key: 'percent', label: 'Percentage', center: true },
  ],
  summary: [
    { key: 'top', label: 'TOP DEPARTMENT' },
    { key: 'total', label: 'TOTAL PATIENTS' },
  ],
}

/* Excel file name (the dates are added: OPD_Dashboard_23-Sep-2026_to_23-Nov-2026.xls) and the wait message */
const EXCEL = {
  fileName: 'OPD_Dashboard',
  title: 'Generating Report...',
  text: 'Please wait while we compile the dashboard data.',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* Chart colours (one per bar / slice, no blue) */
const COLORS = ['#1B2433', '#C2410C', '#16A34A', '#F59E0B', '#9A3412', '#65A30D', '#B45309', '#374151']

/* Backend: O.P.D visits and services for the chosen dates (?from=YYYY-MM-DD&to=YYYY-MM-DD) */
const API = { dashboard: '/api/opd-dashboard' }

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  download: ['M12 4v11', 'M7 10l5 5 5-5', 'M5 20h14'],
}

export { PAGE, COUNTERS, FILTER_TEXT, GENDER, REGISTRATION, SERVICE, CONSULTANT, DEPARTMENT, EXCEL, MONTHS, COLORS, API, ICONS }
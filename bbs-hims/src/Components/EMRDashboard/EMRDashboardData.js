/* E.M.R Dashboard (Dashboard > E.R Dashboard) */
const PAGE = {
  eyebrow: 'DASHBOARD · E.M.R',
  title: 'E.M.R Dashboard Record',
}

/* Header counters: patients registered today / this month / this year */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FILTER_TEXT = {
  from: 'From Date',
  to: 'To Date',
  excel: 'Excel',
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
  chart: [
    { label: 'Male', color: '#1B2433' },
    { label: 'Female', color: '#C2410C' },
    { label: 'Others', color: '#F59E0B' },
  ],
}

const REGISTRATION = {
  title: 'User Registration Performance',
  chartTitle: 'Registration Distribution',
  chartLabel: 'Registrations',
  color: '#C2410C',
  empty: 'No data available.',
  columns: [
    { key: 'user', label: 'User Name' },
    { key: 'count', label: 'Count' },
    { key: 'perDay', label: 'Entries/Day' },
  ],
  summary: [
    { key: 'admissions', label: 'ADMISSIONS' },
    { key: 'mlCases', label: 'ML CASES' },
    { key: 'avgDay', label: 'AVG/DAY' },
    { key: 'totalReg', label: 'TOTAL REG' },
  ],
}

const COMPLAIN = {
  title: 'Complain Wise Statistics',
  chartTitle: 'Complain Distribution',
  empty: 'No data available.',
  none: 'N/A',
  columns: [
    { key: 'complain', label: 'Complain Description' },
    { key: 'count', label: 'Total Count', center: true },
    { key: 'percent', label: 'Percentage', center: true },
  ],
  summary: [
    { key: 'top', label: 'TOP COMPLAIN' },
    { key: 'chronic', label: 'CHRONIC' },
    { key: 'acute', label: 'ACUTE' },
    { key: 'total', label: 'TOTAL CASES' },
  ],
  colors: ['#16A34A', '#F59E0B', '#C2410C', '#1B2433', '#9A3412', '#65A30D'],
}

const DEATH = {
  title: 'Death Count Statistics (By Doctor)',
  chartTitle: 'Death Distribution',
  empty: 'No records found.',
  none: 'N/A',
  columns: [
    { key: 'mrNo', label: 'MR No.' },
    { key: 'patient', label: 'Patient' },
    { key: 'relative', label: 'Relative' },
    { key: 'doctor', label: 'Doctor' },
    { key: 'certNo', label: 'Cert #' },
  ],
  summary: [
    { key: 'top', label: 'TOP DOCTOR' },
    { key: 'total', label: 'TOTAL DEATHS' },
    { key: 'certificates', label: 'TOTAL CERTIFICATES' },
    { key: 'avgDay', label: 'AVG/DAY' },
  ],
  colors: ['#C2410C', '#1B2433', '#F59E0B', '#16A34A', '#9A3412'],
}

/* Excel file name (date and time are added: EMR_Dashboard_23-Nov-2026_12-11_PM.xls) */
const EXCEL = { fileName: 'EMR_Dashboard' }

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* Backend: E.R registrations, complaints and deaths for the chosen dates (?from=YYYY-MM-DD&to=YYYY-MM-DD) */
const API = { dashboard: '/api/er-dashboard' }

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  download: ['M12 4v11', 'M7 10l5 5 5-5', 'M5 20h14'],
}

export { PAGE, COUNTERS, FILTER_TEXT, GENDER, REGISTRATION, COMPLAIN, DEATH, EXCEL, MONTHS, API, ICONS }
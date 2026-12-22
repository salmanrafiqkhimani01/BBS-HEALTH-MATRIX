/* Physiotherapy Dashboard (Dashboard > Physiotherapy Dashboard) */
const PAGE = {
  eyebrow: 'DASHBOARD · PHYSIOTHERAPY',
  title: 'Physiotherapy Dashboard Record',
}

/* Header counters: physiotherapy visits today / this month / this year */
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

const GENDER = {
  title: 'Gender Wise Data',
  chartTitle: 'Gender Wise Chart',
  empty: 'No data found',
  columns: [
    { key: 'no', label: '#' },
    { key: 'name', label: 'Patient Name' },
    { key: 'mrNo', label: 'M.R.No' },
    { key: 'opdNo', label: 'O.P.D No' },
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
    { label: 'Others', color: '#F59E0B', keys: ['others', 'shemale'] },
  ],
}

const AGE = {
  title: 'Age Wise Data',
  chartTitle: 'Age Wise Chart',
  empty: 'No data found',
  columns: [
    { key: 'no', label: '#' },
    { key: 'name', label: 'Patient Name' },
    { key: 'mrNo', label: 'M.R.No' },
    { key: 'opdNo', label: 'O.P.D No' },
    { key: 'age', label: 'Age' },
    { key: 'regDate', label: 'Reg Date' },
  ],
  /* Age groups (min and max years, both included) */
  groups: [
    { key: 'g1', label: '1-18', min: 1, max: 18, color: '#1B2433' },
    { key: 'g2', label: '19-35', min: 19, max: 35, color: '#16A34A' },
    { key: 'g3', label: '36-55', min: 36, max: 55, color: '#F59E0B' },
    { key: 'g4', label: '55+', min: 56, max: 200, color: '#C2410C' },
  ],
  summary: [
    { key: 'g1', label: '1-18' },
    { key: 'g2', label: '19-35' },
    { key: 'g3', label: '36-55' },
    { key: 'g4', label: '55+' },
    { key: 'total', label: 'TOTAL' },
  ],
}

const SERVICE = {
  title: 'Service Wise Data',
  chartTitle: 'Service Wise Chart',
  chartLabel: 'Services',
  empty: 'No data found',
  columns: [
    { key: 'no', label: '#' },
    { key: 'name', label: 'Patient Name' },
    { key: 'mrNo', label: 'M.R.No' },
    { key: 'opdNo', label: 'O.P.D No' },
    { key: 'service', label: 'Service Description' },
    { key: 'regDate', label: 'Reg Date' },
  ],
  summary: [{ key: 'total', label: 'TOTAL SERVICE RECORDS' }],
}

/* Excel file name (the dates are added: Physio_Dashboard_23-Apr-2026_to_23-Nov-2026.xls) and the wait message */
const EXCEL = {
  fileName: 'Physio_Dashboard',
  title: 'Generating Report...',
  text: 'Please wait while we compile the dashboard data.',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* Bar colours (one per bar, no blue) */
const COLORS = ['#1B2433', '#C2410C', '#16A34A', '#F59E0B', '#9A3412', '#65A30D', '#B45309', '#374151']

/* Backend: physiotherapy entries and services for the chosen dates (?from=YYYY-MM-DD&to=YYYY-MM-DD) */
const API = { dashboard: '/api/physio-dashboard' }

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  download: ['M12 4v11', 'M7 10l5 5 5-5', 'M5 20h14'],
}

export { PAGE, COUNTERS, FILTER_TEXT, GENDER, AGE, SERVICE, EXCEL, MONTHS, COLORS, API, ICONS }
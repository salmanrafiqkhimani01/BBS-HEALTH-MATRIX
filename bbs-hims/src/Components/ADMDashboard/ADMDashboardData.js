/* A.D.M Dashboard (Dashboard > A.D.M Dashboard) */
const PAGE = {
  eyebrow: 'DASHBOARD · A.D.M',
  title: 'A.D.M Dashboard Record',
}

/* Header counters: admissions today / this month / this year */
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
const ADMISSION = {
  title: 'Patient Admission Records',
  chartTitle: 'Gender-Wise Admissions',
  empty: 'No admission records found.',
  /* Shown when the patient is not discharged yet */
  noDischarge: '—',
  columns: [
    { key: 'no', label: '#' },
    { key: 'name', label: 'Patient Name' },
    { key: 'gender', label: 'Gender' },
    { key: 'ipdNo', label: 'IPD No.' },
    { key: 'mrNo', label: 'MR No.' },
    { key: 'admitDate', label: 'Admission Date' },
    { key: 'dischargeDate', label: 'Discharge Date' },
    { key: 'ward', label: 'Ward/Room' },
    { key: 'bed', label: 'Bed' },
    { key: 'user', label: 'User' },
  ],
  summary: [
    { key: 'male', label: 'MALE' },
    { key: 'female', label: 'FEMALE' },
    { key: 'shemale', label: 'SHEMALE' },
    { key: 'others', label: 'OTHERS' },
    { key: 'total', label: 'TOTAL' },
  ],
  chart: [
    { label: 'Male', color: '#1B2433' },
    { label: 'Female', color: '#C2410C' },
    { label: 'Shemale', color: '#16A34A' },
    { label: 'Others', color: '#F59E0B' },
  ],
}

const ENTRY = {
  title: 'User Entry Performance',
  chartTitle: 'User-Wise Entries',
  chartLabel: 'User Entries',
  empty: 'No user entry records found.',
  none: 'N/A',
  columns: [
    { key: 'user', label: 'User Name' },
    { key: 'entries', label: 'Entries', center: true },
    { key: 'avgDay', label: 'Average/Day', center: true },
    { key: 'percent', label: 'Percentage', center: true },
  ],
  summary: [
    { key: 'top', label: 'TOP USER' },
    { key: 'users', label: 'TOTAL USERS' },
    { key: 'entries', label: 'TOTAL ENTRIES' },
    { key: 'avgDay', label: 'AVERAGE/DAY' },
  ],
}

const WARD = {
  title: 'Ward and Bed-Wise Admissions',
  chartTitle: 'Top Ward and Bed Entries',
  chartLabel: 'Admissions',
  /* The chart shows only the top 10 ward / bed groups */
  chartTop: 10,
  empty: 'No ward and bed records found.',
  none: 'N/A',
  columns: [
    { key: 'ward', label: 'Ward/Room' },
    { key: 'bed', label: 'Bed' },
    { key: 'entries', label: 'Entries', center: true },
    { key: 'percent', label: 'Percentage', center: true },
  ],
  summary: [
    { key: 'topWard', label: 'TOP WARD' },
    { key: 'topBed', label: 'TOP BED' },
    { key: 'groups', label: 'WARD/BED GROUPS' },
    { key: 'total', label: 'TOTAL ENTRIES' },
  ],
}

const ML = {
  title: 'ML Number-Wise Records',
  chartTitle: 'ML Cases by User',
  chartLabel: 'ML Cases',
  empty: 'No ML-number records found.',
  none: 'N/A',
  columns: [
    { key: 'no', label: '#' },
    { key: 'patient', label: 'Patient' },
    { key: 'mrNo', label: 'MR No.' },
    { key: 'ipdNo', label: 'IPD No.' },
    { key: 'mlNo', label: 'ML No.' },
    { key: 'admitDate', label: 'Admission Date' },
    { key: 'user', label: 'User' },
  ],
  summary: [
    { key: 'total', label: 'TOTAL ML CASES' },
    { key: 'users', label: 'ML USERS' },
    { key: 'top', label: 'TOP ML USER' },
  ],
}

/* Excel file name (the dates are added: ADM_Dashboard_23-Sep-2026_to_23-Nov-2026.xls) and the wait message */
const EXCEL = {
  fileName: 'ADM_Dashboard',
  title: 'Generating ADM Report...',
  text: 'Please wait while the Excel file is prepared.',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* Bar colours (one per bar, no blue) */
const COLORS = ['#C2410C', '#1B2433', '#16A34A', '#F59E0B', '#9A3412', '#65A30D', '#B45309', '#374151', '#DC2626', '#78716C']

/* Backend: admissions for the chosen dates (?from=YYYY-MM-DD&to=YYYY-MM-DD) */
const API = { dashboard: '/api/adm-dashboard' }

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  download: ['M12 4v11', 'M7 10l5 5 5-5', 'M5 20h14'],
}

export { PAGE, COUNTERS, FILTER_TEXT, ADMISSION, ENTRY, WARD, ML, EXCEL, MONTHS, COLORS, API, ICONS }
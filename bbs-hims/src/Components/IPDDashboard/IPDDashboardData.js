/* I.P.D Dashboard (Dashboard > I.P.D Dashboard: monthly performance) */
const PAGE = {
  eyebrow: 'DASHBOARD · I.P.D',
  title: 'I.P.D Monthly Performance Dashboard',
}

/* Header counters: admissions today / this month / this year (for the chosen category) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FILTER_TEXT = {
  title: 'Comparison Filters',
  category: 'Patient Category',
  current: 'CURRENT PERIOD',
  previous: 'PREVIOUS',
  change: 'CHANGE',
  /* key = name in the dates state */
  dates: [
    { key: 'p1From', label: 'Period 1 From' },
    { key: 'p1To', label: 'Period 1 To' },
    { key: 'p2From', label: 'Period 2 From' },
    { key: 'p2To', label: 'Period 2 To' },
  ],
}

/* Patient category buttons (E - Emergency is chosen when the page opens) */
const CATEGORIES = [
  { code: 'I', label: 'I - Private' },
  { code: 'E', label: 'E - Emergency' },
  { code: 'W', label: 'W - Welfare' },
]

/* Stat cards. Admissions are counted by admit date; discharge: true = counted by discharge date;
   flag = only admissions with this flag from the backend (Discharged has none: every discharge) */
const STATS = [
  { key: 'admissions', label: 'Admissions' },
  { key: 'discharged', label: 'Discharged', discharge: true },
  { key: 'expired', label: 'Expired', discharge: true, flag: 'expired' },
  { key: 'referred', label: 'Referred', discharge: true, flag: 'referred' },
  { key: 'lama', label: 'LAMA', discharge: true, flag: 'lama' },
  { key: 'dor', label: 'DOR', discharge: true, flag: 'dor' },
]

const COMPARISON = {
  title: 'Performance Comparison',
  note: 'Period 1 vs Period 2',
  series: [
    { key: 'p1', label: 'Period 1', color: '#1B2433' },
    { key: 'p2', label: 'Period 2', color: '#C2410C' },
  ],
}

const DEPARTMENTS = {
  title: 'Top Departments',
  empty: 'No department admission data found.',
  /* How many departments the chart shows (like the old site) */
  top: 8,
}

const CONSULTANTS = {
  title: 'Top 3 Consultants by Admissions',
  empty: 'No consultant admission data found.',
  admissions: 'Admissions',
  previous: 'Previous period:',
  top: 3,
}

/* field = date counted per day (Discharges = every discharge, like the old site) */
const TREND = {
  title: 'Daily Admission and Discharge Trend',
  series: [
    { key: 'admissions', label: 'Admissions', color: '#C2410C', field: 'admitDate' },
    { key: 'discharges', label: 'Discharges', color: '#16A34A', field: 'dischargeDate' },
  ],
}

/* Popup messages (warning = !) */
const MSG = {
  datesRequired: { type: 'warning', title: 'Dates Required', text: 'Select both comparison date ranges.' },
  invalidP1: { type: 'warning', title: 'Invalid Period 1', text: 'Period 1 From Date cannot be greater than To Date.' },
  invalidP2: { type: 'warning', title: 'Invalid Period 2', text: 'Period 2 From Date cannot be greater than To Date.' },
}

const POPUP = { ok: 'OK' }

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* Backend: admissions for the four dates (?p1From=&p1To=&p2From=&p2To=, all YYYY-MM-DD) */
const API = { dashboard: '/api/ipd-dashboard' }

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  admissions: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z'],
  discharged: ['M9 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M4 21v-6a5 5 0 0 1 10 0', 'M15 17l2 2 4-4'],
  expired: ['M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z', 'M7 12h3l1-2 2 4 1-2h3'],
  referred: ['M4 8h14', 'M14 4l4 4-4 4', 'M20 16H6', 'M10 12l-4 4 4 4'],
  lama: ['M13 4a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', 'M9 21l3-6 3 3v3', 'M7 12l3-4 4 1 3 3', 'M12 15l-1-5'],
  dor: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  up: ['M12 19V5', 'M6 11l6-6 6 6'],
  down: ['M12 5v14', 'M6 13l6 6 6-6'],
  same: ['M5 12h14'],
  warning: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
}

export { PAGE, COUNTERS, FILTER_TEXT, CATEGORIES, STATS, COMPARISON, DEPARTMENTS, CONSULTANTS, TREND, MSG, POPUP, MONTHS, API, ICONS }
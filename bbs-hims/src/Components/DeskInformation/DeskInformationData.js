const PAGE = {
  eyebrow: 'E.H.I.M.S · I.P.D REPORTS · DESK INFORMATION',
  title: 'Desk Info Record',
}

/* Admitted patients of the selected type */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Type switch (key = record type, 'all' shows every record) */
const TYPES = [
  { key: 'all', label: 'ALL', icon: 'list' },
  { key: 'ipd', label: 'IPD', icon: 'user' },
  { key: 'emergency', label: 'EMERGENCY', icon: 'ambulance' },
  { key: 'welfare', label: 'WELFARE', icon: 'hand' },
]

const FILTER_TITLE = 'Patient Type'

const FIELDS = [
  { name: 'fromDate', label: 'From Date' },
  { name: 'toDate', label: 'To Date' },
]

const SEARCH_LABEL = 'Search'

const TABLE = {
  columns: [
    { key: 'ipdNo', label: 'I.P.D No', mono: true },
    { key: 'mrNo', label: 'M.R.No', mono: true },
    { key: 'name', label: 'Patient Name', strong: true },
    { key: 'relative', label: 'Relative Name' },
    { key: 'doa', label: 'D.O.A', dateTime: true },
    { key: 'panel', label: 'Panel Name' },
    { key: 'ward', label: 'Ward Name' },
    { key: 'bed', label: 'Bed Name', mono: true },
  ],
  empty: 'No records found for the selected filters.',
  showing: (from, to, total) => `Showing ${from}–${to} of ${total} records`,
  showingNone: 'Showing 0 of 0 records',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample admissions (date = days from today). First two rows as on the old site ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, type: 'ipd', ipdNo: 'I-2026/000007', mrNo: '2026/000110', name: 'Mr. UZAIR KHAN', relative: 'S/O ARIF KHAN', panel: '', ward: 'Gynea and Obstetrics', bed: '', date: daysAgo(0), time: '12:31' },
  { id: 2, type: 'ipd', ipdNo: 'I-2026/000008', mrNo: '2026/000106', name: 'Mr. HUSAIN', relative: 'S/O KHAN', panel: '', ward: 'Gynea and Obstetrics', bed: '', date: daysAgo(0), time: '13:17' },
  { id: 3, type: 'emergency', ipdNo: 'I-2026/000010', mrNo: '2026/000090', name: 'Mr. BILAL AHMED', relative: 'S/O AHMED RAZA', panel: 'ER Patient', ward: 'Emergency', bed: 'ER-03', date: daysAgo(1), time: '23:10' },
  { id: 4, type: 'welfare', ipdNo: 'I-2026/000005', mrNo: '2026/000070', name: 'Mrs. NASREEN BEGUM', relative: 'W/O ALLAH DITTA', panel: 'HOSPITAL PATIENT', ward: 'Medical Ward', bed: 'MW-09', date: daysAgo(3), time: '09:15' },
  { id: 5, type: 'ipd', ipdNo: 'I-2026/000006', mrNo: '2026/000088', name: 'Mr. ABDUL REHMAN', relative: 'S/O ABDUL KARIM', panel: 'EFU Fazal', ward: 'CCU', bed: 'CCU-01', date: daysAgo(4), time: '08:30' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  ambulance: ['M3 7h11v9H3z', 'M14 10h4l3 3v3h-7', 'M7 18a2 2 0 1 0 0 .01', 'M17 18a2 2 0 1 0 0 .01', 'M8.5 9.5v4', 'M6.5 11.5h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20l4-4h5l4-3', 'M16 13l3-1 2 2-6 6H7'],
}

export { PAGE, COUNTERS, TYPES, FILTER_TITLE, FIELDS, SEARCH_LABEL, TABLE, MONTHS, RECORDS, ICONS }
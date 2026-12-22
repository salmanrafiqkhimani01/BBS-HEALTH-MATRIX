const PAGE = {
  eyebrow: 'E.H.I.M.S · RADIOLOGY · RADIOLOGY PENDING',
  title: 'Radiology Pending Report',
}

/* Pending radiology tests of the selected type */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* O.P.D / I.P.D switch (two wide buttons like the old site) */
const TYPES = [
  { key: 'opd', label: 'O.P.D', icon: 'user', noLabel: 'O.P.D No' },
  { key: 'ipd', label: 'I.P.D', icon: 'bed', noLabel: 'I.P.D No' },
]

/* noLabel of the selected type is used for the 'patientNo' column */
const TABLE = {
  columns: [
    { key: 'tkNo', label: 'TK No', mono: true },
    { key: 'mrNo', label: 'M.R. No', mono: true },
    { key: 'patientNo', label: '', mono: true },
    { key: 'name', label: 'Patient Name', strong: true },
    { key: 'age', label: 'Age' },
    { key: 'relative', label: 'Relative' },
    { key: 'service', label: 'Service Name', pill: true },
    { key: 'dateTime', label: 'Date & Time', mono: true },
    { key: 'action', label: 'Action' },
  ],
  empty: 'No pending records found.',
  view: 'View',
}

/* Page opened by View */
const REPORTING_PATH = '/ehims/radiology-report-entry'

/* ---------- Sample pending tests (date = yyyy-mm-dd, time = HH:MM, '' = not given) ---------- */
const RECORDS = [
  { id: 1, type: 'ipd', tkNo: 'RAD-000002-01', mrNo: '2026/000001', patientNo: 'I-2026/000001', name: 'UXAIR KHAN', title: 'Mr.', relation: 'S/O', relative: 'ARIF KHAN', age: '22 YEARS', phone: '03215648978', cnic: '89789-4561321-8', service: 'Knee X-Ray', date: '2026-08-17', time: '16:40' },
  { id: 2, type: 'ipd', tkNo: 'RAD-000001-01', mrNo: '2026/002207', patientNo: 'I-2026/000002', name: '', title: '', relation: '', relative: '', age: '', phone: '', cnic: '', service: 'Knee X-Ray', date: '2026-07-16', time: '16:56' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11a1.5 1.5 0 1 0 0 .01'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
}

export { PAGE, COUNTERS, TYPES, TABLE, REPORTING_PATH, RECORDS, ICONS }
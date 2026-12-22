const PAGE = {
  eyebrow: 'E.H.I.M.S · RADIOLOGY · RADIOLOGY APPOINTMENT',
  title: 'Appointment List',
}

/* Pending appointments of the selected type */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* O.P.D / I.P.D switch */
const TYPES = [
  { key: 'opd', label: 'O.P.D', icon: 'user', noLabel: 'O.P.D No' },
  { key: 'ipd', label: 'I.P.D', icon: 'bed', noLabel: 'I.P.D No' },
]

const FILTERS = {
  from: 'From Date',
  to: 'To Date',
  search: 'Search',
  searchHint: 'Name, M.R. No, patient no or service',
}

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
    { key: 'history', label: 'History' },
  ],
  empty: 'No pending records found.',
  approve: 'Approve',
  history: 'History',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* Patient History popup */
const HISTORY_MODAL = {
  title: 'Patient History',
  patientNo: 'Patient No',
  history: 'History',
  placeholder: 'Enter patient history...',
  close: 'Close',
  submit: 'Submit',
}

/* Message boxes. {no} is replaced with the appointment number */
const DIALOG_TEXT = {
  requiredTitle: 'Required',
  requiredMsg: 'Please enter patient history.',
  savedTitle: 'Saved',
  savedMsg: 'Patient history saved successfully.',
  confirmTitle: 'Confirm Approval',
  confirmMsg: 'Are you sure you want to approve Appointment #{no}?',
  yes: 'Yes, approve it!',
  cancel: 'Cancel',
  approvedTitle: 'Approved!',
  approvedMsg: 'Appointment approved successfully.',
  ok: 'OK',
}

/* ---------- Sample appointments (date = yyyy-mm-dd, time = HH:MM, '' = not given) ---------- */
const RECORDS = [
  { id: 1, type: 'opd', tkNo: '1', mrNo: '2026/000066', patientNo: 'O-26-09-3689', name: 'WQEWQE', age: '', relative: 'EREWREW', service: 'Barium X-Ray', date: '2026-09-22', time: '17:01' },
  { id: 2, type: 'opd', tkNo: '2', mrNo: '2026/000061', patientNo: 'O-26-09-2897', name: 'kjgjgj', age: '55', relative: 'kjnk', service: 'Barium X-Ray', date: '2026-09-18', time: '05:45' },
  { id: 3, type: 'opd', tkNo: '1', mrNo: '2026/000060', patientNo: 'O-26-09-2895', name: 'mobile', age: '25', relative: 'update', service: 'Ultrasound Axilla', date: '2026-09-18', time: '' },
  { id: 4, type: 'opd', tkNo: '1', mrNo: '2026/000059', patientNo: 'O-26-09-2894', name: 'adsadsad', age: '', relative: 'dsadsdsad', service: 'Barium X-Ray', date: '2026-09-18', time: '' },
  { id: 5, type: 'opd', tkNo: '4', mrNo: '2026/000053', patientNo: 'O-26-09-2834', name: 'ABCDEF', age: '', relative: 'ERFDEWS', service: 'MRI Cervical Spine Plain', date: '2026-09-24', time: '12:56' },
  { id: 6, type: 'opd', tkNo: '2', mrNo: '2026/000053', patientNo: 'O-26-09-2833', name: 'ABCDEF', age: '', relative: 'ERFDEWS', service: 'MRI Brain Plain Contrast', date: '2026-09-24', time: '14:51' },
  { id: 7, type: 'opd', tkNo: '3', mrNo: '2026/000052', patientNo: 'O-26-09-2822', name: 'UXAIR KHAN', age: '22', relative: 'ARIF KHAN', service: 'MRI Brain Plain and M.R.A', date: '2026-09-17', time: '15:10' },
  { id: 8, type: 'opd', tkNo: '2', mrNo: '2026/000051', patientNo: 'O-26-09-2818', name: 'ikram ullah', age: '22', relative: 'bilal sALEEM', service: 'MRI Cervical Spine Plain & Myelography', date: '2026-09-17', time: '12:02' },
  { id: 9, type: 'ipd', tkNo: '1', mrNo: '2026/000001', patientNo: 'I-2026/000001', name: 'UXAIR KHAN', age: '22', relative: 'ARIF KHAN', service: 'Knee X-Ray', date: '2026-09-20', time: '11:30' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11a1.5 1.5 0 1 0 0 .01'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  check: ['M5 12l5 5L20 7'],
  history: ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5', 'M12 7v5l3 2'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  send: ['M4 12l16-8-6 16-2-7z'],
}

export { PAGE, COUNTERS, TYPES, FILTERS, TABLE, MONTHS, HISTORY_MODAL, DIALOG_TEXT, RECORDS, ICONS }
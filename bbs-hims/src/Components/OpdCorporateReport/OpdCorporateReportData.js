const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D REPORTS · O.P.D CORPORATE REPORT',
  title: 'Corporate Reporting',
}

/* Corporate payable of the selected patient area (Rs.) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Corporate Statement'

const AREA_LABEL = 'Patient Area:'

const AREAS = [
  { key: 'opd', label: 'O.P.D', icon: 'user' },
  { key: 'ipd', label: 'I.P.D', icon: 'bed' },
]

/* Patient Type buttons change with the Patient Area */
const TYPE_LABEL = 'Patient Type:'

const TYPES = {
  opd: [
    { key: 'opd', label: 'O.P.D', icon: 'user' },
    { key: 'wopd', label: 'W.OPD', icon: 'hand' },
    { key: 'opdEr', label: 'OPD ER', icon: 'ambulance' },
  ],
  ipd: [
    { key: 'ipd', label: 'I.P.D', icon: 'user' },
    { key: 'wipd', label: 'W.IPD', icon: 'hand' },
    { key: 'ipdEr', label: 'IPD ER', icon: 'ambulance' },
  ],
}

const FIELDS = [
  { name: 'fromDate', label: 'From Date:', type: 'date' },
  { name: 'toDate', label: 'To Date:', type: 'date' },
]

const TEXT_FIELDS = [
  { name: 'mrNo', label: 'M.R. No:' },
  { name: 'letterNo', label: 'Letter No:' },
]

/* Panel Name dropdown (searchable) */
const PANEL = {
  label: 'Panel Name:',
  placeholder: 'Select Panel',
  all: 'All',
  options: ['All', 'HOSPITAL PATIENT', 'PIA', 'PQT', 'ER Patient', 'EFU Fazal'],
  noMatch: 'No results found',
  clear: 'Clear panel',
}

const BUTTONS = {
  generate: 'Generate Report',
  clear: 'Clear',
}

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the old site's CORPORATE_REPORT) ---------- */
const REPORT = {
  tabTitle: 'CORPORATE_REPORT',
  company: 'BUSINESS BRAIN SYSTEM',
  city: 'Karachi Pakistan',
  logo: ['BBS HEALTH', 'MATRIX'],
  titles: { opd: 'OPD MEDICAL BILLS  SUMMARY', ipd: 'IPD MEDICAL BILLS  SUMMARY' },
  dateLabel: 'Print Date:',
  timeLabel: 'Print Time:',
  pageLabel: 'Page',
  pageOf: 'of',
    allHeading: 'ALL PANELS',
  groupTotal: 'Total',
  patientsLabel: 'No of Patients',
  amountLabel: 'Amount',
  grandTotal: 'Grand Total',
  empty: 'No corporate records found for the selected filters.',
  popupBlocked: 'Please allow pop-ups to open the report',
  /* Bottom of every page (old spelling kept) */
  footer: ['INCHARGE BILLING DEPARMENT', 'S/D: S=Self, D=Dependent', 'HEAD OF DEPARTMENT'],
  columns: [
    { key: 'sNo', label: 'S.N', align: 'center' },
    { key: 'visitNo', label: 'Invoice No' },
    { key: 'mrNo', label: 'MR No' },
    { key: 'empName', label: 'Name of Employee' },
    { key: 'name', label: 'Patient Name' },
    { key: 'relation', label: 'Relation W/Emp', align: 'center' },
    { key: 'date', label: 'Inv:Date', date: true, align: 'center' },
    { key: 'refNo', label: 'Reference No' },
    { key: 'empNo', label: 'Employee No' },
    { key: 'sd', label: 'S/D', align: 'center' },
    { key: 'amount', label: 'Amount', money: true, align: 'right' },
  ],
}

/* PDF look (A4 portrait, sizes in points). Colours follow the theme: navy, coral, cream */
const PDF = {
  format: 'a4',
    margin: 28,
  tableTop: 104,
  bottomSpace: 46,
  font: 'helvetica',
  colors: {
    navy: [22, 32, 46],
    coral: [194, 65, 12],
    muted: [107, 100, 88],
  },
    sizes: { logo: 6.5, company: 15, city: 8.5, title: 10, info: 8, table: 7, head: 7, footer: 8 },
}

const CURRENCY = 'Rs.'

const DIALOG_TEXT = {
  title: 'Required',
  noPanel: 'Please select a panel.',
  ok: 'OK',
}

const TOAST = {
  ready: 'Report opened in a new tab',
  noData: 'No corporate records found for the selected filters',
  cleared: 'Form cleared',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample corporate bills (date = days from today, amount = bill - discount) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, area: 'opd', type: 'opd', panel: 'EFU Fazal', mrNo: '2026/000095', visitNo: 'O-26-10-3721', name: 'Mr. ZARAK KHAN', letterNo: 'L-5521', empName: 'ZARAK KHAN', relation: 'S/O', refNo: 'EFU-REF-1182', empNo: 'EFU-0912', sd: 'S', bill: 2200, discount: 440, date: daysAgo(0) },
  { id: 2, area: 'opd', type: 'opd', panel: 'PIA', mrNo: '2026/000101', visitNo: 'O-26-10-3724', name: 'Mrs. AYESHA BIBI', letterNo: 'PIA-0931', empName: 'IMRAN KHAN', relation: 'W/O', refNo: 'PIA-REF-0931', empNo: 'PIA-4471', sd: 'D', bill: 1500, discount: 150, date: daysAgo(0) },
  { id: 3, area: 'opd', type: 'wopd', panel: 'HOSPITAL PATIENT', mrNo: '2026/000110', visitNo: 'W-26-10-0001', name: 'Mr. UMAR FAROOQ', letterNo: 'HP-112', empName: 'UMAR FAROOQ', relation: 'S/O', refNo: '', empNo: '', sd: 'S', bill: 1000, discount: 1000, date: daysAgo(0) },
  { id: 4, area: 'opd', type: 'opdEr', panel: 'ER Patient', mrNo: '2026/000090', visitNo: 'O-26-10-3702', name: 'Mr. BILAL AHMED', letterNo: 'ER-0045', empName: 'BILAL AHMED', relation: 'S/O', refNo: 'ER-REF-0045', empNo: '', sd: 'S', bill: 2000, discount: 200, date: daysAgo(0) },
  { id: 5, area: 'opd', type: 'opd', panel: 'PQT', mrNo: '2026/000079', visitNo: 'O-26-09-3602', name: 'Miss SANA TARIQ', letterNo: 'PQT-221', empName: 'TARIQ MEHMOOD', relation: 'D/O', refNo: 'PQT-REF-221', empNo: 'PQT-0301', sd: 'D', bill: 1200, discount: 0, date: daysAgo(8) },
  { id: 6, area: 'ipd', type: 'ipd', panel: 'EFU Fazal', mrNo: '2026/000088', visitNo: 'I-26-10-0112', name: 'Mr. ABDUL REHMAN', letterNo: 'L-5510', empName: 'ABDUL REHMAN', relation: 'S/O', refNo: 'EFU-REF-1175', empNo: 'EFU-0150', sd: 'S', bill: 45000, discount: 11250, date: daysAgo(0) },
  { id: 7, area: 'ipd', type: 'wipd', panel: 'HOSPITAL PATIENT', mrNo: '2026/000070', visitNo: 'I-26-10-0105', name: 'Mrs. NASREEN BEGUM', letterNo: 'HP-108', empName: 'ALLAH DITTA', relation: 'W/O', refNo: '', empNo: '', sd: 'D', bill: 18000, discount: 18000, date: daysAgo(0) },
  { id: 8, area: 'ipd', type: 'ipdEr', panel: 'PIA', mrNo: '2026/000077', visitNo: 'I-26-10-0109', name: 'Mr. FAHAD SIDDIQUI', letterNo: 'PIA-0940', empName: 'FAHAD SIDDIQUI', relation: 'S/O', refNo: 'PIA-REF-0940', empNo: 'PIA-4502', sd: 'S', bill: 26000, discount: 2600, date: daysAgo(2) },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  building: ['M4 21V5l8-3 8 3v16', 'M9 21v-5h6v5', 'M9 9h.01', 'M15 9h.01', 'M9 13h.01', 'M15 13h.01'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11a1.5 1.5 0 1 0 0 .01'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20l4-4h5l4-3', 'M16 13l3-1 2 2-6 6H7'],
  ambulance: ['M3 7h11v9H3z', 'M14 10h4l3 3v3h-7', 'M7 18a2 2 0 1 0 0 .01', 'M17 18a2 2 0 1 0 0 .01', 'M8.5 9.5v4', 'M6.5 11.5h4'],
  chevDown: ['M6 9l6 6 6-6'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  report: ['M6 3h9l4 4v14H6z', 'M9 12h7', 'M9 16h7', 'M9 8h3'],
  refresh: ['M20 11a8 8 0 0 0-14.5-4.5L4 8', 'M4 3v5h5', 'M4 13a8 8 0 0 0 14.5 4.5L20 16', 'M20 21v-5h-5'],
}

export { PAGE, COUNTERS, FORM_TITLE, AREA_LABEL, AREAS, TYPE_LABEL, TYPES, FIELDS, TEXT_FIELDS, PANEL, BUTTONS, REPORT, PDF, CURRENCY, DIALOG_TEXT, TOAST, MONTHS, RECORDS, ICONS }
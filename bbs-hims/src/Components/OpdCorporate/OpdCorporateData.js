const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D REPORTS · O.P.D CORPORATE',
  title: 'Corporate Billing',
}

/* Panel records of the selected mode (OPD / IPD) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const CARD_TITLE = 'Corporate Panel Update Record'

const FIELDS = [
  { name: 'fromDate', label: 'From Date:', type: 'date' },
  { name: 'toDate', label: 'To Date:', type: 'date' },
]

/* Panel Name / Corporate dropdown (searchable) */
const PANEL = {
  label: 'Panel Name / Corporate:',
  all: '--- ALL CORPORATE PANELS ---',
  options: ['--- ALL CORPORATE PANELS ---', 'ALL', 'ER Patient', 'EFU Fazal'],
  noMatch: 'No results found',
}

/* Panels counted as "every panel" when picked */
const ALL_PANELS = ['--- ALL CORPORATE PANELS ---', 'ALL']

const MODES = [
  { key: 'opd', label: 'OPD', icon: 'copy' },
  { key: 'ipd', label: 'IPD', icon: 'ambulance' },
]

const BUTTONS = {
  preview: 'Preview',
  excel: 'Excel',
  update: 'Update Corporate Record',
  fileName: 'Corporate-Panel-Record',
}

/* edit = field can be changed in the table (input / select) */
const TABLE = {
  columns: [
    { key: 'mrNo', label: 'M.R.No', mono: true },
    { key: 'opdNo', label: 'O.P.D No', mono: true },
    { key: 'name', label: 'Patient Name', strong: true },
    { key: 'disc', label: 'Disc %', edit: 'number', small: true },
    { key: 'sd', label: 'S/D', edit: 'select' },
    { key: 'empName', label: 'Emp Name', edit: 'text' },
    { key: 'refNo', label: 'Reference No', edit: 'text' },
    { key: 'letterNo', label: 'Letter #', edit: 'text' },
    { key: 'empNo', label: 'Emp No', edit: 'text' },
    { key: 'dateTime', label: 'Date & Time', dateTime: true },
  ],
  empty: {
    opd: 'No OPD panel records found.',
    ipd: 'IPD panel records will be loaded here.',
  },
  panelTag: 'Panel',
}

/* S/D = Self / Dependent */
const SD_OPTIONS = ['S', 'D']

const DIALOG_TEXT = {
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to update the corporate record?',
  nameLabel: 'PANEL NAME',
  yes: 'Yes',
  no: 'No',
  alertTitle: 'Nothing to update',
  noChanges: 'Please change a record first.',
  ok: 'OK',
}

const TOAST = {
  updated: 'Corporate record updated',
  ready: 'Report opened in a new tab',
  noData: 'No panel records found for the selected range',
}

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the old site's OPD_PANEL_REPORT) ---------- */
const REPORT = {
  tabTitle: { opd: 'OPD_PANEL_REPORT', ipd: 'IPD_PANEL_REPORT' },
  company: 'BUSINESS BRAIN SYSTEM',
  logo: ['BBS HEALTH', 'MATRIX'],
  titles: { opd: 'OPD PANEL REPORT', ipd: 'IPD PANEL REPORT' },
  fromLabel: 'From',
  toLabel: 'To',
  dateLabel: 'Print Date:',
  timeLabel: 'Print Time:',
  pageLabel: 'Page',
  pageOf: 'of',
  empty: 'No panel records found for the selected range.',
  popupBlocked: 'Please allow pop-ups to open the report',
  signatures: ['INCHARGE BILLING DEPARTMENT', 'PREPARED BY', 'HEAD OF DEPARTMENT'],
  /* opdNo label changes with the OPD / IPD switch */
  columns: [
    { key: 'sNo', label: 'S.N' },
    { key: 'opdNo', label: { opd: 'OPD No', ipd: 'IPD No' } },
    { key: 'mrNo', label: 'MR No' },
    { key: 'name', label: 'Patient Name' },
    { key: 'service', label: 'Service Name' },
    { key: 'rate', label: 'Rate', money: true },
    { key: 'disc', label: 'Disc %' },
    { key: 'empName', label: 'Emp Name' },
    { key: 'empNo', label: 'Emp Pin' },
    { key: 'letterNo', label: 'Letter No' },
    { key: 'letterDate', label: 'Letter Date', date: true },
  ],
}

/* PDF look (A4 portrait, sizes in points). Colours follow the theme: navy, coral, cream */
const PDF = {
  format: 'a4',
  margin: 36,
  tableTop: 110,
  font: 'helvetica',
  colors: {
    navy: [22, 32, 46],
    coral: [194, 65, 12],
    cream: [245, 241, 234],
    line: [217, 210, 197],
    stripe: [251, 248, 243],
    muted: [107, 100, 88],
  },
  sizes: { logo: 6.5, company: 15, title: 9.5, range: 9, info: 8, table: 7.5, head: 7.5, sign: 7.5 },
  signSpace: 50,
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample panel records (date = days from today) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, mode: 'opd', panel: 'EFU Fazal', mrNo: '2026/000095', opdNo: 'O-26-10-3721', name: 'Mr. ZARAK KHAN', disc: '20', sd: 'S', empName: 'ZARAK KHAN', refNo: 'EFU-REF-1182', letterNo: 'L-5521', empNo: 'EFU-0912', service: 'Consultation/FollowUp', rate: 500, letterDate: daysAgo(0), date: daysAgo(0), time: '09:40' },
  { id: 2, mode: 'opd', panel: 'ER Patient', mrNo: '2026/000090', opdNo: 'O-26-10-3702', name: 'Mr. BILAL AHMED', disc: '10', sd: 'S', empName: 'BILAL AHMED', refNo: 'ER-REF-0045', letterNo: '', empNo: '', service: 'CBC Profile', rate: 500, letterDate: '', date: daysAgo(0), time: '11:05' },
  { id: 3, mode: 'opd', panel: 'EFU Fazal', mrNo: '2026/000101', opdNo: 'O-26-10-3724', name: 'Mrs. AYESHA BIBI', disc: '20', sd: 'D', empName: 'IMRAN KHAN', refNo: 'EFU-REF-1190', letterNo: 'L-5530', empNo: 'EFU-0477', service: 'Ultrasound Anomaly', rate: 1000, letterDate: daysAgo(2), date: daysAgo(2), time: '10:15' },
  { id: 4, mode: 'opd', panel: 'EFU Fazal', mrNo: '2026/000079', opdNo: 'O-26-09-3602', name: 'Miss SANA TARIQ', disc: '15', sd: 'D', empName: 'TARIQ MEHMOOD', refNo: 'EFU-REF-1101', letterNo: 'L-5402', empNo: 'EFU-0301', service: 'Lipid Profile', rate: 1500, letterDate: daysAgo(25), date: daysAgo(25), time: '14:05' },
  { id: 5, mode: 'ipd', panel: 'EFU Fazal', mrNo: '2026/000088', opdNo: 'I-26-10-0112', name: 'Mr. ABDUL REHMAN', disc: '25', sd: 'S', empName: 'ABDUL REHMAN', refNo: 'EFU-REF-1175', letterNo: 'L-5510', empNo: 'EFU-0150', service: 'PRIVATE ROOM', rate: 1000, letterDate: daysAgo(0), date: daysAgo(0), time: '08:30' },
  { id: 6, mode: 'ipd', panel: 'ER Patient', mrNo: '2026/000070', opdNo: 'I-26-10-0105', name: 'Mrs. NASREEN BEGUM', disc: '10', sd: 'D', empName: 'ALLAH DITTA', refNo: 'ER-REF-0038', letterNo: '', empNo: '', service: 'Barium X-Ray', rate: 1000, letterDate: '', date: daysAgo(6), time: '19:20' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  building: ['M4 21V5l8-3 8 3v16', 'M9 21v-5h6v5', 'M9 9h.01', 'M15 9h.01', 'M9 13h.01', 'M15 13h.01'],
  copy: ['M8 8h12v12H8z', 'M4 16V4h12'],
  ambulance: ['M3 7h11v9H3z', 'M14 10h4l3 3v3h-7', 'M7 18a2 2 0 1 0 0 .01', 'M17 18a2 2 0 1 0 0 .01', 'M8.5 9.5v4', 'M6.5 11.5h4'],
  chevDown: ['M6 9l6 6 6-6'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  excel: ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M9 12l5 6', 'M14 12l-5 6'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
}

export { PAGE, COUNTERS, CARD_TITLE, FIELDS, PANEL, ALL_PANELS, MODES, BUTTONS, TABLE, SD_OPTIONS, DIALOG_TEXT, TOAST, REPORT, PDF, MONTHS, RECORDS, ICONS }
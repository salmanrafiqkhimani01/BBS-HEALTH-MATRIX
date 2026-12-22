const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D/I.P.D REPORTS · CONSULTANT SHARE REPORT',
  title: 'Consultant Share Report',
}

/* Doctor share of the selected Patient Status (Rs.) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Consultant Share Report'

const STATUS_LABEL = 'Patient Status'

/* key = record status ('opd' | 'ipd') */
const STATUSES = [
  { key: 'opd', label: 'OPD', icon: 'user' },
  { key: 'ipd', label: 'IPD', icon: 'bed' },
]

/* Patient Type box changes with the Patient Status (as on the old site). match = record types counted */
const TYPE_LABELS = { opd: 'OPD Patient Type', ipd: 'IPD Patient Type' }

const TYPES = {
  opd: [
    { key: 'mainEr', label: 'OPD/ER', icon: 'users', match: ['main', 'er'] },
    { key: 'main', label: 'OPD', icon: 'user', match: ['main'] },
    { key: 'er', label: 'ER', icon: 'ambulance', match: ['er'] },
    { key: 'welfare', label: 'WELFARE', icon: 'hand', match: ['welfare'] },
    { key: 'dental', label: 'DENTAL', icon: 'tooth', match: ['dental'] },
  ],
  ipd: [
    { key: 'mainEr', label: 'IPD/ER', icon: 'hospital', match: ['main', 'er'] },
    { key: 'main', label: 'IPD', icon: 'bed', match: ['main'] },
    { key: 'er', label: 'ER', icon: 'ambulance', match: ['er'] },
    { key: 'welfare', label: 'WELFARE', icon: 'hand', match: ['welfare'] },
  ],
}

/* From and To start today */
const FIELDS = [
  { name: 'fromDate', label: 'From:' },
  { name: 'toDate', label: 'To:' },
]

const ALL = 'ALL'

/* Services under each Service Head. With Service Head = ALL, Service Name only has ALL (as on the old site) */
const SERVICES = {
  BMSI: ['BMSI Card Registration'],
  EMERGENCY: ['Emergency Charges'],
  CONSULTATION: ['Consultation/FollowUp', 'O.P.D', 'PHYSIO-CONS'],
  'X-RAY': ['Ankle X-Ray', 'Barium X-Ray', 'Dental X-Ray', 'Elbow X-Ray'],
  ULTRASOUND: ['Ultrasound Abdomen And Chest', 'Ultrasound Anomaly'],
  LABORATORY: ['CBC Profile', 'Creatinine', 'Lipid Profile', 'Urine Culture & Sensitivity'],
}

/* Searchable dropdowns. up = list opens upwards (like the old site) */
const SELECTS = [
  { key: 'head', label: 'Service Head:', options: [ALL, ...Object.keys(SERVICES)], up: true },
  { key: 'service', label: 'Service Name:', options: [], up: false },
  {
    key: 'consultant',
    label: 'Consultant:',
    options: [ALL, '.SELF', 'AAMIR MEMON', 'ABDUL AZIZ LAGHARI', 'ABDUL AZIZ QURESHI', 'ABDUL GHAFFAR', 'ABDUL SAMAD', 'ABDUL SAMAD MEMON', 'ABDUL SATTAR MEMON (PROF)', 'ABDULLAH', 'ABID ALI SEHATTO', 'ADNAN BAWANI', 'AMBREEN', 'ASIF ALI BURNEY (PROF)', 'FIDA HUSSAIN SHAIKH (PROF)', 'NAEEM LAGHARI', 'SHAMS SOLANGI'],
    up: true,
  },
]

const NO_MATCH = 'No results found'

const SUMMARY_LABEL = 'Summary'

const BUTTONS = {
  preview: 'Report Preview',
}

/* ---------- PDF reports (open in Chrome's PDF viewer in a new tab, like the old site's consultant share reports) ---------- */
const REPORT = {
  tabTitle: { detail: 'CONSUL_SHARE_DETAIL', summary: 'CONSULTANT_WISE_PATIENT_SUMMARY_REPORT' },
  company: 'BUSINESS BRAIN SYSTEM',
  logo: ['BBS HEALTH', 'MATRIX'],
  detailTitle: 'CONSULTANT SHARE DETAIL REPORT',
  summaryTitle: 'Consultant Share Summary Report',
  statusNames: { opd: 'OPD', ipd: 'IPD' },
  fromLabel: 'From:',
  toLabel: 'To:',
  typeLabel: 'Patient Type:',
  dateLabel: 'Date:',
  timeLabel: 'Time:',
  pageLabel: 'Page',
  pageOf: 'of',
  doctorPrefix: 'Dr.',
  grandTotal: 'GRAND TOTAL',
  empty: 'No consultant shares found for the selected filters.',
  /* width in points (empty = shares the space left). align default = left */
  detailColumns: [
    { key: 'sNo', label: 'S#', align: 'center', width: 22 },
    { key: 'patientNo', label: 'Patient No', width: 48 },
    { key: 'mrNo', label: 'MR No', width: 44 },
    { key: 'name', label: 'Patient Name' },
    { key: 'service', label: 'Service', width: 62 },
    { key: 'consultant', label: 'Consultant', width: 56 },
    { key: 'date', label: 'Date', align: 'center', width: 48 },
    { key: 'gross', label: 'Gross', money: true, width: 36 },
    { key: 'discount', label: 'Discount', money: true, width: 34 },
    { key: 'net', label: 'Net', money: true, width: 36 },
    { key: 'drShare', label: 'Dr Share', money: true, width: 32 },
    { key: 'hospital', label: 'Hospital Share', money: true, width: 40 },
  ],
  summaryColumns: [
    { key: 'sNo', label: 'S.No', align: 'right', width: 28 },
    { key: 'consultant', label: 'Consultant Name' },
    { key: 'count', label: 'No. of Services', money: true, width: 52 },
    { key: 'gross', label: 'Amount', money: true, width: 56 },
    { key: 'discount', label: 'Discount', money: true, width: 52 },
    { key: 'drShare', label: 'Dr Share', money: true, width: 52 },
    { key: 'material', label: 'Material Cost', money: true, width: 56 },
    { key: 'hospital', label: 'Hospital Share', money: true, width: 60 },
  ],
  popupBlocked: 'Please allow pop-ups to open the report',
}

/* PDF look (A4 portrait, sizes in points). Colours follow the theme: navy, coral, cream */
const PDF = {
  format: 'a4',
  orientation: 'portrait',
  margin: 28,
  font: 'helvetica',
  colors: {
    navy: [22, 32, 46],
    coral: [194, 65, 12],
    cream: [245, 241, 234],
    line: [217, 210, 197],
    tint: [253, 236, 227],
  },
  sizes: { logo: 6.5, company: 15, title: 9.5, info: 8, table: 6.5, head: 6.8 },
  rightBlock: 100,
}

const CURRENCY = 'Rs.'

const TOAST = {
  ready: 'Report opened in a new tab',
  noData: 'No consultant shares found for the selected filters',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample services (date = days from today, time = HH:MM, type = TYPES match key, negative gross = refund) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, status: 'opd', type: 'main', patientNo: 'O-26-10-0005', mrNo: '2026/000088', name: 'MR. HANZALA S/O IMTIAZ', head: 'LABORATORY', service: 'CBC Profile', consultant: 'AMBREEN', date: daysAgo(0), time: '12:53', gross: 500, discount: 0, drShare: 50, material: 0 },
  { id: 2, status: 'opd', type: 'main', patientNo: 'O-26-10-0005', mrNo: '2026/000088', name: 'MR. HANZALA S/O IMTIAZ', head: 'LABORATORY', service: 'Creatinine', consultant: 'AMBREEN', date: daysAgo(0), time: '12:53', gross: 320, discount: 0, drShare: 50, material: 0 },
  { id: 3, status: 'opd', type: 'main', patientNo: 'O-26-10-0263', mrNo: '2026/000087', name: 'MR. MUHAMMAD SHAREEF S/O KHAN', head: 'CONSULTATION', service: 'Consultation/FollowUp', consultant: 'ASIF ALI BURNEY (PROF)', date: daysAgo(0), time: '10:53', gross: 500, discount: 0, drShare: 0, material: 0 },
  { id: 4, status: 'opd', type: 'main', patientNo: 'O-26-10-0426', mrNo: '2026/000101', name: 'MR. UZAIR KHAN S/O ARIF KHAN', head: 'X-RAY', service: 'Elbow X-Ray', consultant: 'ASIF ALI BURNEY (PROF)', date: daysAgo(0), time: '19:45', gross: 1000, discount: 0, drShare: 0, material: 0 },
  { id: 5, status: 'opd', type: 'main', patientNo: 'O-26-10-0440', mrNo: '2026/000108', name: 'MR. BAQI S/O AMANULLAH', head: 'X-RAY', service: 'Barium X-Ray', consultant: 'ASIF ALI BURNEY (PROF)', date: daysAgo(0), time: '19:49', gross: 1000, discount: 500, drShare: 0, material: 0 },
  { id: 6, status: 'opd', type: 'dental', patientNo: 'O-26-10-0429', mrNo: '2026/000100', name: 'MR. DSFDSFDSFDS S/O FDSFDSFDSF', head: 'X-RAY', service: 'Dental X-Ray', consultant: 'FIDA HUSSAIN SHAIKH (PROF)', date: daysAgo(0), time: '20:08', gross: 1000, discount: 0, drShare: 0, material: 0 },
  { id: 7, status: 'opd', type: 'main', patientNo: 'O-26-09-3700', mrNo: '2026/000081', name: 'MR. GUJJAR S/O KHAN', head: 'LABORATORY', service: 'CBC Profile', consultant: 'NAEEM LAGHARI', date: daysAgo(0), time: '20:53', gross: -500, discount: 0, drShare: 0, material: 0 },
  { id: 8, status: 'opd', type: 'er', patientNo: 'E-26-10-0001', mrNo: '2026/000110', name: 'MR. UZAIR KHAN S/O ARIF KHAN', head: 'X-RAY', service: 'Ankle X-Ray', consultant: '.SELF', date: daysAgo(0), time: '11:52', gross: 50, discount: 0, drShare: 0, material: 0 },
  { id: 9, status: 'opd', type: 'er', patientNo: 'E-26-10-0001', mrNo: '2026/000110', name: 'MR. UZAIR KHAN S/O ARIF KHAN', head: 'X-RAY', service: 'Barium X-Ray', consultant: '.SELF', date: daysAgo(0), time: '11:52', gross: 1000, discount: 0, drShare: 0, material: 0 },
  { id: 10, status: 'opd', type: 'welfare', patientNo: 'W-26-10-0001', mrNo: '2026/000110', name: 'MR. UZAIR KHAN S/O ARIF KHAN', head: 'CONSULTATION', service: 'Consultation/FollowUp', consultant: 'SHAMS SOLANGI', date: daysAgo(0), time: '19:48', gross: 500, discount: 0, drShare: 0, material: 0 },
  { id: 11, status: 'opd', type: 'main', patientNo: 'O-26-10-0434', mrNo: '2026/000106', name: 'MR. HUSAIN S/O KHAN', head: 'CONSULTATION', service: 'PHYSIO-CONS', consultant: 'SHAMS SOLANGI', date: daysAgo(3), time: '21:08', gross: 1000, discount: 0, drShare: 0, material: 0 },
  { id: 12, status: 'ipd', type: 'main', patientNo: 'I-2026/000008', mrNo: '2026/000106', name: 'MR. HUSAIN S/O KHAN', head: 'ULTRASOUND', service: 'Ultrasound Anomaly', consultant: 'ABDUL GHAFFAR', date: daysAgo(0), time: '13:17', gross: 1000, discount: 0, drShare: 200, material: 50 },
  { id: 13, status: 'ipd', type: 'er', patientNo: 'E-2026/000002', mrNo: '2026/000099', name: 'MR. AFDFDSF S/O DSFDSFDSF', head: 'EMERGENCY', service: 'Emergency Charges', consultant: 'ABDUL AZIZ LAGHARI', date: daysAgo(0), time: '13:44', gross: 2000, discount: 0, drShare: 300, material: 0 },
  { id: 14, status: 'ipd', type: 'welfare', patientNo: 'W-2026/000003', mrNo: '2026/000090', name: 'MR. RAFEY S/O KHAN', head: 'LABORATORY', service: 'Lipid Profile', consultant: 'AAMIR MEMON', date: daysAgo(1), time: '15:07', gross: 1500, discount: 150, drShare: 0, material: 0 },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  share: ['M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M8.6 13.5l6.8 4', 'M15.4 6.5l-6.8 4'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  users: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M16 4a4 4 0 0 1 0 8', 'M18 14a6 6 0 0 1 4 7'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11a1.5 1.5 0 1 0 0 .01'],
  hospital: ['M4 21V4h11v17', 'M15 9h5v12', 'M8 8h3', 'M9.5 6.5v3', 'M8 13h3', 'M8 17h3', 'M2 21h20'],
  ambulance: ['M3 7h11v9H3z', 'M14 10h4l3 3v3h-7', 'M7 18a2 2 0 1 0 0 .01', 'M17 18a2 2 0 1 0 0 .01', 'M8.5 9.5v4', 'M6.5 11.5h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20l4-4h5l4-3', 'M16 13l3-1 2 2-6 6H7'],
  tooth: ['M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7.5.5 3 1 6 2.5 6s2-4 4.5-4 3 4 4.5 4 2-3 2.5-6c.5-3 2-4.5 2-7.5C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z'],
  chevDown: ['M6 9l6 6 6-6'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  check: ['M5 12l5 5L20 7'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
}

export { PAGE, COUNTERS, FORM_TITLE, STATUS_LABEL, STATUSES, TYPE_LABELS, TYPES, FIELDS, ALL, SERVICES, SELECTS, NO_MATCH, SUMMARY_LABEL, BUTTONS, REPORT, PDF, CURRENCY, TOAST, MONTHS, RECORDS, ICONS }   
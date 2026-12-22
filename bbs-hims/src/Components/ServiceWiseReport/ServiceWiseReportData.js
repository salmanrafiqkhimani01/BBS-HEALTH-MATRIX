const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D/I.P.D REPORTS · SERVICE WISE REPORT',
  title: 'Service Wise Report',
}

/* Services given to patients of the selected Patient Status */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Service Wise Report'

const STATUS_LABEL = 'Patient Status'

/* key = record status ('opd' = OPD patients, 'ipd' = admitted patients) */
const STATUSES = [
  { key: 'opd', label: 'OPD PATIENTS', icon: 'user' },
  { key: 'ipd', label: 'ADMITTED PATIENTS', icon: 'bed' },
]

const CATEGORY_LABEL = 'Category'

/* Category buttons change with the Patient Status (as on the old site). key 'all' = every category */
const CATEGORIES = {
  opd: [
    { key: 'all', label: 'ALL OPD', icon: 'users' },
    { key: 'main', label: 'OPD', icon: 'user' },
    { key: 'emergency', label: 'EMERGENCY', icon: 'ambulance' },
    { key: 'welfare', label: 'WELFARE', icon: 'hand' },
    { key: 'dental', label: 'DENTAL', icon: 'tooth' },
  ],
  ipd: [
    { key: 'all', label: 'ALL IPD', icon: 'users' },
    { key: 'main', label: 'IPD', icon: 'bed' },
    { key: 'emergency', label: 'EMERGENCY', icon: 'ambulance' },
    { key: 'welfare', label: 'WELFARE', icon: 'hand' },
    { key: 'dental', label: 'DENTAL', icon: 'tooth' },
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
  { key: 'head', label: 'Service Head:', options: [ALL, ...Object.keys(SERVICES)], up: false },
  { key: 'service', label: 'Service Name:', options: [], up: false },
  { key: 'consultant', label: 'Consultant:', options: [ALL, '.SELF', 'AAMIR MEMON', 'ABDUL AZIZ LAGHARI', 'ABDUL AZIZ QURESHI', 'ABDUL GHAFFAR', 'AMBREEN', 'ASIF ALI BURNEY (PROF)', 'FIDA HUSSAIN SHAIKH (PROF)', 'SHAMS SOLANGI'], up: true },
]

const NO_MATCH = 'No results found'

const SUMMARY_LABEL = 'Summary'

const BUTTONS = {
  preview: 'Report Preview',
}

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the old site's SERVICE_WISE_PATIENT report) ---------- */
const REPORT = {
  tabTitle: { detail: 'SERVICE_WISE_PATIENT_DETAIL_REPORT', summary: 'SERVICE_WISE_PATIENT_SUMMARY_REPORT' },
  company: 'BUSINESS BRAIN SYSTEM',
  logo: ['BBS HEALTH', 'MATRIX'],
  /* Title = "Service Wise {status} Patients - {category} Patients {kind} Report - Overall" */
  titleStart: 'Service Wise',
  statusNames: { opd: 'OPD', ipd: 'Admitted' },
  categoryNames: { all: 'All Categories', main: { opd: 'OPD', ipd: 'IPD' }, emergency: 'Emergency', welfare: 'Welfare', dental: 'Dental' },
  kindNames: { detail: 'Detail', summary: 'Summary' },
  titleEnd: 'Report - Overall',
  fromLabel: 'From',
  toLabel: 'To',
  headLabel: 'Head:',
  serviceLabel: 'Service:',
  consultantLabel: 'Consultant:',
  dateLabel: 'Date:',
  timeLabel: 'Time:',
  pageLabel: 'Page',
  pageOf: 'of',
  doctorPrefix: 'Dr:',
  serviceTotal: 'Service Total',
  grandTotal: 'GRAND TOTAL',
  patientCount: 'No. of Patient:',
  empty: 'No services found for the selected filters.',
  /* width in points (empty = shares the space left). align default = left */
  detailColumns: [
    { key: 'sNo', label: 'S.No', align: 'center', width: 24 },
    { key: 'mrNo', label: 'M.R.No', align: 'center', width: 46 },
    { key: 'name', label: "Patient's Name" },
    { key: 'invoiceNo', label: 'Invoice No', align: 'center', width: 52 },
    { key: 'date', label: 'Invoice Date', align: 'center', width: 48 },
    { key: 'amount', label: 'Amount', money: true, width: 44 },
    { key: 'discount', label: 'Discount', money: true, width: 40 },
    { key: 'hospital', label: 'Hospital Share', money: true, width: 52 },
    { key: 'drShare', label: 'Dr Share', money: true, width: 38 },
    { key: 'consultant', label: 'Consultant', width: 72 },
    { key: 'status', label: 'Status', width: 30 },
  ],
  summaryColumns: [
    { key: 'sNo', label: 'S.No', align: 'center', width: 30 },
    { key: 'service', label: 'Service Name' },
    { key: 'count', label: 'No. of Patients', align: 'center', width: 70 },
    { key: 'amount', label: 'Amount', money: true, width: 66 },
    { key: 'discount', label: 'Discount', money: true, width: 60 },
    { key: 'hospital', label: 'Hospital Share', money: true, width: 70 },
    { key: 'drShare', label: 'Dr Share', money: true, width: 60 },
  ],
  popupBlocked: 'Please allow pop-ups to open the report',
}

/* PDF look (A4 portrait, sizes in points). Colours follow the theme: navy, coral, cream */
const PDF = {
  format: 'a4',
  orientation: 'portrait',
  margin: 28,
  headerHeight: 74,
  font: 'helvetica',
  colors: {
    navy: [22, 32, 46],
    coral: [194, 65, 12],
    cream: [245, 241, 234],
    line: [217, 210, 197],
    stripe: [251, 248, 243],
    tint: [253, 236, 227],
  },
  sizes: { logo: 6.5, company: 14, title: 9, info: 8, table: 6.5, head: 7 },
  rightBlock: 100,
}

const TOAST = {
  ready: 'Report opened in a new tab',
  noData: 'No services found for the selected filters',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample services (date = days from today, status 'opd' | 'ipd', category = CATEGORIES key, status text '' = none) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, status: 'opd', category: 'main', head: 'LABORATORY', service: 'CBC Profile', mrNo: '2026/000085', name: 'MR. ZAIN UL ABIDEEN S/O KHURRUM RASHEED', invoiceNo: 'O-26-10-0001', date: daysAgo(0), amount: 500, discount: 0, drShare: 0, consultant: 'ASIF ALI BURNEY (PROF)', statusText: '' },
  { id: 2, status: 'opd', category: 'main', head: 'LABORATORY', service: 'CBC Profile', mrNo: '2026/000088', name: 'MR. HANZALA S/O IMTIAZ', invoiceNo: 'O-26-10-0005', date: daysAgo(0), amount: 500, discount: 0, drShare: 50, consultant: 'AMBREEN', statusText: '' },
  { id: 3, status: 'opd', category: 'main', head: 'LABORATORY', service: 'Creatinine', mrNo: '2026/000088', name: 'MR. HANZALA S/O IMTIAZ', invoiceNo: 'O-26-10-0005', date: daysAgo(0), amount: 320, discount: 0, drShare: 50, consultant: 'AMBREEN', statusText: '' },
  { id: 4, status: 'opd', category: 'emergency', head: 'X-RAY', service: 'Ankle X-Ray', mrNo: '2026/000110', name: 'MR. UZAIR KHAN S/O ARIF KHAN', invoiceNo: 'E-26-10-0001', date: daysAgo(0), amount: 50, discount: 0, drShare: 0, consultant: '.SELF', statusText: '' },
  { id: 5, status: 'opd', category: 'main', head: 'X-RAY', service: 'Barium X-Ray', mrNo: '2026/000108', name: 'MR. BAQI S/O AMANULLAH', invoiceNo: 'O-26-10-0440', date: daysAgo(0), amount: 1000, discount: 500, drShare: 0, consultant: 'ASIF ALI BURNEY (PROF)', statusText: '' },
  { id: 6, status: 'opd', category: 'main', head: 'CONSULTATION', service: 'Consultation/FollowUp', mrNo: '2026/000095', name: 'MR. ZARAK KHAN S/O GHULAM MUSTAFA', invoiceNo: 'O-26-10-0422', date: daysAgo(0), amount: 500, discount: 0, drShare: 0, consultant: 'AAMIR MEMON', statusText: '' },
  { id: 7, status: 'opd', category: 'welfare', head: 'CONSULTATION', service: 'Consultation/FollowUp', mrNo: '2026/000110', name: 'MR. UZAIR KHAN S/O ARIF KHAN', invoiceNo: 'W-26-10-0001', date: daysAgo(0), amount: 500, discount: 0, drShare: 0, consultant: '.SELF', statusText: '' },
  { id: 8, status: 'opd', category: 'dental', head: 'X-RAY', service: 'Dental X-Ray', mrNo: '2026/000100', name: 'MR. DSFDSFDSFDS S/O FDSFDSFDSF', invoiceNo: 'O-26-10-0429', date: daysAgo(0), amount: 1000, discount: 0, drShare: 0, consultant: 'FIDA HUSSAIN SHAIKH (PROF)', statusText: '' },
  { id: 9, status: 'opd', category: 'main', head: 'ULTRASOUND', service: 'Ultrasound Anomaly', mrNo: '2026/000109', name: 'MR. BAQI BULLAH S/O AMANULLAH', invoiceNo: 'O-26-10-0437', date: daysAgo(0), amount: 1000, discount: 0, drShare: 0, consultant: 'SHAMS SOLANGI', statusText: '' },
  { id: 10, status: 'opd', category: 'main', head: 'LABORATORY', service: 'Lipid Profile', mrNo: '2026/000086', name: 'MR. SALMAN S/O RASHEED', invoiceNo: 'O-26-10-0002', date: daysAgo(4), amount: 1500, discount: 0, drShare: 0, consultant: 'ABDUL AZIZ QURESHI', statusText: '' },
  { id: 11, status: 'ipd', category: 'main', head: 'LABORATORY', service: 'Urine Culture & Sensitivity', mrNo: '2026/000106', name: 'MR. HUSAIN S/O KHAN', invoiceNo: 'I-26-10-0008', date: daysAgo(0), amount: 1500, discount: 0, drShare: 0, consultant: 'ABDUL GHAFFAR', statusText: 'Admitted' },
  { id: 12, status: 'ipd', category: 'emergency', head: 'EMERGENCY', service: 'Emergency Charges', mrNo: '2026/000090', name: 'MR. BILAL AHMED S/O AHMED', invoiceNo: 'E-26-10-0004', date: daysAgo(0), amount: 2000, discount: 0, drShare: 200, consultant: 'ABDUL AZIZ LAGHARI', statusText: 'Admitted' },
  { id: 13, status: 'ipd', category: 'main', head: 'ULTRASOUND', service: 'Ultrasound Abdomen And Chest', mrNo: '2026/000088', name: 'MR. ABDUL REHMAN S/O KARIM', invoiceNo: 'I-26-10-0006', date: daysAgo(2), amount: 1000, discount: 100, drShare: 0, consultant: 'SHAMS SOLANGI', statusText: 'Discharged' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  service: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h6', 'M12 10v6'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  users: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M16 4a4 4 0 0 1 0 8', 'M18 14a6 6 0 0 1 4 7'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11a1.5 1.5 0 1 0 0 .01'],
  ambulance: ['M3 7h11v9H3z', 'M14 10h4l3 3v3h-7', 'M7 18a2 2 0 1 0 0 .01', 'M17 18a2 2 0 1 0 0 .01', 'M8.5 9.5v4', 'M6.5 11.5h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20l4-4h5l4-3', 'M16 13l3-1 2 2-6 6H7'],
  tooth: ['M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7.5.5 3 1 6 2.5 6s2-4 4.5-4 3 4 4.5 4 2-3 2.5-6c.5-3 2-4.5 2-7.5C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z'],
  chevDown: ['M6 9l6 6 6-6'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  check: ['M5 12l5 5L20 7'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
}

export { PAGE, COUNTERS, FORM_TITLE, STATUS_LABEL, STATUSES, CATEGORY_LABEL, CATEGORIES, FIELDS, ALL, SERVICES, SELECTS, NO_MATCH, SUMMARY_LABEL, BUTTONS, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS }
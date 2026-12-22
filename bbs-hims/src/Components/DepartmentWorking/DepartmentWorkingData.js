const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D REPORTS · DEPARTMENT WORKING',
  title: 'Department Working Record',
}

/* Patients seen in all departments */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'Department Working Report'

const PERIOD_LABEL = 'Report Period'

const PERIODS = [
  { key: 'monthly', label: 'MONTHLY', icon: 'calendar' },
  { key: 'yearly', label: 'YEARLY', icon: 'calendarYear' },
]

const CATEGORY_LABEL = 'Category'

/* key 'all' shows every category */
const CATEGORIES = [
  { key: 'all', label: 'ALL OPD', icon: 'users' },
  { key: 'opd', label: 'OPD', icon: 'bed' },
  { key: 'emergency', label: 'EMERGENCY', icon: 'ambulance' },
  { key: 'welfare', label: 'WELFARE', icon: 'hand' },
  { key: 'dental', label: 'DENTAL', icon: 'tooth' },
]

/* From starts on the 1st of this month, To starts today */
const FIELDS = [
  { name: 'fromDate', label: 'From:' },
  { name: 'toDate', label: 'To:' },
]

/* Department multi-select (names kept as on the old site, duplicates included). Empty = all departments */
const DEPARTMENT = {
  label: 'Department:',
  placeholder: 'Select Departments',
  options: [
    { id: 1, name: 'Gen Surgery' },
    { id: 2, name: 'Gen Surgery' },
    { id: 3, name: 'Gen Surgery' },
    { id: 4, name: 'Physiotherapy' },
    { id: 5, name: 'Gen Surgery' },
    { id: 6, name: 'Neurosurgery' },
  ],
  noMatch: 'No results found',
  remove: 'Remove',
  clearAll: 'Clear all departments',
}

const SUMMARY_LABEL = 'Summary'

const BUTTONS = {
  preview: 'Report Preview',
}

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the old site's Department_Work report) ---------- */
const REPORT = {
  fileName: { detail: 'Department_Work_Detail', summary: 'Department_Work_Summary' },
  company: 'BUSINESS BRAIN SYSTEM',
  branch: 'BBS-WORK',
  city: 'Karachi Pakistan',
  logo: ['BBS HEALTH', 'MATRIX'],
  titles: { detail: 'DEPARTMENT WORKING - DETAIL', summary: 'DEPARTMENT WORKING - SUMMARY' },
  periodLabel: 'PERIOD:',
  toLabel: 'TO',
  deptLabel: 'DEPARTMENTS:',
  categoryLabel: 'CATEGORY:',
  allDepartments: 'All Departments',
  selectedDepartments: 'Selected Departments',
  /* Category names as printed on the old report */
  categoryNames: { all: 'All OPD', opd: 'OPD', emergency: 'Emergency', welfare: 'Welfare', dental: 'Dental' },
  pageLabel: 'Page',
  pageOf: 'of',
  grandTotal: 'GRAND TOTAL',
  departmentHead: 'DEPARTMENT',
  amountHead: 'SERVICE\nAMOUNT',
  patientsHead: 'NO. OF\nPATIENTS',
  visitTitle: 'PATIENT VISIT DETAIL',
  visitColumns: [
    { key: 'department', label: 'DEPARTMENT' },
    { key: 'period', label: 'PERIOD', align: 'center' },
    { key: 'date', label: 'DATE', align: 'center', date: true },
    { key: 'opdNo', label: 'OPD NUMBER', align: 'center' },
    { key: 'mrNo', label: 'MR NUMBER', align: 'center' },
    { key: 'patients', label: 'PATIENTS', align: 'right' },
    { key: 'fee', label: 'SERVICE AMOUNT', align: 'right', money: true },
  ],
  popupBlocked: 'Please allow pop-ups to open the report',
}

/* PDF look (A4, sizes in points). Colours follow the theme: navy, coral, cream. Many months = landscape */
const PDF = {
  format: 'a4',
  landscapeAfter: 2,
  margin: 36,
  font: 'helvetica',
  colors: {
    navy: [22, 32, 46],
    coral: [194, 65, 12],
    cream: [245, 241, 234],
    line: [217, 210, 197],
    tint: [253, 236, 227],
    muted: [107, 100, 88],
  },
  sizes: { logo: 6.5, company: 16, branch: 9.5, city: 8.5, title: 12, info: 8, table: 8, head: 7.5, block: 11, page: 8 },
}

const TOAST = {
  ready: 'Report opened in a new tab',
  noData: 'No department work found for the selected filters',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample visits (date = days from today, deptId = DEPARTMENT.options id, fee = service amount) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, deptId: 1, opdNo: 'O-26-10-0401', mrNo: '2026/000091', category: 'opd', gender: 'Male', fee: 1500, date: daysAgo(0) },
  { id: 2, deptId: 1, opdNo: 'O-26-10-0402', mrNo: '2026/000092', category: 'opd', gender: 'Female', fee: 1500, date: daysAgo(2) },
  { id: 3, deptId: 2, opdNo: 'O-26-10-0403', mrNo: '2026/000093', category: 'emergency', gender: 'Male', fee: 2000, date: daysAgo(0) },
  { id: 4, deptId: 3, opdNo: 'O-26-10-0404', mrNo: '2026/000094', category: 'welfare', gender: 'Male', fee: 0, date: daysAgo(5) },
  { id: 5, deptId: 4, opdNo: 'O-26-10-0405', mrNo: '2026/000095', category: 'opd', gender: 'Female', fee: 1200, date: daysAgo(0) },
  { id: 6, deptId: 4, opdNo: 'O-26-10-0406', mrNo: '2026/000096', category: 'opd', gender: 'Male', fee: 1200, date: daysAgo(9) },
  { id: 7, deptId: 4, opdNo: 'O-26-10-0407', mrNo: '2026/000097', category: 'welfare', gender: 'Female', fee: 0, date: daysAgo(12) },
  { id: 8, deptId: 5, opdNo: 'O-26-10-0408', mrNo: '2026/000098', category: 'dental', gender: 'Female', fee: 1500, date: daysAgo(1) },
  { id: 9, deptId: 6, opdNo: 'O-26-10-0409', mrNo: '2026/000099', category: 'emergency', gender: 'Male', fee: 3000, date: daysAgo(3) },
  { id: 10, deptId: 6, opdNo: 'O-26-10-0410', mrNo: '2026/000100', category: 'opd', gender: 'Female', fee: 2500, date: daysAgo(7) },
  { id: 11, deptId: 1, opdNo: 'O-26-10-0411', mrNo: '2026/000101', category: 'opd', gender: 'Male', fee: 1500, date: daysAgo(35) },
  { id: 12, deptId: 6, opdNo: 'O-26-10-0412', mrNo: '2026/000102', category: 'opd', gender: 'Male', fee: 2500, date: daysAgo(40) },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  building: ['M4 21V5l8-3 8 3v16', 'M9 21v-5h6v5', 'M9 9h.01', 'M15 9h.01', 'M9 13h.01', 'M15 13h.01'],
  calendar: ['M4 6h16v15H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4', 'M8 14h.01', 'M12 14h.01', 'M16 14h.01'],
  calendarYear: ['M4 6h16v15H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  users: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M16 4a4 4 0 0 1 0 8', 'M18 14a6 6 0 0 1 4 7'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11a1.5 1.5 0 1 0 0 .01'],
  ambulance: ['M3 7h11v9H3z', 'M14 10h4l3 3v3h-7', 'M7 18a2 2 0 1 0 0 .01', 'M17 18a2 2 0 1 0 0 .01', 'M8.5 9.5v4', 'M6.5 11.5h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20l4-4h5l4-3', 'M16 13l3-1 2 2-6 6H7'],
  tooth: ['M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7.5.5 3 1 6 2.5 6s2-4 4.5-4 3 4 4.5 4 2-3 2.5-6c.5-3 2-4.5 2-7.5C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  check: ['M5 12l5 5L20 7'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
}

export { PAGE, COUNTERS, FORM_TITLE, PERIOD_LABEL, PERIODS, CATEGORY_LABEL, CATEGORIES, FIELDS, DEPARTMENT, SUMMARY_LABEL, BUTTONS, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS }
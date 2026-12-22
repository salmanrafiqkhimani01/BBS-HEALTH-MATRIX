const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D REPORTS · O.P.D / WARD REPORT',
  title: 'O.P.D/Ward Patient Report',
}

/* O.P.D patients sent to a ward */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FORM_TITLE = 'O.P.D/WARD Detail'

/* FROM / TO boxes, each with one Date field */
const RANGE = [
  { name: 'fromDate', title: 'FROM', label: 'Date', icon: 'calendar' },
  { name: 'toDate', title: 'TO', label: 'Date', icon: 'calendarCheck' },
]

const BUTTONS = {
  preview: 'Preview Report',
}

/* ---------- PDF report (opens in Chrome's PDF viewer in a new tab, like the other old-site reports) ---------- */
const REPORT = {
  tabTitle: 'OPD_WARD_PATIENT_REPORT',
  company: 'BUSINESS BRAIN SYSTEM',
  city: 'Karachi Pakistan',
  logo: ['BBS HEALTH', 'MATRIX'],
  title: 'O.P.D/WARD PATIENT REPORT',
  fromLabel: 'From:',
  toLabel: 'To:',
  dateLabel: 'Print Date:',
  timeLabel: 'Print Time:',
  pageLabel: 'Page',
  pageOf: 'of',
  empty: 'No O.P.D/Ward patients found for the selected dates.',
  popupBlocked: 'Please allow pop-ups to open the report',
  /* Box under the table */
  totals: [
    { key: 'patients', label: 'Total Patients' },
    { key: 'male', label: 'Male' },
    { key: 'female', label: 'Female' },
  ],
  /* width: fixed points, 'auto' = may wrap; others stay on one line */
  columns: [
    { key: 'sNo', label: 'S.No', align: 'center', width: 28 },
    { key: 'mrNo', label: 'M.R No' },
    { key: 'opdNo', label: 'O.P.D No' },
    { key: 'name', label: 'Patient Name' },
    { key: 'ageSex', label: 'Age/Sex' },
    { key: 'consultant', label: 'Consultant', width: 'auto' },
    { key: 'ward', label: 'Ward' },
    { key: 'bedNo', label: 'Bed No', align: 'center' },
    { key: 'dateTime', label: 'Date/Time', dateTime: true },
  ],
}

/* PDF look (A4 portrait, sizes in points). Colours follow the theme: navy, coral, cream */
const PDF = {
  format: 'a4',
  margin: 32,
  tableTop: 104,
  font: 'helvetica',
  colors: {
    navy: [22, 32, 46],
    coral: [194, 65, 12],
    cream: [245, 241, 234],
    line: [217, 210, 197],
    stripe: [251, 248, 243],
    tint: [253, 236, 227],
    muted: [107, 100, 88],
  },
  sizes: { logo: 6.5, company: 15, city: 8.5, title: 10, range: 8.5, info: 8, table: 7.5, head: 7.5 },
  totalsWidth: 200,
}

const TOAST = {
  ready: 'Report opened in a new tab',
  noData: 'No O.P.D/Ward patients found for the selected dates',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample O.P.D → Ward patients (date = days from today) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, mrNo: '2026/000110', opdNo: 'W-26-10-0001', name: 'Mr. UMAR FAROOQ', ageSex: '58 Y / Male', gender: 'Male', consultant: 'ABDUL GHAFFAR', ward: 'Medical Ward', bedNo: 'MW-04', date: daysAgo(0), time: '10:30' },
  { id: 2, mrNo: '2026/000110', opdNo: 'O-26-10-0438', name: 'Mr. UMAR FAROOQ', ageSex: '58 Y / Male', gender: 'Male', consultant: 'ABDUL SAMAD', ward: 'Gen Surgery', bedNo: 'GS-11', date: daysAgo(0), time: '11:45' },
  { id: 3, mrNo: '2026/000101', opdNo: 'O-26-10-3724', name: 'Mrs. AYESHA BIBI', ageSex: '32 Y / Female', gender: 'Female', consultant: 'ABDUL REHMAN', ward: 'Gynae Ward', bedNo: 'GW-02', date: daysAgo(0), time: '12:05' },
  { id: 4, mrNo: '2026/000088', opdNo: 'O-26-10-3690', name: 'Mr. ABDUL REHMAN', ageSex: '67 Y / Male', gender: 'Male', consultant: 'ABDUL AZIZ QURESHI', ward: 'CCU', bedNo: 'CCU-01', date: daysAgo(2), time: '19:48' },
  { id: 5, mrNo: '2026/000070', opdNo: 'O-26-10-3611', name: 'Mrs. NASREEN BEGUM', ageSex: '56 Y / Female', gender: 'Female', consultant: 'ABDUL HAFEEZ THEBO', ward: 'Medical Ward', bedNo: 'MW-09', date: daysAgo(7), time: '09:15' },
  { id: 6, mrNo: '2026/000061', opdNo: 'O-26-09-3302', name: 'Mr. HAMZA ALI', ageSex: '26 Y / Male', gender: 'Male', consultant: 'ABDUL MANAM', ward: 'Ortho Ward', bedNo: 'OW-06', date: daysAgo(35), time: '16:25' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11a1.5 1.5 0 1 0 0 .01'],
  calendar: ['M4 6h16v15H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  calendarCheck: ['M4 6h16v15H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4', 'M9 15l2 2 4-4'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
}

export { PAGE, COUNTERS, FORM_TITLE, RANGE, BUTTONS, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS }
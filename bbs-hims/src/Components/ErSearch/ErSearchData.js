const PAGE = {
  eyebrow: 'E.H.I.M.S · E.R REPORTS · E.R SEARCH',
  title: 'Emergency Record Search',
}

/* Counted from the emergency records by Date & Time */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FILTER_TEXT = {
  from: 'From Date',
  to: 'To Date',
  search: 'Search',
  searchPlaceholder: 'Search...',
  print: 'Print / Export',
}

/* The two record buttons. Each one has its own table columns and empty text */
const MODES = [
  {
    key: 'emergency',
    label: 'Emergency Record',
    fileName: 'Emergency-Records',
    columns: [
      { key: 'emrNo', label: 'E.M.R No', mono: true },
      { key: 'mrNo', label: 'M.R.No', mono: true },
      { key: 'name', label: 'Patient Name', strong: true },
      { key: 'dob', label: 'D.O.B', date: true },
      { key: 'phone', label: 'Phone No', mono: true },
      { key: 'address', label: 'Address' },
      { key: 'gender', label: 'Gender' },
      { key: 'dateTime', label: 'Date & Time', dateTime: true },
    ],
    dateKey: 'date',
    empty: 'No Emergency Records Found',
  },
  {
    key: 'admission',
    label: 'Admission Record',
    fileName: 'Admission-Records',
    columns: [
      { key: 'admNo', label: 'A.D.M No', mono: true },
      { key: 'mrNo', label: 'M.R.No', mono: true },
      { key: 'name', label: 'Patient Name', strong: true },
      { key: 'doa', label: 'D.O.A', date: true },
      { key: 'phone', label: 'Phone No', mono: true },
      { key: 'address', label: 'Address' },
      { key: 'gender', label: 'Gender' },
      { key: 'ward', label: 'Ward' },
    ],
    dateKey: 'doa',
    empty: 'No Admission Records Found',
  },
]

/* Print button menu */
const PRINT_MENU = [
  { key: 'pdf', label: 'PDF', icon: 'pdf', tone: 'pdf' },
  { key: 'excel', label: 'Excel', icon: 'excel', tone: 'excel' },
  { key: 'paper', label: 'Print on Paper', icon: 'print', divider: true },
]

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample records (date = days before today, so some show with today's dates) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const EMERGENCY_RECORDS = [
  { id: 1, emrNo: 'ER-0014', mrNo: 'MR-000014', name: 'Mr. Muhammad Ali', dob: '1981-03-12', phone: '03001234567', address: 'SUKKUR', gender: 'Male', date: daysAgo(0), time: '09:15' },
  { id: 2, emrNo: 'ER-0013', mrNo: 'MR-000013', name: 'Mrs. Ayesha Bibi', dob: '1994-07-21', phone: '03117654321', address: 'LARKHANA', gender: 'Female', date: daysAgo(0), time: '10:40' },
  { id: 3, emrNo: 'ER-0012', mrNo: 'MR-000012', name: 'Master Hamza Raza', dob: '2018-01-05', phone: '03215550001', address: 'KUMB', gender: 'Male', date: daysAgo(0), time: '11:05' },
  { id: 4, emrNo: 'ER-0011', mrNo: 'MR-000011', name: 'Mr. Abdul Rehman', dob: '1959-01-05', phone: '03453456789', address: 'KHAIRPUR', gender: 'Male', date: daysAgo(1), time: '18:05' },
  { id: 5, emrNo: 'ER-0010', mrNo: 'MR-000010', name: 'Miss Sana Tariq', dob: '2001-11-30', phone: '03331122334', address: 'ROHRI', gender: 'Female', date: daysAgo(2), time: '14:20' },
  { id: 6, emrNo: 'ER-0009', mrNo: 'MR-000009', name: 'Mr. Imran Khan', dob: '1988-06-14', phone: '03029988776', address: 'SUKKUR', gender: 'Male', date: daysAgo(5), time: '22:45' },
  { id: 7, emrNo: 'ER-0008', mrNo: 'MR-000008', name: 'Mrs. Nadia Aslam', dob: '1979-09-02', phone: '03124455667', address: 'SHIKARPUR', gender: 'Female', date: daysAgo(9), time: '07:30' },
  { id: 8, emrNo: 'ER-0007', mrNo: 'MR-000007', name: 'Mr. Ghulam Rasool', dob: '1965-04-18', phone: '03017788990', address: 'PANO AQIL', gender: 'Male', date: daysAgo(15), time: '16:10' },
  { id: 9, emrNo: 'ER-0006', mrNo: 'MR-000006', name: 'Master Usman Rehman', dob: '2015-12-25', phone: '03226677889', address: 'KHAIRPUR', gender: 'Male', date: daysAgo(25), time: '12:55' },
  { id: 10, emrNo: 'ER-0005', mrNo: 'MR-000005', name: 'Mrs. Hina Kamran', dob: '1990-02-08', phone: '03455566778', address: 'LARKHANA', gender: 'Female', date: daysAgo(40), time: '20:15' },
  { id: 11, emrNo: 'ER-0004', mrNo: 'MR-000004', name: 'Mr. Kashif Mehmood', dob: '1975-08-19', phone: '03009900112', address: 'SUKKUR', gender: 'Male', date: daysAgo(70), time: '03:40' },
  { id: 12, emrNo: 'ER-0003', mrNo: 'MR-000003', name: 'Miss Sadia Qureshi', dob: '1999-05-27', phone: '03113344556', address: 'ROHRI', gender: 'Female', date: daysAgo(120), time: '13:25' },
  { id: 13, emrNo: 'ER-0002', mrNo: 'MR-000002', name: 'Mr. Aamir Memon', dob: '1984-10-10', phone: '03332233445', address: 'KUMB', gender: 'Male', date: daysAgo(200), time: '09:00' },
  { id: 14, emrNo: 'ER-0001', mrNo: 'MR-000001', name: 'Mr. Abdul Ghaffar', dob: '1970-03-03', phone: '03021122334', address: 'SHIKARPUR', gender: 'Male', date: daysAgo(300), time: '17:35' },
]

const ADMISSION_RECORDS = [
  { id: 1, admNo: 'ADM-0008', mrNo: 'MR-000014', name: 'Mr. Muhammad Ali', doa: daysAgo(0), phone: '03001234567', address: 'SUKKUR', gender: 'Male', ward: 'ONCOLOGY' },
  { id: 2, admNo: 'ADM-0007', mrNo: 'MR-000013', name: 'Mrs. Ayesha Bibi', doa: daysAgo(0), phone: '03117654321', address: 'LARKHANA', gender: 'Female', ward: 'Gynea and Obstetrics' },
  { id: 3, admNo: 'ADM-0006', mrNo: 'MR-000011', name: 'Mr. Abdul Rehman', doa: daysAgo(1), phone: '03453456789', address: 'KHAIRPUR', gender: 'Male', ward: 'ONCOLOGY' },
  { id: 4, admNo: 'ADM-0005', mrNo: 'MR-000008', name: 'Mrs. Nadia Aslam', doa: daysAgo(9), phone: '03124455667', address: 'SHIKARPUR', gender: 'Female', ward: 'Gynea and Obstetrics' },
  { id: 5, admNo: 'ADM-0004', mrNo: 'MR-000007', name: 'Mr. Ghulam Rasool', doa: daysAgo(15), phone: '03017788990', address: 'PANO AQIL', gender: 'Male', ward: 'ONCOLOGY' },
  { id: 6, admNo: 'ADM-0003', mrNo: 'MR-000005', name: 'Mrs. Hina Kamran', doa: daysAgo(40), phone: '03455566778', address: 'LARKHANA', gender: 'Female', ward: 'Gynea and Obstetrics' },
  { id: 7, admNo: 'ADM-0002', mrNo: 'MR-000003', name: 'Miss Sadia Qureshi', doa: daysAgo(120), phone: '03113344556', address: 'ROHRI', gender: 'Female', ward: 'Gynea and Obstetrics' },
  { id: 8, admNo: 'ADM-0001', mrNo: 'MR-000001', name: 'Mr. Abdul Ghaffar', doa: daysAgo(300), phone: '03021122334', address: 'SHIKARPUR', gender: 'Male', ward: 'ONCOLOGY' },
]

const RECORDS = {
  emergency: EMERGENCY_RECORDS,
  admission: ADMISSION_RECORDS,
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  print: ['M7 9V3h10v6', 'M7 18H4v-7h16v7h-3', 'M7 14h10v7H7z'],
  pdf: ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M9 13h1.5a1.5 1.5 0 0 1 0 3H9v-3z', 'M9 16v2'],
  excel: ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M9 12l5 6', 'M14 12l-5 6'],
  chevDown: 'M6 9l6 6 6-6',
}

export {
  PAGE,
  COUNTERS,
  FILTER_TEXT,
  MODES,
  PRINT_MENU,
  MONTHS,
  RECORDS,
  ICONS,
}
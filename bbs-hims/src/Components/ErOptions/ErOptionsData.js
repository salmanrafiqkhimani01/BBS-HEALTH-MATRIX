const PAGE = {
  eyebrow: 'E.H.I.M.S · E.R REPORTS · E.R OPTIONS',
  title: 'Emergency Complain/Catastrophe Search',
}

/* Counted from all records by Date & Time */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const COMPLAINS = ['Fever, Flu & Cough', 'Oncology Problem']

const CATASTROPHES = ['Abbass Code']

const FILTER_TEXT = {
  from: 'From Date',
  to: 'To Date',
  search: 'Search',
  complain: 'Complain',
  catastrophe: 'Catastrophe',
  select: '--- Select ---',
}

/* The 6 buttons. Each record has "tags" saying which of these it belongs to */
const TYPES = [
  { key: 'all', label: 'All' },
  { key: 'unknown', label: 'Unknown' },
  { key: 'ml', label: 'M.L' },
  { key: 'rta', label: 'R.T.A' },
  { key: 'broughtDead', label: 'Brought Dead' },
  { key: 'broughtBy', label: 'Brought By' },
]

const EMPTY_FILTERS = { text: '', complain: '', catastrophe: '' }

const TABLE = {
  columns: [
    { key: 'dateTime', label: 'Date & Time', dateTime: true },
    { key: 'emrNo', label: 'E.M.R No', mono: true },
    { key: 'mrNo', label: 'M.R.No', mono: true },
    { key: 'name', label: 'Patient Name', strong: true },
    { key: 'address', label: 'Address' },
    { key: 'dob', label: 'D.O.B', date: true },
    { key: 'phone', label: 'Phone No', mono: true },
    { key: 'mlNo', label: 'M.L No', mono: true },
    { key: 'gender', label: 'Gender' },
    { key: 'complain', label: 'Complain' },
    { key: 'catastrophe', label: 'Catastrophe' },
  ],
  empty: 'No records found',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample records (date = days before today, so some show with today's dates) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const RECORDS = [
  { id: 1, emrNo: 'ER-0014', mrNo: 'MR-000014', name: 'Mr. Muhammad Ali', address: 'SUKKUR', dob: '1981-03-12', phone: '03001234567', mlNo: '', gender: 'Male', complain: 'Oncology Problem', catastrophe: '', tags: [], date: daysAgo(0), time: '09:15' },
  { id: 2, emrNo: 'ER-0013', mrNo: 'MR-000013', name: 'Mrs. Ayesha Bibi', address: 'LARKHANA', dob: '1994-07-21', phone: '03117654321', mlNo: '', gender: 'Female', complain: 'Fever, Flu & Cough', catastrophe: '', tags: ['broughtBy'], date: daysAgo(0), time: '10:40' },
  { id: 3, emrNo: 'ER-0012', mrNo: 'MR-000012', name: 'Unknown Male', address: 'KUMB', dob: '', phone: '', mlNo: 'ML-0006', gender: 'Male', complain: '', catastrophe: 'Abbass Code', tags: ['unknown', 'ml', 'rta'], date: daysAgo(0), time: '11:05' },
  { id: 4, emrNo: 'ER-0011', mrNo: 'MR-000011', name: 'Mr. Abdul Rehman', address: 'KHAIRPUR', dob: '1959-01-05', phone: '03453456789', mlNo: 'ML-0005', gender: 'Male', complain: '', catastrophe: 'Abbass Code', tags: ['ml', 'rta', 'broughtBy'], date: daysAgo(1), time: '18:05' },
  { id: 5, emrNo: 'ER-0010', mrNo: 'MR-000010', name: 'Miss Sana Tariq', address: 'ROHRI', dob: '2001-11-30', phone: '03331122334', mlNo: '', gender: 'Female', complain: 'Fever, Flu & Cough', catastrophe: '', tags: [], date: daysAgo(2), time: '14:20' },
  { id: 6, emrNo: 'ER-0009', mrNo: 'MR-000009', name: 'Mr. Imran Khan', address: 'SUKKUR', dob: '1988-06-14', phone: '03029988776', mlNo: 'ML-0004', gender: 'Male', complain: '', catastrophe: '', tags: ['ml', 'broughtDead', 'broughtBy'], date: daysAgo(5), time: '22:45' },
  { id: 7, emrNo: 'ER-0008', mrNo: 'MR-000008', name: 'Mrs. Nadia Aslam', address: 'SHIKARPUR', dob: '1979-09-02', phone: '03124455667', mlNo: '', gender: 'Female', complain: 'Oncology Problem', catastrophe: '', tags: [], date: daysAgo(9), time: '07:30' },
  { id: 8, emrNo: 'ER-0007', mrNo: 'MR-000007', name: 'Mr. Ghulam Rasool', address: 'PANO AQIL', dob: '1965-04-18', phone: '03017788990', mlNo: 'ML-0003', gender: 'Male', complain: '', catastrophe: 'Abbass Code', tags: ['ml', 'rta'], date: daysAgo(15), time: '16:10' },
  { id: 9, emrNo: 'ER-0006', mrNo: 'MR-000006', name: 'Unknown Female', address: 'KHAIRPUR', dob: '', phone: '', mlNo: 'ML-0002', gender: 'Female', complain: '', catastrophe: '', tags: ['unknown', 'ml', 'broughtDead'], date: daysAgo(25), time: '12:55' },
  { id: 10, emrNo: 'ER-0005', mrNo: 'MR-000005', name: 'Mrs. Hina Kamran', address: 'LARKHANA', dob: '1990-02-08', phone: '03455566778', mlNo: '', gender: 'Female', complain: 'Fever, Flu & Cough', catastrophe: '', tags: ['broughtBy'], date: daysAgo(40), time: '20:15' },
  { id: 11, emrNo: 'ER-0004', mrNo: 'MR-000004', name: 'Mr. Kashif Mehmood', address: 'SUKKUR', dob: '1975-08-19', phone: '03009900112', mlNo: 'ML-0001', gender: 'Male', complain: '', catastrophe: '', tags: ['ml', 'rta'], date: daysAgo(70), time: '03:40' },
  { id: 12, emrNo: 'ER-0003', mrNo: 'MR-000003', name: 'Miss Sadia Qureshi', address: 'ROHRI', dob: '1999-05-27', phone: '03113344556', mlNo: '', gender: 'Female', complain: 'Oncology Problem', catastrophe: '', tags: [], date: daysAgo(120), time: '13:25' },
  { id: 13, emrNo: 'ER-0002', mrNo: 'MR-000002', name: 'Mr. Aamir Memon', address: 'KUMB', dob: '1984-10-10', phone: '03332233445', mlNo: '', gender: 'Male', complain: 'Fever, Flu & Cough', catastrophe: '', tags: [], date: daysAgo(200), time: '09:00' },
  { id: 14, emrNo: 'ER-0001', mrNo: 'MR-000001', name: 'Mr. Abdul Ghaffar', address: 'SHIKARPUR', dob: '1970-03-03', phone: '03021122334', mlNo: '', gender: 'Male', complain: 'Oncology Problem', catastrophe: '', tags: ['broughtBy'], date: daysAgo(300), time: '17:35' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
}

export {
  PAGE,
  COUNTERS,
  COMPLAINS,
  CATASTROPHES,
  FILTER_TEXT,
  TYPES,
  EMPTY_FILTERS,
  TABLE,
  MONTHS,
  RECORDS,
  ICONS,
}
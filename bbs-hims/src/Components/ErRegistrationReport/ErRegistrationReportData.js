const PAGE = {
  eyebrow: 'E.H.I.M.S · E.R REPORTS · E.R REGISTRATION REPORTS',
  title: 'Emergency Registration Record',
}

/* Counted from all records by Date & Time */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Default time range = the whole day (12:00 AM to 11:59 PM) */
const FIELDS = [
  { name: 'fromDate', label: 'From Date', type: 'date' },
  { name: 'fromTime', label: 'From Time', type: 'time' },
  { name: 'toDate', label: 'To Date', type: 'date' },
  { name: 'toTime', label: 'To Time', type: 'time' },
]

const DEFAULT_TIMES = { fromTime: '00:00', toTime: '23:59' }

const BUTTONS = {
  catastrophe: 'Catastrophe',
  print: 'Print',
  excel: 'Excel',
  fileName: 'Emergency-Registration-Record',
}

const TABLE = {
  columns: [
    { key: 'emrNo', label: 'E.M.R No', mono: true },
    { key: 'mrNo', label: 'M.R.No', mono: true },
    { key: 'name', label: 'Patient Name', strong: true },
    { key: 'dob', label: 'D.O.B', date: true },
    { key: 'age', label: 'Age', age: true },
    { key: 'phone', label: 'Phone No', mono: true },
    { key: 'address', label: 'Address' },
    { key: 'gender', label: 'Gender' },
    { key: 'catastrophe', label: 'Catastrophe' },
    { key: 'dateTime', label: 'Date & Time', dateTime: true },
  ],
  empty: 'No records found for the selected time range',
  years: 'Y',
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
  { id: 1, emrNo: 'ER-0014', mrNo: 'MR-000014', name: 'Mr. Muhammad Ali', dob: '1981-03-12', phone: '03001234567', address: 'SUKKUR', gender: 'Male', catastrophe: '', date: daysAgo(0), time: '09:15' },
  { id: 2, emrNo: 'ER-0013', mrNo: 'MR-000013', name: 'Mrs. Ayesha Bibi', dob: '1994-07-21', phone: '03117654321', address: 'LARKHANA', gender: 'Female', catastrophe: '', date: daysAgo(0), time: '10:40' },
  { id: 3, emrNo: 'ER-0012', mrNo: 'MR-000012', name: 'Unknown Male', dob: '', phone: '', address: 'KUMB', gender: 'Male', catastrophe: 'Abbass Code', date: daysAgo(0), time: '11:05' },
  { id: 4, emrNo: 'ER-0011', mrNo: 'MR-000011', name: 'Mr. Abdul Rehman', dob: '1959-01-05', phone: '03453456789', address: 'KHAIRPUR', gender: 'Male', catastrophe: 'Abbass Code', date: daysAgo(1), time: '18:05' },
  { id: 5, emrNo: 'ER-0010', mrNo: 'MR-000010', name: 'Miss Sana Tariq', dob: '2001-11-30', phone: '03331122334', address: 'ROHRI', gender: 'Female', catastrophe: '', date: daysAgo(2), time: '14:20' },
  { id: 6, emrNo: 'ER-0009', mrNo: 'MR-000009', name: 'Mr. Imran Khan', dob: '1988-06-14', phone: '03029988776', address: 'SUKKUR', gender: 'Male', catastrophe: '', date: daysAgo(5), time: '22:45' },
  { id: 7, emrNo: 'ER-0008', mrNo: 'MR-000008', name: 'Mrs. Nadia Aslam', dob: '1979-09-02', phone: '03124455667', address: 'SHIKARPUR', gender: 'Female', catastrophe: '', date: daysAgo(9), time: '07:30' },
  { id: 8, emrNo: 'ER-0007', mrNo: 'MR-000007', name: 'Mr. Ghulam Rasool', dob: '1965-04-18', phone: '03017788990', address: 'PANO AQIL', gender: 'Male', catastrophe: 'Abbass Code', date: daysAgo(15), time: '16:10' },
  { id: 9, emrNo: 'ER-0006', mrNo: 'MR-000006', name: 'Unknown Female', dob: '', phone: '', address: 'KHAIRPUR', gender: 'Female', catastrophe: '', date: daysAgo(25), time: '12:55' },
  { id: 10, emrNo: 'ER-0005', mrNo: 'MR-000005', name: 'Mrs. Hina Kamran', dob: '1990-02-08', phone: '03455566778', address: 'LARKHANA', gender: 'Female', catastrophe: '', date: daysAgo(40), time: '20:15' },
  { id: 11, emrNo: 'ER-0004', mrNo: 'MR-000004', name: 'Mr. Kashif Mehmood', dob: '1975-08-19', phone: '03009900112', address: 'SUKKUR', gender: 'Male', catastrophe: '', date: daysAgo(70), time: '03:40' },
  { id: 12, emrNo: 'ER-0003', mrNo: 'MR-000003', name: 'Miss Sadia Qureshi', dob: '1999-05-27', phone: '03113344556', address: 'ROHRI', gender: 'Female', catastrophe: '', date: daysAgo(120), time: '13:25' },
  { id: 13, emrNo: 'ER-0002', mrNo: 'MR-000002', name: 'Mr. Aamir Memon', dob: '1984-10-10', phone: '03332233445', address: 'KUMB', gender: 'Male', catastrophe: '', date: daysAgo(200), time: '09:00' },
  { id: 14, emrNo: 'ER-0001', mrNo: 'MR-000001', name: 'Mr. Abdul Ghaffar', dob: '1970-03-03', phone: '03021122334', address: 'SHIKARPUR', gender: 'Male', catastrophe: '', date: daysAgo(300), time: '17:35' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  print: ['M7 9V3h10v6', 'M7 18H4v-7h16v7h-3', 'M7 14h10v7H7z'],
  excel: ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M9 12l5 6', 'M14 12l-5 6'],
  alert: ['M12 3l10 18H2z', 'M12 10v5', 'M12 18v.01'],
}

export {
  PAGE,
  COUNTERS,
  FIELDS,
  DEFAULT_TIMES,
  BUTTONS,
  TABLE,
  MONTHS,
  RECORDS,
  ICONS,
}
const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D · O.P.D APPOINTMENT WISE',
  title: 'Appointment Wise Record',
}

/* Header counters: worked out from the appointments */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'showing', label: 'SHOWING' },
]

const FILTER_TEXT = {
  title: 'Appointment Wise Filter',
  from: 'From Date',
  to: 'To Date',
  doctors: 'Doctors',
  allDoctors: 'All Doctors',
  search: 'Search...',
  noMatch: 'No results found',
  excel: 'Excel',
  fileName: 'Appointment-Wise-Record',
}

/* From ER Doctor Management */
const DOCTORS = ['.SELF', 'AAMIR MEMON', 'ABDUL AZIZ LAGHARI', 'ABDUL AZIZ QURESHI', 'ABDUL GHAFFAR', 'ABDUL HAFEEZ THEBO']

const TABLE = {
  columns: [
    { key: 'appNo', label: 'App No', mono: true },
    { key: 'appDate', label: 'App Date', date: true },
    { key: 'appTime', label: 'App Time', mono: true },
    { key: 'mrNo', label: 'M.R.No', mono: true },
    { key: 'name', label: 'Patient Name', strong: true },
    { key: 'gender', label: 'Gender' },
    { key: 'dob', label: 'Date of Birth', date: true },
    { key: 'cnic', label: 'CNIC', mono: true },
    { key: 'address', label: 'Address' },
    { key: 'phone', label: 'Phone', mono: true },
    { key: 'party', label: 'Party Name' },
    { key: 'service', label: 'Service Name' },
  ],
  empty: 'No appointment record found.',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample appointments (date = days from today, so some show with today's dates) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const APPOINTMENTS = [
  { id: 1, appNo: 'APP-0012', appDate: daysAgo(0), appTime: '09:30', mrNo: 'MR-000001', name: 'Mr. Muhammad Ali', gender: 'Male', dob: '1981-03-12', cnic: '42101-1234567-1', address: 'SUKKUR', phone: '03001234567', party: 'HOSPITAL PATIENT', service: 'MRI Brain Plain and Contrast', doctor: 'AAMIR MEMON' },
  { id: 2, appNo: 'APP-0011', appDate: daysAgo(0), appTime: '11:00', mrNo: 'MR-000002', name: 'Mrs. Ayesha Bibi', gender: 'Female', dob: '1994-07-21', cnic: '42201-7654321-2', address: 'LARKHANA', phone: '03117654321', party: 'PIA', service: 'Ultrasound Anomaly', doctor: 'ABDUL GHAFFAR' },
  { id: 3, appNo: 'APP-0010', appDate: daysAgo(0), appTime: '12:15', mrNo: 'MR-000003', name: 'Master Hamza Raza', gender: 'Male', dob: '2018-01-05', cnic: '', address: 'KUMB', phone: '03215550001', party: 'HOSPITAL PATIENT', service: 'Elbow X-Ray', doctor: '.SELF' },
  { id: 4, appNo: 'APP-0009', appDate: daysAgo(1), appTime: '10:45', mrNo: 'MR-000011', name: 'Mr. Abdul Rehman', gender: 'Male', dob: '1959-01-05', cnic: '45502-3456789-7', address: 'KHAIRPUR', phone: '03453456789', party: 'PQT', service: 'MRI Cervical Spine Plain', doctor: 'AAMIR MEMON' },
  { id: 5, appNo: 'APP-0008', appDate: daysAgo(3), appTime: '15:20', mrNo: 'MR-000010', name: 'Miss Sana Tariq', gender: 'Female', dob: '2001-11-30', cnic: '45504-1122334-6', address: 'ROHRI', phone: '03331122334', party: 'HOSPITAL PATIENT', service: 'Ultrasound Abdomen', doctor: 'ABDUL AZIZ LAGHARI' },
  { id: 6, appNo: 'APP-0007', appDate: daysAgo(8), appTime: '09:00', mrNo: 'MR-000008', name: 'Mrs. Nadia Aslam', gender: 'Female', dob: '1979-09-02', cnic: '45503-4455667-2', address: 'SHIKARPUR', phone: '03124455667', party: 'HOSPITAL PATIENT', service: 'Consultation/FollowUp', doctor: 'ABDUL AZIZ QURESHI' },
  { id: 7, appNo: 'APP-0006', appDate: daysAgo(20), appTime: '13:30', mrNo: 'MR-000007', name: 'Mr. Ghulam Rasool', gender: 'Male', dob: '1965-04-18', cnic: '45501-7788990-3', address: 'PANO AQIL', phone: '03017788990', party: 'PIA', service: 'Bone X-Ray', doctor: 'ABDUL HAFEEZ THEBO' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  filter: ['M3 5h18l-7 8v6l-4 2v-8z'],
  excel: ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M9 12l5 6', 'M14 12l-5 6'],
  chevDown: 'M6 9l6 6 6-6',
}

export {
  PAGE,
  COUNTERS,
  FILTER_TEXT,
  DOCTORS,
  TABLE,
  MONTHS,
  APPOINTMENTS,
  ICONS,
}